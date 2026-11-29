import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

test.use({ hasTouch: true, viewport: { width: 1280, height: 900 }, deviceScaleFactor: .8 });
const el = (page: Page, id: string) => page.locator('#' + id);
const tap = (page: Page, id: string) => el(page, id).tap();
const inheritance = 'Meja Persilangan Benih';

async function go(page: Page, place: string, title: string) {
  if (await el(page, 'panel').isVisible()) await tap(page, 'close-panel');
  await tap(page, 'map');
  await page.locator(`[data-destination="${place}"]`).tap();
  await expect(el(page, 'panel-title')).toHaveText(title, { timeout: 60_000 });
}
async function answer(page: Page, form: string, value: string) {
  const target = el(page, 'm19-' + form);
  await target.locator('label').filter({ has: page.locator(`input[value="${value}"]`) }).tap();
  await target.getByRole('button').tap();
}

test('M19 reproduces a finite sample, checks a fermentation control, and rewards both proofs', async ({ page }, info) => {
  test.setTimeout(260_000);
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await el(page, 'input-mode').selectOption('ifp');
  await tap(page, 'start');
  await tap(page, 'settings');
  await el(page, 'reduced-motion').check();
  await el(page, 'low-quality').check();
  await tap(page, 'close-panel');
  await el(page, 'active-mission').selectOption('M19');
  await go(page, 'gardenGate', 'Gerbang menuju Kebun Kehidupan');
  await tap(page, 'enter-region');
  await expect(el(page, 'world')).toHaveAttribute('data-region', 'garden');
  await expect(el(page, 'active-mission')).toHaveValue('M19');
  await go(page, 'sari', 'Bu Sari · Benih dan Fermentasi');
  await tap(page, 'm19-accept');
  await tap(page, 'm19-go-book');
  await expect(el(page, 'panel-title')).toHaveText('Buku Pewarisan dan Fermentasi', { timeout: 45_000 });
  await tap(page, 'm19-read');
  await tap(page, 'm19-go-seed');
  await expect(el(page, 'panel-title')).toHaveText(inheritance, { timeout: 45_000 });

  await el(page, 'm19-parent-0').selectOption('Pp');
  await el(page, 'm19-parent-1').selectOption('Pp');
  await expect(page.getByRole('table', { name: 'Kotak Punnett' }).locator('td')).toHaveText(['PP', 'Pp', 'Pp', 'pp']);
  await answer(page, 'predict', '50');
  await expect(el(page, 'm19-feedback')).toContainText('Hitung kotak');
  await answer(page, 'predict', '75');
  await page.screenshot({ path: info.outputPath('01-prediksi.jpg'), type: 'jpeg' });
  await tap(page, 'm19-start');
  await tap(page, 'm19-step');
  const rows = page.getByRole('table', { name: 'Hasil putaran benih' }).locator('tbody tr');
  const sample = await rows.allTextContents();
  await tap(page, 'm19-reset');
  await tap(page, 'm19-start');
  await tap(page, 'm19-step');
  expect(await rows.allTextContents()).toEqual(sample);
  await tap(page, 'm19-step');
  const middle = await rows.allTextContents();
  await expect(page.locator('body')).toHaveAttribute('data-save-state', 'committed');

  await page.reload();
  await tap(page, 'start');
  await go(page, 'inheritanceBench', inheritance);
  expect(await rows.allTextContents()).toEqual(middle);
  await tap(page, 'm19-step');
  await expect(el(page, 'm19-sample')).toContainText('21/24 ungu (87,5%)');
  await el(page, 'm19-sample').evaluate(el => el.scrollIntoView({ block: 'center' }));
  await page.screenshot({ path: info.outputPath('02-sampel.jpg'), type: 'jpeg' });
  await answer(page, 'explain', 'exact');
  await expect(el(page, 'm19-feedback')).toContainText('Bandingkan prediksi');
  await answer(page, 'explain', 'sampling');
  await expect(page.locator('.success-banner')).toContainText('Bukti bagian ini tersimpan');
  await expect(el(page, 'coin-balance')).toHaveText('0');
  await tap(page, 'm19-go-ferment');
  await expect(el(page, 'panel-title')).toHaveText('Meja Fermentasi Adonan', { timeout: 45_000 });

  await el(page, 'm19-comparator').selectOption('differentWarmth');
  await tap(page, 'm19-start');
  await expect(el(page, 'm19-feedback')).toContainText('Samakan porsi dan suhu');
  await expect(page.getByRole('table', { name: 'Indikator adonan dan gas' })).toHaveCount(0);
  await el(page, 'm19-comparator').selectOption('noYeast');
  await tap(page, 'm19-start');
  const fermentation = page.getByRole('table', { name: 'Indikator adonan dan gas' });
  await expect(fermentation.locator('tbody tr').first().locator('td')).toHaveText(['100', '100', '0', '0']);
  for (let step = 0; step < 3; step++) await tap(page, 'm19-step');
  await expect(fermentation.locator('tbody tr').last().locator('td')).toHaveText(['133', '100', '66', '0']);
  const indicator = page.getByRole('img', { name: /Dengan ragi, volume 133/ });
  await indicator.evaluate(el => el.scrollIntoView({ block: 'center' }));
  await expect(indicator).toBeInViewport();
  await page.screenshot({ path: info.outputPath('03-fermentasi.jpg'), type: 'jpeg' });
  await answer(page, 'explain', 'yeastGas');
  await expect(page.locator('.success-banner')).toContainText('Bab M19 selesai');
  await expect(el(page, 'coin-balance')).toHaveText('100');
  await tap(page, 'm19-journal');
  await expect(page.locator('.success-banner')).toContainText('M19 selesai');
  await expect(page.getByRole('heading', { name: 'Pewarisan warna bunga' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Fermentasi adonan' })).toBeVisible();
  await page.screenshot({ path: info.outputPath('04-jurnal.jpg'), type: 'jpeg' });

  await tap(page, 'close-panel');
  await tap(page, 'settings');
  const download = page.waitForEvent('download');
  await tap(page, 'export');
  const saved = JSON.parse(readFileSync((await (await download).path())!, 'utf8'));
  expect(saved.version).toBe(35);
  expect(saved.missions.M19).toMatchObject({ completed: true, reward: 100,
    seed: { prediction: 75, parents: ['Pp', 'Pp'], done: true }, ferment: { comparator: 'noYeast', done: true } });
  expect(saved.missions.M14.completed).toBe(false);
  expect(saved.economy.ledger.map((row: { missionId: string }) => row.missionId)).toEqual(['M19']);
  expect(errors).toEqual([]);
});
