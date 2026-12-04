import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

test.use({ hasTouch: true, viewport: { width: 1280, height: 900 }, deviceScaleFactor: .8 });
const el = (page: Page, id: string) => page.locator('#' + id);
const tap = (page: Page, id: string) => el(page, id).tap();
const indicator = (page: Page, id: string) => page.locator(`[data-restoration-indicator="${id}"]`);
const journal = 'Jurnal · Pulihkan Wilayah Jelajah';

async function go(page: Page, place: string, title: string) {
  if (await el(page, 'panel').isVisible()) await tap(page, 'close-panel');
  await tap(page, 'map');
  await page.locator(`[data-destination="${place}"]`).tap();
  await expect(el(page, 'panel-title')).toHaveText(title, { timeout: 60_000 });
}

async function travel(page: Page, gate: string, title: string, region: string) {
  await go(page, gate, title);
  await tap(page, 'enter-region');
  await expect(el(page, 'world')).toHaveAttribute('data-region', region);
  await expect(el(page, 'active-mission')).toHaveValue('M20');
}

async function setup(page: Page) {
  await page.goto('/');
  await el(page, 'input-mode').selectOption('ifp');
  await tap(page, 'start');
  await tap(page, 'settings');
  await el(page, 'reduced-motion').check();
  await el(page, 'low-quality').check();
  await tap(page, 'close-panel');
}

async function answer(page: Page, name: string, value: string) {
  await el(page, 'm20-report').locator('label').filter({ has: page.locator(`input[name="${name}"][value="${value}"]`) }).tap();
}

async function submit(page: Page) { await el(page, 'm20-report').getByRole('button').tap(); }

test('M20 class pack supports a partial result and reload with a single reward', async ({ page }, info) => {
  test.setTimeout(200_000);
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await setup(page);
  await tap(page, 'settings');
  await tap(page, 'class-restoration');
  await expect(el(page, 'panel-title')).toHaveText('Paket awal kelas · M20');
  await tap(page, 'm20-load-pack');
  await expect(el(page, 'panel-title')).toHaveText(journal);
  const table = page.getByRole('table', { name: 'Data audit awal' });
  await expect(table.getByRole('row', { name: /Sampah tercampur/ })).toContainText('300 g');
  await expect(table.getByRole('row', { name: /Cadangan air/ })).toContainText('400 mL');
  await expect(table.getByRole('row', { name: /Energi tersimpan/ })).toContainText('4 Wh');

  await tap(page, 'm20-select-waste');
  await expect(el(page, 'm20-select-waste')).toHaveAttribute('aria-pressed', 'true');
  await tap(page, 'm20-select-water');
  await expect(el(page, 'm20-start')).toBeEnabled();
  await tap(page, 'm20-select-energy');
  await expect(el(page, 'm20-feedback')).toContainText('Batalkan satu pilihan');
  await tap(page, 'm20-start');
  await tap(page, 'm20-advance');
  await expect(indicator(page, 'waste')).toContainText('500 g');
  await expect(page.locator('body')).toHaveAttribute('data-save-state', 'committed');

  await page.reload();
  await tap(page, 'start');
  await tap(page, 'journal');
  await expect(el(page, 'panel-title')).toHaveText(journal);
  await expect(indicator(page, 'waste')).toContainText('500 g');
  await tap(page, 'm20-advance');
  await expect(indicator(page, 'energy')).toContainText('Memburuk');
  await expect(indicator(page, 'water')).toContainText('550 mL');
  await expect(indicator(page, 'waste')).toContainText('200 g');
  await expect(el(page, 'coin-balance')).toHaveText('0');

  const form = el(page, 'm20-report');
  await form.locator('select').selectOption('waste');
  await answer(page, 'reason', 'water');
  await answer(page, 'limit', 'short');
  await submit(page);
  await expect(el(page, 'm20-feedback')).toContainText('Cocokkan alasan');
  await answer(page, 'reason', 'waste');
  await submit(page);
  await expect(page.locator('.success-banner')).toContainText('M20 selesai');
  await expect(page.locator('.success-banner')).toBeInViewport();
  await expect(el(page, 'coin-balance')).toHaveText('100');
  await page.screenshot({ path: info.outputPath('01-ringkasan-sampah-air.jpg'), type: 'jpeg' });

  await tap(page, 'close-panel');
  await tap(page,'mission-evaluation');
  await page.locator('[data-evaluation-mission=M20]').tap();
  const evaluation = el(page,'evaluation-evidence');
  await expect(evaluation).toContainText('Sampah tercampur: 800 g awal · 300 g acuan · 200 g pada menit 120.');
  await expect(evaluation).toContainText('Akhir tanpa tindakan · Sampah tercampur 1.000 g');
  await expect(evaluation).toContainText('Cadangan air media: 250 mL awal · 400 mL acuan · 550 mL pada menit 120.');
  await tap(page,'close-panel');
  await tap(page, 'settings');
  const file = page.waitForEvent('download');
  await tap(page, 'export');
  const saved = JSON.parse(readFileSync((await (await file).path())!, 'utf8'));
  expect(saved.version).toBe(40);
  expect(saved.missions.M20).toMatchObject({ completed: true, reward: 100, selected: ['waste', 'water'] });
  expect(saved.missions.M19.completed).toBe(false);
  expect(saved.environment.runs).toEqual({});
  expect(saved.economy.ledger.map((row: { missionId: string }) => row.missionId)).toEqual(['M20']);
  expect(errors).toEqual([]);
});

