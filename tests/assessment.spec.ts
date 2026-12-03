import { readFileSync } from 'node:fs';
import { expect,test,type Page } from '@playwright/test';
import { healthEpisodes } from '../src/data/healthContent';

test.use({ hasTouch:true,viewport:{width:1280,height:900},deviceScaleFactor:.8 });
const el = (page:Page,id:string)=>page.locator('#'+id);
const tap = (page:Page,id:string)=>el(page,id).tap();
const episode = 'M09-E2';

async function createSession(page:Page,code:string,grade:string,target:string) {
  await tap(page,'class-mode');
  await tap(page,'class-new');
  const form = el(page,'class-create');
  await form.locator('[name=code]').fill(code);
  await form.locator('[name=grade]').selectOption(grade);
  await form.locator('[name=target]').selectOption(target);
  await form.getByRole('button',{name:'Mulai sesi kelas'}).tap();
  await expect(el(page,'class-status')).toContainText(code);
}
async function evaluation(page:Page) {
  await tap(page,'mission-evaluation');
  await page.locator(`[data-evaluation-mission=${episode}]`).tap();
}
const reason = '=2+2, "contoh"\nLaju napas model meningkat.';
async function answer(page:Page,correct:boolean) {
  const form = el(page,'evaluation-form');
  await form.locator('label').filter({has:page.locator(`[name=concept][value="${correct?2:0}"]`)}).tap();
  await form.locator('label').filter({has:page.locator('[name=data][value="1"]')}).tap();
  for (const [row,value] of [1,2,0].entries()) await form.locator(`[data-problem-row="${row}"][data-problem-option="${value}"]`).tap();
  if (!correct) await form.locator('[data-hint=concept] summary').tap();
  await el(page,'evaluation-reason').fill(correct?'Dari 16 menjadi 32 napas/menit. Model memakai satu skenario.':reason);
  await el(page,'evaluation-reflection').fill(correct?'Saya membandingkan dua laju napas dengan selang yang sama.':'Bagaimana laju napas berubah, jika waktu hitung berbeda?');
  await form.getByRole('button',{name:'Kirim Jawaban'}).tap();
  await expect(el(page,'evaluation-locked')).toContainText('terkunci');
}

test('IFP submits, reloads and improves an episode, then filters, reviews and exports the two groups',async({page},info)=>{
  test.setTimeout(180_000);
  const errors:string[]=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto('/');
  await tap(page,'start');
  await tap(page,'settings');
  await el(page,'reduced-motion').check();
  await el(page,'low-quality').check();
  await tap(page,'close-panel');
  await createSession(page,'B-17','IX','M20');
  await createSession(page,'001','VIII',episode);
  await expect(el(page,'mission-evaluation')).toBeHidden();
  await tap(page,'map');
  await page.locator('[data-destination=healthBench]').tap();
  await expect(el(page,'panel-title')).toContainText(episode);
  await tap(page,'health-read');
  for (const task of healthEpisodes[episode].tasks) {
    const form = el(page,'health-observe');
    await form.locator('select').selectOption(task.answer);
    await form.getByRole('button').tap();
  }
  const conclusion = el(page,'health-explain');
  await conclusion.locator('select').selectOption(healthEpisodes[episode].explanation.answer);
  await conclusion.getByRole('button').tap();
  await expect(el(page,'health-episode-done')).toBeVisible();
  await tap(page,'close-panel');
  await evaluation(page);
  await expect(el(page,'evaluation-evidence')).toContainText('32 napas/menit');
  await answer(page,false);
  await expect(el(page,'evaluation-score')).toContainText('50 / 100');
  await expect(el(page,'evaluation-form')).toHaveCount(0);
  await expect(el(page,'assessment-view')).toContainText('Pertukaran gas');

  await page.reload();
  await tap(page,'start');
  await evaluation(page);
  await expect(el(page,'evaluation-score')).toContainText('Percobaan 1');
  await expect(page.locator('.assessment-free-text').first()).toHaveText(reason);
  await tap(page,'evaluation-retry');
  await answer(page,true);
  await expect(el(page,'evaluation-score')).toContainText('Nilai Sementara · 80 / 100');
  await expect(page.locator('.assessment-attempt')).toHaveCount(2);
  await tap(page,'close-panel');

  await tap(page,'class-mode');
  await tap(page,'class-report');
  const table = el(page,'assessment-report');
  await expect(table.getByRole('row',{name:/B-17/})).toContainText('Misi belum selesai');
  await expect(table.getByRole('row',{name:/001/})).toContainText('2 percobaan tertunda');
  await el(page,'evaluation-filter-grade').selectOption('VIII');
  await expect(table.getByRole('row',{name:/B-17/})).toHaveCount(0);
  await el(page,'evaluation-filter-chapter').selectOption('M20');
  await expect(el(page,'evaluation-export')).toBeDisabled();
  await el(page,'evaluation-filter-chapter').selectOption('M09');
  await el(page,'evaluation-filter-session').selectOption({label:await el(page,'evaluation-filter-session').locator('option').last().textContent()??''});
  await tap(page,'evaluation-rubric');
  const rubric = el(page,'assessment-rubric-form');
  await rubric.locator('[name=concept]').fill('25');
  await rubric.getByRole('button',{name:'Simpan rubrik'}).tap();
  await expect(el(page,'assessment-feedback')).toContainText('100%');
  await rubric.locator('[name=reflection]').fill('25');
  await rubric.getByRole('button',{name:'Simpan rubrik'}).tap();
  await expect(table.getByRole('row',{name:/001/})).toContainText('75 / 100');
  await table.getByRole('button',{name:'Lihat percobaan'}).tap();
  await page.locator('[data-evaluation-review="1"]').tap();
  const review = el(page,'assessment-review-form');
  await review.locator('[name=level]').selectOption('3');
  await review.locator('[name=note]').fill('Sesuai data, dan menyebutkan batas.\nBahas variasi peserta.');
  await review.getByRole('button',{name:'Simpan telaah'}).tap();
  await expect(table.getByRole('row',{name:/001/})).toContainText('100 / 100');
  await expect(table.getByRole('row',{name:/001/})).toContainText('1 percobaan tertunda');
  await page.screenshot({path:info.outputPath('01-rekap-guru.jpg'),type:'jpeg'});
  const download = page.waitForEvent('download');
  await tap(page,'evaluation-export');
  const csv = readFileSync((await (await download).path())!,'utf8');
  expect(csv).toContain('"50 (sementara)","100","1"');
  expect(csv).toContain('"\'001"');
  expect(csv).toContain('"\'=2+2, ""contoh""\nLaju napas model meningkat."');
  expect(csv).toContain('"\'Sesuai data, dan menyebutkan batas.\nBahas variasi peserta."');
  expect(csv).not.toContain('B-17');
  await tap(page,'evaluation-coverage');
  await expect(el(page,'assessment-view')).toContainText('M09-E2-K · Draf');
  expect(errors).toEqual([]);
});
