import { readFileSync } from 'node:fs';
import { expect,test,type Page } from '@playwright/test';
import { healthConclusion,healthEpisodes,type HealthId } from '../src/data/healthContent';

test.use({hasTouch:true,viewport:{width:1280,height:900},deviceScaleFactor:.8});
const el=(page:Page,id:string)=>page.locator('#'+id);
const tap=(page:Page,id:string)=>el(page,id).tap();

async function go(page:Page,place:string,title:string){
  if(await el(page,'panel').isVisible()) await tap(page,'close-panel');
  await tap(page,'map');
  await page.locator(`[data-destination="${place}"]`).tap();
  await expect(el(page,'panel-title')).toHaveText(title,{timeout:50_000});
}

async function choose(page:Page,id:string,value:string){
  const form=el(page,id);
  await form.locator('select').selectOption(value);
  await form.locator('button').tap();
}

async function openEpisode(page:Page,id:HealthId) {
  await page.locator(`[data-health-episode="${id}"]`).tap();
  await expect(el(page,'panel-title')).toHaveText(id+' · '+healthEpisodes[id].title,{timeout:50_000});
}

async function finishEpisode(page:Page,id:HealthId,start=0) {
  const episode=healthEpisodes[id];
  if(start===0) await tap(page,'health-read');
  for(const task of episode.tasks.slice(start)) await choose(page,'health-observe',task.answer);
  await choose(page,'health-explain',episode.explanation.answer);
  await expect(el(page,'health-episode-done')).toBeVisible();
}

test('M09 opens E2 first, resumes after reload and awards once after all four independent episodes',async({page},info)=>{
  test.setTimeout(240_000);
  await page.goto('/');
  await el(page,'input-mode').selectOption('ifp');
  await tap(page,'start');
  await tap(page,'settings');
  await el(page,'reduced-motion').check();
  await el(page,'low-quality').check();
  await tap(page,'close-panel');
  await el(page,'active-mission').selectOption('M09');
  await go(page,'ratri','Bu Ratri · Pos Warga Sehat');
  await openEpisode(page,'M09-E2');
  await tap(page,'health-read');
  await choose(page,'health-observe','light');
  await expect(el(page,'health-feedback')).toContainText('urutan istirahat');
  await choose(page,'health-observe','rest');
  await expect(el(page,'health-breath-table')).toContainText('16');
  await expect(page.locator('body[data-save-state=committed]')).toHaveCount(1);
  await page.reload();
  await tap(page,'start');
  await go(page,'healthBench','Meja Simulasi Pos Warga Sehat');
  await expect(page.locator('[data-health-episode=M09-E1]')).toContainText('Belum mulai');
  await expect(page.locator('[data-health-episode=M09-E2]')).toContainText('1/3');
  await openEpisode(page,'M09-E2');
  await finishEpisode(page,'M09-E2',1);
  await expect(el(page,'health-breath-table')).toContainText('32');
  await page.screenshot({path:info.outputPath('01-pernapasan.jpg'),type:'jpeg'});
  await tap(page,'health-menu');
  await expect(el(page,'health-finish')).toHaveCount(0);
  await expect(el(page,'coin-balance')).toHaveText('0');
  for(const id of ['M09-E1','M09-E3','M09-E4'] as const){
    await openEpisode(page,id);
    await finishEpisode(page,id);
    if(id==='M09-E3') await page.screenshot({path:info.outputPath('02-peredaran.jpg'),type:'jpeg'});
    await tap(page,'health-menu');
  }
  await choose(page,'health-finish','one');
  await expect(el(page,'health-feedback')).toContainText('empat episode');
  await choose(page,'health-finish',healthConclusion.answer);
  await expect(page.locator('.success-banner')).toContainText('M09 selesai');
  await expect(el(page,'coin-balance')).toHaveText('100');
  await page.screenshot({path:info.outputPath('03-bab-tuntas.jpg'),type:'jpeg'});
  await tap(page,'close-panel');
  await tap(page,'settings');
  const download=page.waitForEvent('download');
  await tap(page,'export');
  const save=JSON.parse(readFileSync((await (await download).path())!,'utf8'));
  expect(save.version).toBe(37);
  expect(Object.keys(save.missions.M09.episodes)).toEqual(['M09-E1','M09-E2','M09-E3','M09-E4']);
  expect(save.missions.M09.episodes['M09-E2'].observations[2].reading).toEqual({cycles:8,seconds:15,perMinute:32});
  expect(save.economy.ledger.map((receipt:{missionId:string})=>receipt.missionId)).toEqual(['M09']);
});
