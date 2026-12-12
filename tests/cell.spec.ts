import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { cellPartIds, cellParts } from '../src/data/cellLab';

test.use({ hasTouch: true, viewport: { width:1280, height:900 }, deviceScaleFactor:.8 });
const el = (page:Page,id:string) => page.locator('#'+id);
const tap = (page:Page,id:string) => el(page,id).tap();

async function go(page:Page, place:string, title:string) {
  if (await el(page,'panel').isVisible()) await tap(page,'close-panel');
  await tap(page,'map');
  await page.locator(`[data-destination="${place}"]`).tap();
  await expect(el(page,'panel-title')).toHaveText(title,{timeout:45_000});
}

test('M08 observes both slides, matches model parts and finishes from the packaged build',async({page,context},info)=>{
  test.setTimeout(240_000);
  const origin = new URL('/', info.project.use.baseURL).origin;
  const external:string[]=[],errors:string[]=[];
  page.on('pageerror', error => errors.push(error.message));
  await context.route('**/*',route=>{
    const url=route.request().url();
    if(url.startsWith(origin+'/')||url.startsWith('data:')||url.startsWith('blob:'))return route.continue();
    external.push(url);
    return route.abort();
  });
  await page.goto('/');
  await el(page,'input-mode').selectOption('ifp');
  await tap(page,'start');
  await expect(el(page,'world')).toHaveAttribute('data-ready','true');
  await tap(page,'settings');
  await el(page,'reduced-motion').check();
  await el(page,'low-quality').check();
  await tap(page,'close-panel');
  await el(page,'active-mission').selectOption('M08');
  await go(page,'nara','Bu Nara · Kota Kecil Bernama Sel');
  await tap(page,'cell-accept');
  await go(page,'cellModel','Model Sel Laboratorium');
  await page.locator('[data-cell-part=wall]').tap();
  await expect(el(page,'panel-content')).toContainText('Catat kedua preparat');
  await expect(el(page,'cell-match')).toHaveCount(0);
  await expect(el(page,'garden-status')).toContainText('0/2');
  await go(page,'cellNotes','Catatan Laboratorium Sekolah');
  await tap(page,'cell-read');

  await go(page,'cellScope','Mikroskop Laboratorium');
  await page.locator('[data-instrument=cellScope]').tap();
  await expect(page.locator('#instrument-gallery select')).toHaveValue('cellScope');
  await page.getByLabel('Tutup galeri').tap();
  await expect(el(page,'panel-title')).toHaveText('Mikroskop Laboratorium');
  const scope=el(page,'cell-preview');
  expect((await scope.getByRole('img',{name:/Citra preparat simulasi/}).boundingBox())?.height).toBeGreaterThan(120);
  await expect(scope).toContainText('400 µm');
  await el(page,'cell-magnification').selectOption('400');
  await el(page,'cell-feature').selectOption('wall-row');
  await tap(page,'cell-record');
  await expect(el(page,'cell-feedback')).toContainText('posisi fokus');
  await el(page,'cell-focus-setting').press('ArrowRight');
  await expect(scope).toContainText('Fokus tepat');
  await expect(scope).toContainText('100 µm');
  await tap(page,'cell-record');
  await expect(el(page,'cell-records')).toContainText('Deretan sel bersudut');
  await page.screenshot({path:info.outputPath('01-preparat-bawang.jpg'),type:'jpeg'});

  await el(page,'cell-slide').selectOption('cheek');
  await expect(el(page,'cell-focus-setting')).toHaveValue('0');
  await expect(el(page,'cell-magnification')).toHaveValue('100');
  await el(page,'cell-magnification').selectOption('400');
  await el(page,'cell-focus-setting').press('ArrowLeft');
  await el(page,'cell-feature').selectOption('wall-row');
  await tap(page,'cell-record');
  await expect(el(page,'cell-feedback')).toContainText('garis luar');
  await el(page,'cell-feature').selectOption('irregular-nucleus');
  await tap(page,'cell-record');
  await expect(el(page,'cell-records')).toContainText('Sel tak beraturan');
  await expect(el(page,'cell-records')).toContainText('Deretan sel bersudut');
  await page.screenshot({path:info.outputPath('02-preparat-pipi.jpg'),type:'jpeg'});
  await expect(page.locator('body[data-save-state=committed]')).toHaveCount(1);
  await page.reload();
  await tap(page,'start');
  await expect(el(page,'garden-status')).toContainText('2/2');
  await go(page,'cellModel','Model Sel Laboratorium');
  for (const part of cellPartIds) {
    await page.locator(`[data-cell-part="${part}"]`).tap();
    const form=el(page,'cell-match');
    if(part==='wall'){
      await form.locator('select').selectOption('exchange');
      await form.locator('button').tap();
      await expect(el(page,'cell-feedback')).toContainText('Baca kembali');
    }
    await form.locator('select').selectOption(cellParts[part].answer);
    await form.locator('button').tap();
  }
  const form=el(page,'cell-conclude');
  await form.locator('[name=shared]').selectOption('membrane-nucleus');
  await form.locator('[name=difference]').selectOption('animal-wall');
  await form.locator('button').tap();
  await expect(el(page,'cell-feedback')).toContainText('Periksa dua preparat');
  await form.locator('[name=difference]').selectOption('plant-wall');
  await form.locator('button').tap();
  await expect(page.locator('.success-banner')).toContainText('M08 selesai');
  await expect(el(page,'coin-balance')).toHaveText('100');
  await page.screenshot({path:info.outputPath('03-model-dan-hadiah.jpg'),type:'jpeg'});
  await tap(page,'close-panel');
  await tap(page,'settings');
  const download=page.waitForEvent('download');
  await tap(page,'export');
  const save=JSON.parse(readFileSync((await (await download).path())!,'utf8'));
  expect(save.version).toBe(40);
  expect(save.missions.M08.observations).toEqual({
    onion:{slide:'onion',magnification:400,focus:1,feature:'wall-row'},
    cheek:{slide:'cheek',magnification:400,focus:-1,feature:'irregular-nucleus'},
  });
  expect(save.economy.ledger.map((r:{missionId:string})=>r.missionId)).toEqual(['M08']);
  expect(external).toEqual([]);
  expect(errors).toEqual([]);
});
