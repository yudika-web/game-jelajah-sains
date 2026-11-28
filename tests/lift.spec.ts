import { readFileSync } from 'node:fs';
import { expect,test,type Page } from '@playwright/test';

test.use({hasTouch:true,viewport:{width:1280,height:900},deviceScaleFactor:.8});
const el=(page:Page,id:string)=>page.locator('#'+id);
const tap=(page:Page,id:string)=>el(page,id).tap();
const bench='Meja Uji Angkat Tandon';

async function go(page:Page,place:string,title:string){
  if(await el(page,'panel').isVisible()) await tap(page,'close-panel');
  await tap(page,'map');
  await page.locator(`[data-destination="${place}"]`).tap();
  await expect(el(page,'panel-title')).toHaveText(title,{timeout:80_000});
}

async function move(page:Page,count:number){
  for(let i=0;i<count;i++) await tap(page,'lift-advance');
}

test('M10 compares two lifts, rejects stale readings and resumes the selected model',async({page},info)=>{
  test.setTimeout(280_000);
  await page.goto('/');
  await el(page,'input-mode').selectOption('ifp');
  await tap(page,'start');
  await tap(page,'settings');
  await el(page,'reduced-motion').check();
  await el(page,'low-quality').check();
  await tap(page,'close-panel');
  await el(page,'active-mission').selectOption('M10');
  await go(page,'workshopGate','Gerbang menuju Bengkel dan Energi');
  await tap(page,'enter-region');
  await expect(el(page,'world')).toHaveAttribute('data-region','workshop');
  await expect(el(page,'active-mission')).toHaveValue('M10');
  await go(page,'bima','Kak Bima · Angkat Tandon');
  await tap(page,'lift-accept');
  await go(page,'liftBook','Buku Usaha dan Pesawat Sederhana');
  await tap(page,'lift-read');
  await go(page,'liftBench',bench);

  await page.locator('[data-lift-tool=ramp]').tap();
  await tap(page,'lift-start');
  await move(page,4);
  await expect(el(page,'lift-record')).toBeVisible();
  await expect(el(page,'lift-conclusion')).toHaveCount(0);
  await expect(el(page,'lift-results')).toHaveCount(0);
  await page.locator('[data-lift-tool=pulley]').tap();
  await expect(el(page,'lift-record')).toHaveCount(0);
  await expect(el(page,'lift-results')).toHaveCount(0);
  await tap(page,'lift-start');
  await move(page,2);
  await expect(page.getByRole('img',{name:/langkah 2 dari 4/})).toBeVisible();
  await expect(page.locator('body[data-save-state=committed]')).toHaveCount(1);
  await page.reload();
  await tap(page,'start');
  await go(page,'liftBench',bench);
  await expect(page.getByRole('img',{name:/Katrol bergerak.*langkah 2 dari 4/})).toBeVisible();
  await move(page,2);
  await page.screenshot({path:info.outputPath('01-katrol.jpg'),type:'jpeg'});
  await tap(page,'lift-record');
  await expect(page.locator('[data-lift-record=pulley] td')).toHaveText(['60','2','1','120']);
  await expect(page.locator('[data-lift-record=ramp]')).toHaveCount(0);

  await page.locator('[data-lift-tool=ramp]').tap();
  await tap(page,'lift-start');
  await move(page,4);
  await page.screenshot({path:info.outputPath('02-bidang-miring.jpg'),type:'jpeg'});
  await tap(page,'lift-record');
  await expect(page.locator('[data-lift-record=ramp] td')).toHaveText(['30','4','1','120']);
  const form=el(page,'lift-conclusion');
  await form.locator('[name=lower]').selectOption('ramp');
  await form.locator('[name=work]').selectOption('less');
  await form.locator('[name=reason]').selectOption('longer');
  await form.locator('button').tap();
  await expect(el(page,'lift-feedback')).toContainText('Kalikan');
  await expect(el(page,'coin-balance')).toHaveText('0');
  await form.locator('[name=work]').selectOption('same');
  await form.locator('button').tap();
  await expect(page.locator('.success-banner')).toContainText('M10 selesai');
  await expect(el(page,'coin-balance')).toHaveText('100');
  await page.screenshot({path:info.outputPath('03-perbandingan.jpg'),type:'jpeg'});

  await tap(page,'close-panel');
  await tap(page,'settings');
  const download=page.waitForEvent('download');
  await tap(page,'export');
  const save=JSON.parse(readFileSync((await (await download).path())!,'utf8'));
  expect(save.version).toBe(31);
  expect(save.missions.M10.records.ramp.workJ).toBe(120);
  expect(save.missions.M10.records.pulley.workJ).toBe(120);
  expect(save.missions.M10.records.ramp.trialId).toBeGreaterThan(save.missions.M10.records.pulley.trialId);
  expect(save.economy.ledger.map((row:{missionId:string})=>row.missionId)).toEqual(['M10']);
});
