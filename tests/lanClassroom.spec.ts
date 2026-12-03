import { spawn, type ChildProcess } from 'node:child_process';
import { once } from 'node:events';
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { healthEpisodes } from '../src/data/healthContent';

const episode='M09-E2';
const root=path.resolve(process.env.JELAJAH_LAN_TEST_ROOT??'.');
const el=(page:Page,id:string)=>page.locator('#'+id);
const tap=(page:Page,id:string)=>el(page,id).tap();
const status=(page:Page)=>page.locator('.lan-status');

async function freePort() {
  const socket=createServer();
  await new Promise<void>((resolve,reject)=>{socket.on('error',reject);socket.listen(0,'127.0.0.1',resolve);});
  const port=(socket.address() as {port:number}).port;
  await new Promise<void>(resolve=>socket.close(()=>resolve()));
  return port;
}
async function start(port:number,storage:string) {
  const child=spawn(process.execPath,['--experimental-sqlite','--input-type=module','-e',
    "import {launch} from './scripts/local/launch.mjs'; await launch({port:Number(process.env.JELAJAH_LAN_TEST_PORT),browser:false,log:{file:'uji',write(){}}});"],{
    cwd:root,env:{...process.env,JELAJAH_LAN_TEST_PORT:String(port),JELAJAH_LAN_DATA_DIR:storage},stdio:['ignore','pipe','pipe'],
  });
  const key=await new Promise<string>((resolve,reject)=>{
    let output='';
    const timeout=setTimeout(()=>{child.kill('SIGTERM');reject(Error('Peluncur uji belum aktif.'));},12_000);
    child.on('error',error=>{clearTimeout(timeout);reject(error);});
    child.on('exit',code=>{clearTimeout(timeout);reject(Error('Peluncur uji berhenti dengan kode '+code));});
    child.stderr.resume();
    child.stdout.setEncoding('utf8').on('data',chunk=>{
      output+=chunk;
      const match=/Kunci guru untuk peluncuran ini: (GURU-[A-Za-z0-9_-]+)\r?\n/.exec(output);
      if (match) {clearTimeout(timeout);resolve(match[1]);}
    });
  });
  return { child,key };
}
async function stop(child?:ChildProcess) {
  if (!child||child.exitCode!==null||child.signalCode!==null) return;
  const closed=once(child,'exit');
  child.kill('SIGTERM');
  await closed;
}
async function login(page:Page,origin:string,key:string) {
  const url=origin+'/#guru';
  if (page.url()===url) await page.reload();
  else await page.goto(url);
  const login=el(page,'lan-login');
  await login.locator('[name=key]').fill(key);
  await login.getByRole('button',{name:'Buka panel guru'}).click();
  await expect(el(page,'lan-create')).toBeVisible();
}
async function lowQuality(context:BrowserContext) {
  await context.addInitScript(()=>localStorage.setItem('jelajah-sains.preferences.v1',
    JSON.stringify({cameraDistance:'normal',lowQuality:true,reducedMotion:true})));
}
async function finishAndSave(page:Page,origin:string,fragment:string,code:string) {
  await page.goto(origin+fragment);
  const join=el(page,'lan-join-form');
  await expect(join.locator('[name=invite]')).toHaveValue(/^[A-F0-9]{12}$/,{timeout:20_000});
  await join.locator('[name=code]').fill(code);
  await join.getByRole('button',{name:'Gabung sesi'}).tap();
  await expect(el(page,'class-status')).toContainText(code,{timeout:25_000});
  await expect(el(page,'near-name')).toHaveText('Meja Simulasi Pos Warga Sehat',{timeout:15_000});
  await tap(page,'interact');
  await expect(el(page,'panel-title')).toContainText(episode,{timeout:35_000});
  await tap(page,'health-read');
  for (const task of healthEpisodes[episode].tasks) {
    await el(page,'health-observe').locator('select').selectOption(task.answer);
    await el(page,'health-observe').locator('button').tap();
  }
  await el(page,'health-explain').locator('select').selectOption(healthEpisodes[episode].explanation.answer);
  await el(page,'health-explain').locator('button').tap();
  await expect(el(page,'health-episode-done')).toBeVisible();
  await tap(page,'close-panel');
  await tap(page,'mission-evaluation');
  await page.locator(`[data-evaluation-mission=${episode}]`).tap();
  const form=el(page,'evaluation-form');
  await form.locator('label').filter({has:page.locator('[name=concept][value="2"]')}).tap();
  await form.locator('label').filter({has:page.locator('[name=data][value="1"]')}).tap();
  for (const [row,value] of [1,2,0].entries())
    await form.locator(`[data-problem-row="${row}"][data-problem-option="${value}"]`).tap();
  await el(page,'evaluation-reason').fill('=Model, "contoh"\nDari 16 ke 32 napas/menit.');
  await el(page,'evaluation-reflection').fill('Bandingkan pada selang waktu yang sama.');
  await form.getByRole('button',{name:'Kirim Jawaban'}).tap();
  await tap(page,'evaluation-lan');
  await expect(status(page)).toHaveText('Belum Dikirim');
  return (await page.locator('[data-attempt]').getAttribute('data-attempt'))!;
}
const submitPath='**/api/kelas/sessions/*/attempts';

