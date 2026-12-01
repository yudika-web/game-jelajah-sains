import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

test.use({ hasTouch: true, viewport: { width: 1280, height: 900 }, deviceScaleFactor: .8 });
const el = (page: Page, id: string) => page.locator('#' + id);
const tap = (page: Page, id: string) => el(page, id).tap();
const body = (page: Page) => el(page, 'panel-content');

async function start(page: Page) {
  await page.goto('/');
  await el(page, 'input-mode').selectOption('ifp');
  await tap(page, 'start');
  await tap(page, 'settings');
  await el(page, 'reduced-motion').check();
  await el(page, 'low-quality').check();
  await tap(page, 'close-panel');
}

async function go(page: Page, place: string, title: string) {
  if (await el(page, 'panel').isVisible()) await tap(page, 'close-panel');
  await tap(page, 'map');
  await page.locator(`[data-destination="${place}"]`).tap();
  await expect(el(page, 'panel-title')).toHaveText(title, { timeout: 60_000 });
}

async function selectMission(page: Page, id: string) {
  if (await el(page, 'panel').isVisible()) await tap(page, 'close-panel');
  await el(page, 'active-mission').selectOption(id);
}

async function answer(page: Page, value: string) {
  await el(page, 'side-answer').selectOption(value);
  await el(page, 'side-choice').getByRole('button').tap();
}

async function done(page: Page, id: string) {
  await expect(page.locator('.success-banner')).toContainText(`${id} selesai`);
  await expect(page.locator('body')).toHaveAttribute('data-save-state', 'committed');
}

async function saved(page: Page) {
  await tap(page, 'close-panel');
  await tap(page, 'settings');
  const file = page.waitForEvent('download');
  await tap(page, 'export');
  return JSON.parse(readFileSync((await (await file).path())!, 'utf8'));
}

test('S01–S03 from their Kota stations preserve M02 and M09 progress', async ({ page }, info) => {
  test.setTimeout(240_000);
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await start(page);

  await selectMission(page, 'S01');
  await go(page, 'marketDensity', 'Alat Ukur di Meja Kota');
  await tap(page, 'side-accept');
  await answer(page, 'scale');
  await expect(el(page, 'side-feedback')).toContainText('Cocokkan besaran');
  await answer(page, 'ruler');
  await expect(body(page)).toContainText('berhenti pada tanda 18');
  for (const value of ['cm', 'scale', 'g', 'cylinder', 'mL']) await answer(page, value);
  await done(page, 'S01');
  await expect(body(page)).toContainText('120 mL');

  await selectMission(page, 'S02');
  await go(page, 'warga', 'Wadah Es Pilihan Pak Wira');
  await tap(page, 'side-accept');
  await tap(page, 'side-go');
  await expect(el(page, 'side-choice')).toBeVisible({ timeout: 60_000 });
  await answer(page, 'walls');
  await tap(page, 'side-observe');
  await tap(page, 'side-observe');
  await expect(body(page)).toContainText('600 g');
  await expect(body(page)).toContainText('800 g');
  await tap(page, 'side-go');
  await expect(el(page, 'side-choice')).toBeVisible({ timeout: 60_000 });
  await answer(page, 'C');
  await answer(page, 'heat');
  await done(page, 'S02');
  await page.screenshot({ path: info.outputPath('01-wadah-es.jpg'), type: 'jpeg' });

  await selectMission(page, 'S03');
  await go(page, 'healthBench', 'Ikuti Perjalanan Makanan');
  await tap(page, 'side-accept');
  for (const value of ['mouth', 'esophagus', 'stomach', 'small', 'large', 'esophagus', 'stomach', 'small']) await answer(page, value);
  await done(page, 'S03');
  await expect(body(page)).toContainText('Sebagian besar zat gizi diserap');
  const backup = await saved(page);
  expect(backup.version).toBe(36);
  expect(backup.missions.M02.history).toEqual([]);
  expect(backup.missions.M09.history).toEqual([]);
  expect(backup.economy.ledger.map((row: { missionId: string }) => row.missionId)).toEqual(['S01', 'S02', 'S03']);
  expect(errors).toEqual([]);
});

