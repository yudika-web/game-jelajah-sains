import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { forestFoodNodes, requiredForestLinks, type ForestObservationId } from '../src/data/forestFood';

test.use({ hasTouch: true, viewport: { width: 1280, height: 900 }, deviceScaleFactor: .8 });

const byId = (page: Page, id: string) => page.locator('#' + id);
const tap = (page: Page, id: string) => byId(page, id).tap();
const board = 'Pondok Riset · Jaring Kehidupan';

async function start(page: Page) {
  await byId(page, 'input-mode').selectOption('ifp');
  await byId(page, 'start').tap();
  await expect(byId(page, 'world')).toHaveAttribute('data-ready', 'true');
}

async function go(page: Page, place: string, title: string) {
  if (await byId(page, 'panel').isVisible()) await tap(page, 'close-panel');
  if (await byId(page, 'run-toggle').getAttribute('aria-pressed') !== 'true') await tap(page, 'run-toggle');
  await tap(page, 'map');
  await page.locator(`[data-destination="${place}"]`).tap();
  await expect(byId(page, 'panel-title')).toHaveText(title, { timeout: 110_000 });
}

async function record(page: Page, id: ForestObservationId, wrong = false) {
  const form = page.locator(`[data-forest-observe="${id}"]`);
  if (wrong) {
    await form.locator('select').selectOption('producer');
    await form.locator('button').tap();
    await expect(form.getByRole('status')).toContainText('Bandingkan');
  }
  await form.locator('select').selectOption(forestFoodNodes[id].role);
  await form.locator('button').tap();
  await expect(form).toHaveCount(0);
}

async function waitSaved(page: Page) {
  await expect(page.locator('body[data-save-state=committed]')).toHaveCount(1);
}

test('M06 walks safe IFP routes, corrects the food web and resumes the simulation after reload', async ({ page, context }, info) => {
  test.setTimeout(480_000);
  const errors: string[] = [], external: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  const origin = new URL('/', info.project.use.baseURL).origin;
  await context.route('**/*', route => {
    const url = route.request().url();
    if (url.startsWith(origin + '/') || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
    external.push(url);
    return route.abort();
  });
  await page.goto('/');
  await start(page);
  await tap(page, 'settings');
  await byId(page, 'reduced-motion').check();
  await byId(page, 'low-quality').check();
  await tap(page, 'close-panel');
  await byId(page, 'active-mission').selectOption('M06');
  await go(page, 'rimbaGate', 'Gerbang menuju Rimba dan Gambut');
  await tap(page, 'enter-region');
  await expect(byId(page, 'world')).toHaveAttribute('data-region', 'rimba');
  await go(page, 'damar', 'Pak Damar · Jaring Kehidupan');
  await tap(page, 'forest-food-accept');
  await go(page, 'foodLog', 'Log Pos Penjaga');
  await tap(page, 'forest-food-read');
  await go(page, 'forestResearch', board);
  await expect(byId(page,'panel-content')).toContainText('lengkapi lima pengamatan');
  await expect(page.locator('[data-forest-node]')).toHaveCount(0);
  await go(page, 'foodWatch', 'Pengamatan Jalur Papan');
  await tap(page, 'forest-food-instrument');
  await expect(page.getByRole('img', { name: /Jalur Papan/ })).toBeVisible();
  await record(page, 'leaves');
  await record(page, 'hopper', true);
  await record(page, 'larva');
  await go(page, 'foodPlot', 'Pengamatan Lahan Restorasi');
  await tap(page, 'forest-food-read');
  await tap(page, 'forest-food-instrument');
  await record(page, 'frog');
  await record(page, 'fungus');
  await page.screenshot({ path: info.outputPath('01-pengamatan-restorasi.jpg'), type: 'jpeg' });

  await go(page, 'forestResearch', board);
  const node = (id: string) => page.locator(`[data-forest-node="${id}"]`);
  await node('hopper').tap();
  await node('leaves').tap();
  await expect(byId(page, 'forest-food-feedback')).toContainText('Periksa arah');
  for (const { from, to } of requiredForestLinks) {
    await node(from).tap();
    await node(to).tap();
  }
  await expect(byId(page,'panel-content')).toContainText('5/5 hubungan');
  await page.screenshot({ path: info.outputPath('02-jaring-makanan.jpg'), type: 'jpeg' });
  await tap(page, 'forest-food-start');
  await tap(page, 'forest-food-advance');
  await waitSaved(page);
  await page.reload();
  await start(page);
  await go(page, 'forestResearch', board);
  await expect(page.getByRole('row', { name: /Indeks ketersediaan mangsa katak/ })).toContainText('20');
  await expect(page.getByRole('row', { name: /Indeks ketersediaan mangsa katak/ })).toContainText('12');
  await expect(byId(page, 'forest-food-conclude')).toHaveCount(0);
  await tap(page, 'forest-food-record');
  const conclusion = byId(page, 'forest-food-conclude');
  await conclusion.locator('[name=effect]').selectOption('index-lower');
  await conclusion.locator('[name=evidence]').selectOption('larva-stays');
  await conclusion.locator('[name=action]').selectOption('one-prey');
  await conclusion.locator('button').tap();
  await expect(byId(page, 'forest-food-feedback')).toContainText('Bandingkan kolom');
  await conclusion.locator('[name=action]').selectOption('keep-diversity');
  await conclusion.locator('button').tap();
  await waitSaved(page);
  await expect(page.locator('.success-banner')).toContainText('M06 selesai');
  await expect(byId(page,'coin-balance')).toHaveText('100');
  await page.screenshot({ path: info.outputPath('03-data-dan-hadiah.jpg'), type: 'jpeg' });
  await tap(page, 'close-panel');
  await tap(page,'mission-evaluation');
  await page.locator('[data-evaluation-mission=M06]').tap();
  const evaluation = byId(page,'evaluation-form');
  await expect(byId(page,'evaluation-evidence')).toContainText('Indeks mangsa 20 → 12');
  await evaluation.getByText('Belalang menjadi makanan katak',{exact:true}).tap();
  await evaluation.getByText('Dari 20 menjadi 12',{exact:true}).tap();
  const order = (value:number) => evaluation.locator(`[data-problem-option="${value}"]`).tap();
  await order(0);
  await tap(page,'assessment-undo');
  for (const choice of [1,2,0]) await order(choice);
  await expect(byId(page,'assessment-order').locator('li').first()).toHaveText('Catat kondisi awal');
  await byId(page,'evaluation-reason').fill('Indeks mangsa turun dari 20 menjadi 12. Model tidak mengukur populasi katak.');
  await byId(page,'evaluation-reflection').fill('Sumber makanan lain tetap tersedia pada model.');
  await evaluation.getByRole('button',{name:'Kirim Jawaban'}).tap();
  await expect(byId(page,'evaluation-score')).toContainText('80 / 100');
  await tap(page,'close-panel');
  await tap(page, 'settings');
  const download = page.waitForEvent('download');
  await tap(page, 'export');
  const backup = JSON.parse(readFileSync((await (await download).path())!, 'utf8'));
  expect(backup.version).toBe(40);
  expect(backup.missions.M06.results.after.preyIndex).toBe(12);
  expect(backup.missions.M05.accepted).toBe(false);
  expect(backup.missions['W03-LOG01'].accepted).toBe(false);
  expect(backup.economy.ledger.map((receipt: {missionId: string}) => receipt.missionId)).toEqual(['M06']);
  expect(errors).toEqual([]);
  expect(external).toEqual([]);
});