test('teacher QR, two student devices, interrupted send, same-ID retry, receipts and recovery from backup',async({browser},info)=>{
  test.setTimeout(280_000);
  const temp=await mkdtemp(path.join(tmpdir(),'jelajah-lan-browser-')), port=await freePort();
  const storage=path.join(temp,'data'), origin='http://127.0.0.1:'+port;
  const contexts=await Promise.all([
    browser.newContext({viewport:{width:1250,height:890}}),
    browser.newContext({hasTouch:true,viewport:{width:1200,height:865},deviceScaleFactor:.8}),
    browser.newContext({isMobile:true,hasTouch:true,viewport:{width:420,height:850},deviceScaleFactor:1}),
  ]);
  let server:Awaited<ReturnType<typeof start>>|undefined;
  try {
    await Promise.all(contexts.map(lowQuality));
    const [teacher,a,b]=await Promise.all(contexts.map(context=>context.newPage()));
    const errors:string[]=[];
    for (const page of [teacher,a,b]) page.on('pageerror',error=>errors.push(error.message));
    server=await start(port,storage);
    await login(teacher,origin,server.key);
    const create=el(teacher,'lan-create');
    await create.locator('[name=grade]').selectOption('VIII');
    await create.locator('[name=target]').selectOption(episode);
    await create.getByRole('button',{name:'Buat sesi LAN'}).click();
    const invite=el(teacher,'lan-invite-code');
    await expect(invite).toHaveText(/^[A-F0-9]{12}$/);
    const code=(await invite.textContent())!;
    const fragment='#kelas='+code;
    if (await el(teacher,'lan-qr').count()) {
      await expect(el(teacher,'lan-qr')).toHaveAttribute('src',/^data:image\/gif;base64,/);
      await expect(el(teacher,'lan-qr')).toHaveJSProperty('complete',true);
      const url=(await el(teacher,'lan-url').getAttribute('href'))!;
      expect(new URL(url).hash).toBe(fragment);
      await writeFile(info.outputPath('qr.json'),JSON.stringify({url,image:await el(teacher,'lan-qr').getAttribute('src')}));
      await teacher.screenshot({path:info.outputPath('01-tautan-dan-qr.jpg'),type:'jpeg'});
    }
    await expect(el(teacher,'lan-csv')).toBeDisabled();
    const idA=await finishAndSave(a,origin,fragment,'001');
    await el(teacher,'lan-refresh').click();
    await expect(teacher.locator('[data-lan-result]')).toHaveCount(0);

    let release!:()=>void;
    const dataStored=new Promise<void>(resolve=>{release=resolve;});
    let drop!:()=>void;
    const disconnect=new Promise<void>(resolve=>{drop=resolve;});
    let httpStatus=0, sentA='';
    await a.route(submitPath,async route=>{
      sentA=route.request().postDataJSON().id;
      httpStatus=(await route.fetch()).status();
      release(); await disconnect;
      await route.abort('internetdisconnected');
    },{times:1});
    await a.getByRole('button',{name:'Kirim ke guru'}).tap();
    try {
      await dataStored;
      expect(sentA).toBe(idA);
      expect(httpStatus).toBe(201);
      await expect(status(a)).toHaveText('Mengirim');
    } finally { drop(); }
    await expect(status(a)).toHaveText('Belum Dapat Dipastikan');
    await a.screenshot({path:info.outputPath('02-hasil-belum-pasti.jpg'),type:'jpeg'});
    await a.reload();
    await tap(a,'start');
    await tap(a,'class-mode');
    await tap(a,'class-lan-deliveries');
    await expect(status(a)).toHaveText('Belum Dapat Dipastikan');
    await expect(a.locator('[data-attempt]')).toHaveAttribute('data-attempt',idA);
    await a.getByRole('button',{name:'Periksa bukti'}).tap();
    await expect(status(a)).toHaveText('Terkonfirmasi');
    const receiptA=(await a.locator('[data-attempt] code').textContent())!;

    const idB=await finishAndSave(b,origin,fragment,'B-02');
    expect(idB).not.toBe(idA);
    await b.route(submitPath,route=>route.fulfill({status:403,contentType:'application/json',body:JSON.stringify({version:1,error:'Izin baru diperlukan.'})}),{times:1});
    await b.getByRole('button',{name:'Kirim ke guru'}).tap();
    await expect(status(b)).toHaveText('Gagal');
    let sentB='', committed=0, duplicated=0;
    await b.route(submitPath,async route=>{
      sentB=route.request().postDataJSON().id;
      committed=(await route.fetch()).status();
      await route.abort('internetdisconnected');
    },{times:1});
    await b.getByRole('button',{name:'Kirim ulang'}).tap();
    await expect(status(b)).toHaveText('Belum Dapat Dipastikan');
    expect(sentB).toBe(idB);
    expect(committed).toBe(201);
    await b.route(submitPath,async route=>{
      expect(route.request().postDataJSON().id).toBe(idB);
      const response=await route.fetch();
      duplicated=response.status();
      await route.fulfill({response});
    },{times:1});
    await b.getByRole('button',{name:'Kirim ulang'}).tap();
    await expect(status(b)).toHaveText('Terkonfirmasi');
    expect(duplicated).toBe(200);
    const receiptB=(await b.locator('[data-attempt] code').textContent())!;

    await el(teacher,'lan-refresh').click();
    await expect(teacher.locator('[data-lan-result]')).toHaveCount(2);
    const first=teacher.locator(`[data-lan-result="${idA}"]`);
    await expect(first).toContainText('001');
    await first.getByRole('button',{name:'Telaah alasan dan refleksi'}).click();
    const review=el(teacher,'lan-review-form');
    await review.locator('[name=level]').selectOption('3');
    await review.locator('[name=note]').fill('Sesuai, sumber model.\nBahas keterbatasan.');
    await review.getByRole('button',{name:'Simpan telaah LAN'}).click();
    await expect(first).toContainText('Ditelaah · 100 / 100');
    const downloadable=teacher.waitForEvent('download');
    await el(teacher,'lan-csv').click();
    const csv=await readFile((await (await downloadable).path())!,'utf8');
    expect(csv).toContain(receiptA);
    expect(csv).toContain(receiptB);
    expect(csv).toContain('"\'001"');
    expect(csv).toContain('"\'Istirahat: 4 siklus');
    expect(csv).toContain('"\'=Model, ""contoh""\nDari 16 ke 32 napas/menit."');
    expect(csv).toContain('"\'Sesuai, sumber model.\nBahas keterbatasan."');
    await teacher.screenshot({path:info.outputPath('03-rekap-dua-kelompok.jpg'),type:'jpeg'});

    await stop(server.child);
    const restored=path.join(temp,'restored');
    await cp(storage,restored,{recursive:true});
    const oldKey=server.key;
    server=await start(port,restored);
    expect(oldKey===server.key).toBe(false);
    await login(teacher,origin,server.key);
    await teacher.getByRole('button',{name:new RegExp(code)}).click();
    await expect(teacher.locator('[data-lan-result]')).toHaveCount(2);
    await expect(first).toContainText('Ditelaah · 100 / 100');
    await expect(b.locator('[data-attempt] code')).toHaveText(receiptB);
    expect(errors).toEqual([]);
  } finally {
    await Promise.all(contexts.map(context=>context.close()));
    await stop(server?.child);
    await rm(temp,{recursive:true,force:true});
  }
});
