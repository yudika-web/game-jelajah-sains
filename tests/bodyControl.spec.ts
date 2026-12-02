import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

test.use({ hasTouch: true, viewport: { width: 1280, height: 900 }, deviceScaleFactor: .8 });
const el = (page: Page, id: string) => page.locator('#' + id);
const tap = (page: Page, id: string) => el(page, id).tap();

async function go(page: Page, place: string, title: string) {
  if (await el(page, 'panel').isVisible()) await tap(page, 'close-panel');
  await tap(page, 'map');
  await page.locator(`[data-destination="${place}"]`).tap();
  await expect(el(page, 'panel-title')).toHaveText(title, { timeout: 60_000 });
}

async function answer(page: Page, form: string, value: string) {
  const target = el(page, 'm15-' + form);
  await target.locator('label').filter({ has: page.locator(`input[value="${value}"]`) }).tap();
  await target.getByRole('button').tap();
}

const bench = 'Meja Simulasi Pusat Kendali Tubuh';

test('M15 keeps independent evidence, accessible touch controls and one chapter award', async ({ page }, info) => {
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
  await el(page, 'active-mission').selectOption('M15');
  await go(page, 'ratri', 'Bu Ratri · Pusat Kendali Tubuh');
  await tap(page, 'm15-accept');
  await expect(el(page, 'm15-go')).toBeFocused();
  await tap(page, 'm15-go');
  await expect(el(page, 'panel-title')).toHaveText(bench, { timeout: 45_000 });
  await expect(el(page, 'm15-M15-E2')).toHaveCSS('min-height', '64px');
  await el(page, 'm15-assist').check();
  await expect(el(page, 'm15-M15-E2')).toHaveCSS('min-height', '76px');
  await el(page, 'm15-M15-E2').focus();
  await page.keyboard.press('Enter');
  await tap(page, 'm15-read');
  await expect(page.getByRole('img', { name: /Sistem reproduksi laki-laki/ })).toBeInViewport();
  await tap(page, 'm15-testis');
  await expect(el(page, 'm15-match').locator('input').first()).toBeFocused();
  await answer(page, 'match', 'vas');
  await expect(el(page, 'm15-feedback')).toContainText('struktur A');
  await expect(el(page, 'm15-evidence')).toHaveText('0/6 bukti');
  for (const part of ['testis', 'epididymis', 'vas']) {
    await tap(page, 'm15-' + part);
    await answer(page, 'match', part);
  }
  await page.getByRole('img', { name: /Sistem reproduksi laki-laki/ }).scrollIntoViewIfNeeded();
  await page.screenshot({ path: info.outputPath('02a-diagram.jpg'), type: 'jpeg' });
  await tap(page, 'm15-female');
  await expect(page.getByRole('img', { name: /Sistem reproduksi perempuan/ })).toBeInViewport();
  for (const part of ['ovary', 'tube', 'uterus']) {
    await tap(page, 'm15-' + part);
    await answer(page, 'match', part);
  }
  await page.getByRole('img', { name: /Sistem reproduksi perempuan/ }).scrollIntoViewIfNeeded();
  await page.screenshot({ path: info.outputPath('02b-diagram.jpg'), type: 'jpeg' });
  await answer(page, 'explain', 'uterus');
  await expect(el(page, 'm15-done')).toContainText('Episode tuntas');
  await expect(el(page, 'm15-menu')).toBeFocused();
  await expect(el(page, 'coin-balance')).toHaveText('0');
  await tap(page, 'm15-menu');
  await expect(el(page, 'm15-M15-E1')).toContainText('Belum mulai');

  await tap(page, 'm15-M15-E1');
  await tap(page, 'm15-read');
  await tap(page, 'm15-lamp');
  await tap(page, 'm15-motor');
  await expect(el(page, 'm15-feedback')).toContainText('Gunakan arah sinyal');
  for (const part of ['retina', 'sensory', 'brain', 'motor', 'muscle']) await tap(page, 'm15-' + part);
  await expect(el(page, 'm15-response')).toContainText('Jari model menekan tombol');
  await el(page, 'm15-response').scrollIntoViewIfNeeded();
  await page.screenshot({ path: info.outputPath('01-saraf.jpg'), type: 'jpeg' });
  await answer(page, 'explain', 'inward');
  await tap(page, 'm15-menu');
  await tap(page, 'm15-M15-E3');
  await tap(page, 'm15-read');
  await tap(page, 'm15-neutral');
  await tap(page, 'm15-advance');
  await tap(page, 'm15-advance');
  await tap(page, 'm15-record');
  await tap(page, 'm15-warm');
  await tap(page, 'm15-advance');
  await expect(page.getByRole('table', { name: 'Pembacaan Hangat' })).toContainText('37,6 °C');
  await expect(page.locator('body')).toHaveAttribute('data-save-state', 'committed');

  await page.reload();
  await tap(page, 'start');
  await go(page, 'bodyControlBench', bench);
  await expect(el(page, 'm15-M15-E1')).toContainText('Tuntas');
  await expect(el(page, 'm15-M15-E2')).toContainText('Tuntas');
  await expect(el(page, 'm15-M15-E3')).toContainText('1/3 bukti');
  await tap(page, 'm15-M15-E3');
  await expect(page.getByRole('table', { name: 'Pembacaan Hangat' })).toContainText('37,6 °C');
  await tap(page, 'm15-advance');
  await expect(page.getByRole('table', { name: 'Pembacaan Hangat' })).toContainText('37,2 °C');
  await tap(page, 'm15-record');
  await tap(page, 'm15-cold');
  await tap(page, 'm15-advance');
  await tap(page, 'm15-advance');
  await expect(page.getByRole('table', { name: 'Pembacaan Dingin' })).toContainText('Menggigil');
  await tap(page, 'm15-record');
  await page.screenshot({ path: info.outputPath('03-homeostasis.jpg'), type: 'jpeg' });
  await answer(page, 'explain', 'amplifies');
  await expect(el(page, 'm15-feedback')).toContainText('menit ke-5 dan ke-10');
  await expect(el(page, 'coin-balance')).toHaveText('0');
  await answer(page, 'explain', 'opposes');
  await expect(el(page, 'm15-done')).toContainText('Bab M15 selesai');
  await expect(el(page, 'coin-balance')).toHaveText('100');
  await tap(page, 'm15-journal');
  await expect(page.locator('.success-banner')).toContainText('M15 selesai');
  await page.screenshot({ path: info.outputPath('04-jurnal.jpg'), type: 'jpeg' });

  await tap(page, 'close-panel');
  await tap(page, 'settings');
  const download = page.waitForEvent('download');
  await tap(page, 'export');
  const saved = JSON.parse(readFileSync((await (await download).path())!, 'utf8'));
  expect(saved.version).toBe(39);
  expect(saved.missions.M15.explained).toEqual(['M15-E2', 'M15-E1', 'M15-E3']);
  expect(saved.missions.M15.reward).toBe(100);
  expect(saved.missions.M09.completed).toBe(false);
  expect(saved.economy.ledger.map((row: { missionId: string }) => row.missionId)).toEqual(['M15']);
  expect(errors).toEqual([]);
});
