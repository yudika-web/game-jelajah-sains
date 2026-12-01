import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { initialGame, makeBackup } from '../src/game/gameState';
import { initialRimba, rimbaTransition, type RimbaEvent } from '../src/game/rimbaMission';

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
  expect(backup.version).toBe(37);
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

test('S07–S09 follow safe Rimba routes and save field evidence separately from M05 and M06', async ({ page }, info) => {
  test.setTimeout(340_000);
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await start(page);
  await selectMission(page, 'S08');
  await go(page, 'rimbaGate', 'Gerbang menuju Rimba dan Gambut');
  await tap(page, 'enter-region');
  await expect(el(page, 'world')).toHaveAttribute('data-region', 'rimba');
  await expect(el(page, 'active-mission')).toHaveValue('S08');
  await tap(page, 'run-toggle');
  await go(page, 'foodLog', 'Enggang, Ara, dan Biji');
  await tap(page, 'side-accept');
  await tap(page, 'side-observe');
  await answer(page, 'bird-fruit');
  await expect(el(page, 'side-feedback')).toContainText('sumber makanan');
  await answer(page, 'fruit-bird');
  await tap(page, 'side-observe');
  await expect(el(page, 'side-seed-table').getByRole('row', { name: /20 m/ })).toContainText('7');
  await answer(page, 'bird');
  await done(page, 'S08');

  await selectMission(page, 'S07');
  await go(page, 'damar', 'Catatan Ciri di Jalur Rimba');
  await tap(page, 'side-accept');
  for (const [organism, feature] of [['lumut', 'capsules'], ['laba-laba', 'eightLegs'], ['pakis', 'spores']]) {
    await tap(page, 'side-go');
    const specimen = page.getByRole('img', { name: `Model ${organism} dari jarak dekat` });
    await expect(specimen).toBeVisible({ timeout: 75_000 });
    if (organism === 'laba-laba') await page.screenshot({ path: info.outputPath('01-ciri-laba-laba.jpg'), type: 'jpeg' });
    await answer(page, feature);
  }
  await done(page, 'S07');
  await expect(el(page, 'panel-content')).toContainText('Delapan kaki');

  await selectMission(page, 'S09');
  await go(page, 'forestRestoration', 'Pilih Petak Restorasi');
  await tap(page, 'side-accept');
  await tap(page, 'side-observe');
  await tap(page, 'side-go');
  await expect(el(page, 'side-observe')).toBeVisible({ timeout: 75_000 });
  await tap(page, 'side-observe');
  await expect(el(page, 'side-plot-table')).toContainText('70%');
  await tap(page, 'side-go');
  await expect(el(page, 'side-choice')).toBeVisible({ timeout: 75_000 });
  await answer(page, 'open');
  await expect(el(page, 'side-plot-table').getByRole('row', { name: /Petak A/ })).toContainText('Ditandai');
  await answer(page, 'cover-damage');
  await done(page, 'S09');
  await page.screenshot({ path: info.outputPath('02-petak-restorasi.jpg'), type: 'jpeg' });

  const backup = await saved(page);
  expect(backup.version).toBe(37);
  expect(backup.missions.M05.observations).toEqual({});
  expect(backup.missions.M06.observations).toEqual([]);
  expect(backup.economy.ledger.map((row: { missionId: string }) => row.missionId)).toEqual(['S08', 'S07', 'S09']);
  expect(errors).toEqual([]);
});

function loadParkedRimbaCart() {
  let rimba = initialRimba();
  const steps: RimbaEvent[] = [
    { type: 'accept' }, { type: 'read', source: 'map' }, { type: 'read', source: 'capacity' }, { type: 'read', source: 'supply' },
    { type: 'inspect', target: 'A' }, { type: 'inspect', target: 'B' }, { type: 'inspect', target: 'C' },
    { type: 'total', ml: 24000 }, { type: 'parts' }, { type: 'repair' }, { type: 'select', tool: 'cart' },
  ];
  for (const event of steps) rimba = rimbaTransition(rimba, event).progress;
  rimba = rimbaTransition(rimba, { type: 'transfer', kind: 'fill', tool: 'cart', amount: 3000, revision: rimba.revision }).progress;
  return rimbaTransition(rimba, { type: 'settle', reason: 'park' }).progress;
}