test('M20 field route records each baseline and accepts an air–energy plan', async ({ page }, info) => {
  test.setTimeout(280_000);
  await setup(page);
  await el(page, 'active-mission').selectOption('M20');
  await go(page, 'nara', 'Bu Nara · Pulihkan Wilayah Jelajah');
  await tap(page, 'm20-accept');
  await expect(el(page, 'm20-start')).toBeDisabled();
  await expect(el(page, 'panel-content')).toContainText('Data awal belum lengkap');

  await travel(page, 'riverGate', 'Gerbang menuju Sungai dan Danau', 'river');
  await go(page, 'wasteAudit', 'Audit sampah tercampur');
  await expect(el(page, 'panel-content')).toContainText('Baki pembanding');
  await tap(page, 'm20-record');
  await expect(el(page, 'panel-content')).toContainText('Data awal sudah tercatat');
  await tap(page, 'm20-journal');
  await expect(el(page, 'm20-start')).toBeDisabled();
  await page.screenshot({ path: info.outputPath('02-audit-belum-lengkap.jpg'), type: 'jpeg' });

  await travel(page, 'riverTownGate', 'Gerbang menuju Kota Sains', 'town');
  await travel(page, 'gardenGate', 'Gerbang menuju Kebun Kehidupan', 'garden');
  await go(page, 'gardenWaterModel', 'Audit cadangan air media');
  await tap(page, 'm20-record');
  await expect(el(page, 'panel-content')).toContainText('Data awal sudah tercatat');
  await travel(page, 'townGate', 'Gerbang menuju Kota Sains', 'town');
  await travel(page, 'workshopGate', 'Gerbang menuju Bengkel dan Energi', 'workshop');
  await go(page, 'energySupplyModel', 'Audit energi tersimpan');
  await tap(page, 'm20-record');
  await expect(el(page, 'panel-content')).toContainText('Data awal sudah tercatat');
  await tap(page, 'm20-journal');
  await tap(page, 'm20-select-water');
  await expect(el(page, 'm20-select-water')).toHaveAttribute('aria-pressed', 'true');
  await tap(page, 'm20-select-energy');
  await tap(page, 'm20-start');
  await tap(page, 'm20-advance');
  await expect(indicator(page, 'energy')).toContainText('3 Wh');
  await tap(page, 'm20-advance');
  await expect(indicator(page, 'energy')).toContainText('4 Wh');
  await expect(indicator(page, 'waste')).toContainText('1.000 g');
  await expect(indicator(page, 'waste')).toContainText('Memburuk');
  await el(page, 'm20-report').locator('select').selectOption('energy');
  await answer(page, 'reason', 'energy');
  await answer(page, 'limit', 'fixed');
  await submit(page);
  await expect(page.locator('.success-banner')).toContainText('M20 selesai');
  await expect(el(page, 'coin-balance')).toHaveText('100');
  await page.screenshot({ path: info.outputPath('03-ringkasan-air-energi.jpg'), type: 'jpeg' });
});
