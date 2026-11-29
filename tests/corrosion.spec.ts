import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

test.use({ hasTouch: true, viewport: { width: 1280, height: 900 }, deviceScaleFactor: .8 });
const el = (page: Page, id: string) => page.locator('#' + id);
const tap = (page: Page, id: string) => el(page, id).tap();
const bench = 'Stasiun Uji Kupon Besi';

async function go(page: Page, place: string, title: string) {
  if (await el(page, 'panel').isVisible()) await tap(page, 'close-panel');
  await tap(page, 'map');
  await page.locator(`[data-destination="${place}"]`).tap();
  await expect(el(page, 'panel-title')).toHaveText(title, { timeout: 60_000 });
}
async function choose(page: Page, form: string, name: string, value: string) {
  await el(page, 'm18-' + form).locator('label').filter({ has: page.locator(`input[name="${name}"][value="${value}"]`) }).tap();
}
async function submit(page: Page, form: string) { await el(page, 'm18-' + form).getByRole('button').tap(); }

test('M18 rejects a confounded design, resumes day 1, and rewards a controlled corrosion comparison', async ({ page }, info) => {
  test.setTimeout(240_000);
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await el(page, 'input-mode').selectOption('ifp');
  await tap(page, 'start');
  await tap(page, 'settings');
  await el(page, 'reduced-motion').check();
  await el(page, 'low-quality').check();
  await tap(page, 'close-panel');
  await el(page, 'active-mission').selectOption('M18');
  await go(page, 'workshopGate', 'Gerbang menuju Bengkel dan Energi');
  await tap(page, 'enter-region');
  await expect(el(page, 'world')).toHaveAttribute('data-region', 'workshop');
  await expect(el(page, 'active-mission')).toHaveValue('M18');

  await go(page, 'bima', 'Kak Bima · Misteri Bengkel Berkarat');
  await tap(page, 'm18-accept');
  await tap(page, 'm18-go-book');
  await expect(el(page, 'panel-title')).toHaveText('Buku Reaksi dan Korosi', { timeout: 45_000 });
  await tap(page, 'm18-read');
  await tap(page, 'm18-go-demo');
  await expect(el(page, 'panel-title')).toHaveText('Meja Indikator Reaksi', { timeout: 45_000 });
  await tap(page, 'm18-demo');
  await expect(page.getByRole('img', { name: /Larutan soda kue.*Gelembung/ })).toBeInViewport();
  await expect(page.getByRole('img', { name: /Air.*tenang/ })).toBeVisible();
  await choose(page, 'demo-record', 'observation', 'both');
  await submit(page, 'demo-record');
  await expect(el(page, 'm18-feedback')).toContainText('Bandingkan gelembung');
  await choose(page, 'demo-record', 'observation', 'bubbles');
  await submit(page, 'demo-record');
  await expect(el(page, 'm18-feedback')).toContainText('tercatat');
  await page.screenshot({ path: info.outputPath('01-indikator.jpg'), type: 'jpeg' });
  await tap(page, 'm18-go-bench');
  await expect(el(page, 'panel-title')).toHaveText(bench, { timeout: 45_000 });

  await tap(page, 'm18-factor-salt');
  await el(page, 'm18-adjust-salt').check();
  await el(page, 'm18-adjust-coating').check();
  await tap(page, 'm18-start');
  await expect(el(page, 'm18-feedback')).toContainText('Lebih dari satu faktor berubah');
  await expect(el(page, 'm18-day')).toHaveCount(0);
  await page.screenshot({ path: info.outputPath('02-rancangan.jpg'), type: 'jpeg' });
  await el(page, 'm18-adjust-coating').uncheck();
  await tap(page, 'm18-start');
  const table = page.getByRole('table', { name: 'Data kupon aktif' });
  await expect(table.getByRole('row').nth(1).locator('td')).toHaveText(['0', '0']);
  await tap(page, 'm18-step');
  await expect(el(page, 'm18-day')).toHaveText('Hari ke-1');
  await expect(table.getByRole('row').nth(2).locator('td')).toHaveText(['4', '9']);
  await expect(page.locator('body')).toHaveAttribute('data-save-state', 'committed');

  await page.reload();
  await tap(page, 'start');
  await go(page, 'corrosionBench', bench);
  await expect(el(page, 'm18-day')).toHaveText('Hari ke-1');
  await expect(el(page, 'm18-adjust-salt')).toBeChecked();
  await expect(el(page, 'm18-adjust-coating')).not.toBeChecked();
  await tap(page, 'm18-step');
  await tap(page, 'm18-step');
  await expect(table.getByRole('row').nth(4).locator('td')).toHaveText(['12', '27']);
  await expect(el(page, 'm18-rate')).toContainText('A 4 dan B 9 poin persentase/hari');
  const image = page.getByRole('img', { name: 'Kupon B, 27% permukaan berkarat' });
  await image.evaluate(el => el.scrollIntoView({ block: 'center' }));
  await expect(image).toBeInViewport();
  await page.screenshot({ path: info.outputPath('03-kupon.jpg'), type: 'jpeg' });
  await choose(page, 'record', 'observation', 'spots');
  await choose(page, 'record', 'faster', 'A');
  await submit(page, 'record');
  await expect(el(page, 'm18-feedback')).toContainText('Bandingkan kedua angka laju');
  await choose(page, 'record', 'faster', 'B');
  await submit(page, 'record');
  await expect(el(page, 'coin-balance')).toHaveText('0');
  await tap(page, 'm18-journal');
  await expect(page.getByRole('heading', { name: 'Kesimpulan' })).toBeVisible();
  await choose(page, 'conclusion', 'rust', 'new');
  await choose(page, 'conclusion', 'bubbles', 'identify');
  await submit(page, 'conclusion');
  await expect(el(page, 'm18-feedback')).toContainText('identitas gas');
  await choose(page, 'conclusion', 'bubbles', 'gas');
  await submit(page, 'conclusion');
  await expect(page.locator('.success-banner')).toBeInViewport();
  await expect(page.locator('.success-banner')).toContainText('M18 selesai');
  await expect(el(page, 'coin-balance')).toHaveText('100');
  await page.screenshot({ path: info.outputPath('04-jurnal.jpg'), type: 'jpeg' });

  await tap(page, 'close-panel');
  await tap(page, 'settings');
  const download = page.waitForEvent('download');
  await tap(page, 'export');
  const save = JSON.parse(readFileSync((await (await download).path())!, 'utf8'));
  expect(save.version).toBe(35);
  expect(save.missions.M18).toMatchObject({ demo: 'recorded', completed: true, reward: 100, trial: { day: 3 } });
  expect(Object.keys(save.missions.M18.comparisons)).toEqual(['salt']);
  expect(save.economy.ledger.map((row: { missionId: string }) => row.missionId)).toEqual(['M18']);
  expect(errors).toEqual([]);
});