test('S04–S06 from Kebun stations, including care resume and a reward-safe retake', async ({ page }, info) => {
  test.setTimeout(280_000);
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await start(page);
  await selectMission(page, 'S04');
  await go(page, 'gardenGate', 'Gerbang menuju Kebun Kehidupan');
  await tap(page, 'enter-region');
  await expect(el(page, 'active-mission')).toHaveValue('S04');
  await go(page, 'sari', 'Titik Tanam untuk Benih');
  await tap(page, 'side-accept');
  for (const reading of ['460 mL', '540 mL']) {
    await tap(page, 'side-go');
    await expect(el(page, 'side-observe')).toBeVisible({ timeout: 60_000 });
    await tap(page, 'side-observe');
    await expect(el(page, 'side-latest')).toContainText(reading);
  }
  await tap(page, 'side-go');
  await expect(el(page, 'side-choice')).toBeVisible({ timeout: 60_000 });
  await answer(page, 'sunny');
  await answer(page, 'both');
  await done(page, 'S04');

  await go(page, 'sideAnimalPens', 'Kandang Nyaman untuk Ayam dan Kelinci');
  await expect(el(page, 'active-mission')).toHaveValue('S05');
  await tap(page, 'side-accept');
  await answer(page, 'candy');
  await expect(el(page, 'side-welfare').locator('[data-care="needs"]')).toHaveText('Pakan: Perlu penyesuaian');
  for (const value of ['ration', 'clean', 'forage', 'shelter']) await answer(page, value);
  await expect(el(page, 'side-welfare')).toContainText('Ayam · 4/4 terpenuhi');
  await expect(page.locator('body')).toHaveAttribute('data-save-state', 'committed');
  await page.reload();
  await expect(el(page, 'start')).toContainText('Lanjutkan');
  await tap(page, 'start');
  await tap(page, 'journal');
  await expect(body(page)).toContainText('4 dari 8 bukti');
  await tap(page, 'side-go');
  await expect(el(page, 'side-choice')).toBeVisible({ timeout: 60_000 });
  for (const value of ['hay', 'clean', 'hop', 'hide']) await answer(page, value);
  await done(page, 'S05');
  await expect(body(page)).toContainText('Kelinci · 4/4 terpenuhi');
  await page.screenshot({ path: info.outputPath('02-indikator-kandang.jpg'), type: 'jpeg' });
  await expect(el(page, 'coin-balance')).toHaveText('60');
  await tap(page, 'side-reset');
  await tap(page, 'side-confirm-reset');
  await expect(body(page)).toContainText('Hadiah pertama tercatat');
  await tap(page, 'side-go');
  await expect(el(page, 'side-accept')).toBeVisible({ timeout: 60_000 });
  await tap(page, 'side-accept');
  for (const value of ['ration', 'clean', 'forage', 'shelter', 'hay', 'clean', 'hop', 'hide']) await answer(page, value);
  await done(page, 'S05');
  await expect(el(page, 'coin-balance')).toHaveText('60');

  await go(page, 'sideCompost', 'Dari Sisa Dapur ke Kompos');
  await tap(page, 'side-accept');
  for (const value of ['organic', 'other', 'organic', 'other', 'organic', 'other']) await answer(page, value);
  for (const day of [0, 7, 14]) {
    await tap(page, 'side-observe');
    await expect(el(page, 'side-latest')).toContainText(`Hari ${day}`);
  }
  await answer(page, 'microbes');
  await done(page, 'S06');
  await expect(body(page)).toContainText('180 g');
  await page.screenshot({ path: info.outputPath('03-penguraian-kompos.jpg'), type: 'jpeg' });

  const backup = await saved(page);
  expect(backup.missions.M14.day).toBe(0);
  expect(backup.missions.M14.accepted).toBe(false);
  expect(backup.missions.M20.accepted).toBe(false);
  expect(backup.economy.ledger.map((row: { missionId: string }) => row.missionId)).toEqual(['S04', 'S05', 'S06']);
  expect(backup.economy.balance).toBe(90);
  expect(errors).toEqual([]);
});
