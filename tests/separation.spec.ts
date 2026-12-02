import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

test.use({ hasTouch: true, viewport: { width: 1280, height: 900 }, deviceScaleFactor: .8 });
const el = (page: Page, id: string) => page.locator('#' + id);
const tap = (page: Page, id: string) => el(page, id).tap();
const bench = 'Stasiun Pemisahan Campuran';

async function go(page: Page, place: string, title: string) {
  if (await el(page, 'panel').isVisible()) await tap(page, 'close-panel');
  await tap(page, 'map');
  await page.locator(`[data-destination="${place}"]`).tap();
  await expect(el(page, 'panel-title')).toHaveText(title, { timeout: 60_000 });
}

test('M12 classifies particles and explains two valid separations after a checkpoint', async ({ page }, info) => {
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
  await el(page, 'active-mission').selectOption('M12');
  await go(page, 'workshopGate', 'Gerbang menuju Bengkel dan Energi');
  await tap(page, 'enter-region');
  await expect(el(page, 'world')).toHaveAttribute('data-region', 'workshop');
  await expect(el(page, 'active-mission')).toHaveValue('M12');

  await go(page, 'bima', 'Kak Bima · Air untuk Laboratorium');
  await tap(page, 'm12-accept');
  await tap(page, 'm12-go-book');
  await expect(el(page, 'panel-title')).toHaveText('Buku Materi dan Campuran', { timeout: 45_000 });
  await tap(page, 'm12-read');
  await tap(page, 'm12-go-particles');
  await expect(el(page, 'panel-title')).toHaveText('Meja Model Partikel', { timeout: 45_000 });
  await tap(page, 'm12-class-element');
  await tap(page, 'm12-particle-oxygen');
  await tap(page, 'm12-class-compound');
  await expect(el(page, 'm12-feedback')).toContainText('lambang kedua atom');
  await tap(page, 'm12-class-element');
  await tap(page, 'm12-particle-water');
  await tap(page, 'm12-class-compound');
  await tap(page, 'm12-particle-waterOxygen');
  await expect(page.getByRole('img', { name: /Air dan oksigen/ })).toBeVisible();
  await tap(page, 'm12-class-mixture');
  await page.screenshot({ path: info.outputPath('01-partikel.jpg'), type: 'jpeg' });
  await tap(page, 'm12-go-bench');
  await expect(el(page, 'panel-title')).toHaveText(bench, { timeout: 45_000 });

  await tap(page, 'm12-sample-sandAndSalt');
  await tap(page, 'm12-method-evaporate');
  await tap(page, 'm12-run');
  await expect(el(page, 'm12-observation')).toContainText('4 g garam padat dan 8 g pasir');
  await expect(page.getByRole('row', { name: /Indeks kekeruhan/ })).toContainText('Cairan habis');
  await tap(page, 'm12-record');
  await expect(el(page, 'm12-feedback')).toContainText('memerlukan cairan');
  await tap(page, 'm12-method-settle');
  await expect(el(page, 'm12-record')).toHaveCount(0);
  await tap(page, 'm12-run');
  await expect(el(page, 'm12-observation')).toContainText('8 g pasir mengendap');
  await tap(page, 'm12-reset');
  await expect(el(page, 'm12-record')).toHaveCount(0);
  await tap(page, 'm12-method-filter');
  await tap(page, 'm12-run');
  await expect(el(page, 'm12-observation')).toContainText('masih mengandung 4 g garam terlarut');
  await expect(page.locator('body')).toHaveAttribute('data-save-state', 'committed');

  await page.reload();
  await tap(page, 'start');
  await go(page, 'separationBench', bench);
  await expect(el(page, 'm12-method-filter')).toHaveAttribute('aria-pressed', 'true');
  await expect(el(page, 'm12-observation')).toContainText('Saringan menahan 8 g pasir');
  await expect(page.getByRole('row', { name: /Indeks kekeruhan/ }).locator('td')).toHaveText(['80', '0']);
  await expect(page.getByRole('row', { name: /Garam terlarut/ }).locator('td')).toHaveText(['4 g', '4 g']);
  await tap(page, 'm12-record');
  await expect(el(page, 'm12-record')).toBeDisabled();
  await page.screenshot({ path: info.outputPath('02-filtrasi.jpg'), type: 'jpeg' });

  await tap(page, 'm12-sample-saltwater');
  await tap(page, 'm12-method-filter');
  await tap(page, 'm12-run');
  await tap(page, 'm12-record');
  await expect(el(page, 'm12-feedback')).toContainText('Garam masih terlarut');
  await tap(page, 'm12-method-evaporate');
  await tap(page, 'm12-run');
  await expect(el(page, 'm12-observation')).toContainText('100 g air berpindah ke udara sebagai uap');
  await tap(page, 'm12-record');
  await expect(el(page, 'coin-balance')).toHaveText('0');
  await page.screenshot({ path: info.outputPath('03-penguapan.jpg'), type: 'jpeg' });

  await tap(page, 'm12-journal');
  const form = el(page, 'm12-conclusion');
  await form.locator('[name=clarify]').selectOption('dissolved');
  await form.locator('[name=recover]').selectOption('vapor');
  await form.locator('[name=indicator]').selectOption('pure');
  await tap(page, 'm12-finish');
  await expect(el(page, 'm12-feedback')).toContainText('Indeks model mengikuti pasir tersuspensi');
  await form.locator('[name=indicator]').selectOption('model');
  await tap(page, 'm12-finish');
  await expect(page.locator('.success-banner')).toContainText('M12 selesai');
  await expect(page.locator('.success-banner')).toBeInViewport();
  await expect(el(page, 'coin-balance')).toHaveText('100');
  await page.screenshot({ path: info.outputPath('04-jurnal.jpg'), type: 'jpeg' });

  await tap(page, 'close-panel');
  await tap(page, 'settings');
  const download = page.waitForEvent('download');
  await tap(page, 'export');
  const save = JSON.parse(readFileSync((await (await download).path())!, 'utf8'));
  expect(save.version).toBe(38);
  expect(save.missions.M12).toMatchObject({ completed: true, reward: 100 });
  expect(save.missions.M12.records.sandAndSalt).toMatchObject({ method: 'filter', reading: { dissolvedSaltG: 4, collectedSandG: 8 } });
  expect(save.missions.M12.records.saltwater).toMatchObject({ method: 'evaporate', reading: { vaporG: 100, solidSaltG: 4 } });
  expect(save.economy.ledger.map((row: { missionId: string }) => row.missionId)).toEqual(['M12']);
  expect(errors).toEqual([]);
});