test('S10–S12 use isolated Bengkel models and keep the parked Rimba cart load', async ({ page }, info) => {
  test.setTimeout(230_000);
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await start(page);
  const rimba = loadParkedRimbaCart();
  expect(rimba.cart).toBe(3_000);
  const before = makeBackup({ ...initialGame(), Rimba: rimba });
  await tap(page, 'settings');
  await el(page, 'import-file').setInputFiles({
    name: 'rimba-parkir.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(before)),
  });
  await expect(el(page, 'settings-feedback')).toContainText('Cadangan valid');
  await tap(page, 'close-panel');

  await selectMission(page, 'S10');
  await go(page, 'workshopGate', 'Gerbang menuju Bengkel dan Energi');
  await tap(page, 'enter-region');
  await expect(el(page, 'world')).toHaveAttribute('data-region', 'workshop');
  await go(page, 'sideTrainingCart', 'Roda untuk Gerobak Latihan');
  await tap(page, 'side-accept');
  await tap(page, 'side-observe');
  await expect(el(page, 'side-cart-table')).toContainText('22 N');
  await answer(page, 'axle');
  await expect(el(page, 'side-feedback')).toContainText('kedua ukuran');
  await answer(page, 'fit');
  await tap(page, 'side-observe');
  await expect(el(page, 'side-cart-table')).toContainText('8 N');
  await answer(page, 'lower');
  await done(page, 'S10');
  await page.screenshot({ path: info.outputPath('03-uji-roda.jpg'), type: 'jpeg' });

  await selectMission(page, 'S11');
  await go(page, 'materialBench', 'Pisahkan Sampel dengan Magnet');
  await tap(page, 'side-accept');
  for (let i = 0; i < 4; i++) await tap(page, 'side-observe');
  await expect(el(page, 'side-magnet-table').getByRole('row', { name: /tembaga/i })).toContainText('Tetap di meja');
  for (const result of ['attracted', 'stays', 'stays', 'stays']) await answer(page, result);
  await expect(el(page, 'side-magnet-table').getByRole('row', { name: /baja/i })).toContainText('Baki tertarik');
  await answer(page, 'sample');
  await done(page, 'S11');

  await selectMission(page, 'S12');
  await go(page, 'liftBench', 'Dua Lintasan ke Platform');
  await tap(page, 'side-accept');
  await tap(page, 'side-observe');
  await expect(el(page, 'side-ramp-table')).toContainText('60 N');
  await expect(page.locator('body')).toHaveAttribute('data-save-state', 'committed');
  await page.reload();
  await tap(page, 'start');
  await tap(page, 'journal');
  await expect(el(page, 'panel-content')).toContainText('1 dari 4 bukti');
  await tap(page, 'side-go');
  await expect(el(page, 'side-observe')).toBeVisible({ timeout: 60_000 });
  await tap(page, 'side-observe');
  await expect(el(page, 'side-ramp-table')).toContainText('30 N');
  await answer(page, 'short');
  await expect(el(page, 'side-feedback')).toContainText('gaya dan panjang lintasan');
  await answer(page, 'long');
  await answer(page, 'lower');
  await done(page, 'S12');
  await page.screenshot({ path: info.outputPath('04-bidang-miring.jpg'), type: 'jpeg' });

  const after = await saved(page);
  expect(after.missions['W03-LOG01']).toEqual(before.missions['W03-LOG01']);
  expect(after.missions.M10).toEqual(before.missions.M10);
  expect(after.missions['M17-E2']).toEqual(before.missions['M17-E2']);
  expect(after.economy.ledger.map((row: { missionId: string }) => row.missionId)).toEqual(['S10', 'S11', 'S12']);
  expect(after.economy.balance).toBe(90);
  expect(errors).toEqual([]);
});
