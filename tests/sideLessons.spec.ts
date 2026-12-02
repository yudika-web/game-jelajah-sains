import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { importBackup, initialGame, makeBackup } from '../src/game/gameState';
import { completeTrip } from './expedition.helpers';
import { moonTargets } from '../src/game/astronomyModel';
import { diveGo, wearAndEnter } from './diving.helpers';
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
  expect(backup.version).toBe(39);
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
  expect(backup.version).toBe(39);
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

async function loadLessonSave(page: Page, file: string, world: { region: string; activeMission: string }) {
  const backup = JSON.parse(readFileSync(new URL(`./fixtures/${file}`, import.meta.url), 'utf8'));
  backup.world = world;
  if (await el(page, 'panel').isVisible()) await tap(page, 'close-panel');
  await tap(page, 'settings');
  await el(page, 'import-file').setInputFiles({
    name: file, mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(backup)),
  });
  await expect(el(page, 'settings-feedback')).toContainText('Cadangan valid');
  await tap(page, 'close-panel');
  return importBackup(backup, initialGame()).game;
}

test('S17–S18 require explicit instrument records after real free diving and M16-E1 completion', async ({ page }, info) => {
  test.setTimeout(260_000);
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await start(page);
  const prior = await loadLessonSave(page, 'all-through-m16-e1-v11.json', { region: 'coast', activeMission: 'S17' });
  expect(prior.M16E1.completed).toBe(true);
  await wearAndEnter(page);
  await tap(page, 'map');
  await page.locator('#panel [data-dive="go:diveLight"]').tap();
  await expect(el(page, 'panel-title')).toHaveText('Cahaya dari permukaan', { timeout: 45_000 });
  await tap(page, 'close-panel');
  await tap(page, 'map');
  await page.locator('#panel [data-dive="go:entry"]').tap();
  await expect(el(page, 'world')).toHaveAttribute('data-dive-phase', 'surface', { timeout: 45_000 });
  await page.locator('[data-dive=exit]').tap();
  await expect(el(page, 'world')).toHaveAttribute('data-dive-phase', 'ready');
  await diveGo(page, 'diveLocker', 'Perlengkapan selam gratis');
  await page.locator('[data-dive=remove]').tap();
  await expect(el(page, 'world')).toHaveAttribute('data-dive-equipped', 'false');
  await tap(page, 'journal');
  await expect(body(page)).toContainText('0 dari 6 bukti');
  await selectMission(page, 'S18');
  await tap(page, 'journal');
  await expect(body(page)).toContainText('0 dari 4 bukti');

  await selectMission(page, 'S17');
  await go(page, 'rovControl', 'Tekanan pada Dua Kedalaman');
  await tap(page, 'side-accept');
  await answer(page, 'pressure');
  await tap(page, 'side-observe');
  await expect(el(page, 'side-pressure-table')).toContainText('0 kPa');
  await tap(page, 'side-observe');
  await tap(page, 'side-observe');
  await expect(el(page, 'side-pressure-table').getByRole('row', { name: /2 m/ })).toContainText('20,5 kPa');
  await expect(el(page, 'side-pressure-table').getByRole('row', { name: /4 m/ })).toContainText('41 kPa');
  await answer(page, 'absolute');
  await expect(el(page, 'side-feedback')).toContainText('acuan nol');
  await answer(page, 'additional');
  await answer(page, 'double');
  await done(page, 'S17');
  await expect(el(page, 'world')).toHaveAttribute('data-rov-active', 'false');
  await page.screenshot({ path: info.outputPath('01-tekanan-relatif.jpg'), type: 'jpeg' });

  await selectMission(page, 'S18');
  await go(page, 'underwaterWindow', 'Cahaya Menembus Air');
  await tap(page, 'side-accept');
  await answer(page, 'depth-light');
  await tap(page, 'side-observe');
  await tap(page, 'side-observe');
  await expect(el(page, 'side-light-table').getByRole('row', { name: /Air jernih/ })).toContainText('4.000 lux');
  await expect(el(page, 'side-light-table').getByRole('row', { name: /Air berpartikel/ })).toContainText('1.500 lux');
  await expect(el(page, 'side-light-table').getByText('2 m', { exact: true })).toHaveCount(2);
  await answer(page, 'reduce');
  await done(page, 'S18');
  await page.screenshot({ path: info.outputPath('02-cahaya-tetap.jpg'), type: 'jpeg' });
  const after = await saved(page);
  expect(after.version).toBe(39);
  expect(after.missions['M16-E1']).toEqual(prior.M16E1);
  expect(after.missions.S16).toEqual(prior.S16);
  expect(after.economy.ledger.filter((row: { missionId: string }) => ['S17', 'S18'].includes(row.missionId))
    .map((row: { missionId: string }) => row.missionId)).toEqual(['S17', 'S18']);
  expect(errors).toEqual([]);
});

test('S19–S21 restore independently of M13 and require the marked route and explicit arrival', async ({ page }, info) => {
  test.setTimeout(250_000);
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await start(page);
  const prior = await loadLessonSave(page, 'all-through-m13-v15.json', { region: 'geopark', activeMission: 'S21' });
  expect(prior.M13.completed).toBe(true);
  await tap(page, 'journal');
  await expect(body(page)).toContainText('0 dari 5 bukti');

  await go(page, 'sideRockRack', 'Batuan di Rak Geopark');
  await tap(page, 'side-accept');
  for (const [sample, texture] of [['A', 'grains'], ['B', 'bands'], ['C', 'crystals']]) {
    await expect(body(page).getByText(`Sampel ${sample} · pembesaran model`)).toBeVisible();
    await tap(page, 'side-observe');
    await answer(page, texture);
  }
  await done(page, 'S19');
  await expect(body(page)).toContainText('Butir membundar');

  await go(page, 'sideRailBench', 'Celah Rel Saat Suhu Berubah');
  await tap(page, 'side-accept');
  await tap(page, 'side-observe');
  await tap(page, 'side-observe');
  await expect(el(page, 'side-rail-table').getByRole('row', { name: /20 °C/ })).toContainText('8 mm');
  await expect(el(page, 'side-rail-table').getByRole('row', { name: /70 °C/ })).toContainText('2 mm');
  await answer(page, 'room');
  await done(page, 'S20');
  await page.screenshot({ path: info.outputPath('03-pemuaian-rel.jpg'), type: 'jpeg' });

  await selectMission(page, 'S21');
  await go(page, 'geoMap', 'Rute Aman ke Titik Kumpul');
  await tap(page, 'side-accept');
  await expect(el(page, 'world')).toHaveAttribute('data-geo-side-exercise', 'true');
  await go(page, 'geoMuster', 'Rute Aman ke Titik Kumpul');
  await expect(el(page, 'side-observe')).toHaveCount(0);
  await expect(body(page)).toContainText('Langkah berikutnya berada di lokasi lain');
  await tap(page, 'side-go');
  await expect(el(page, 'side-observe')).toBeVisible({ timeout: 45_000 });
  await tap(page, 'side-observe');
  await answer(page, 'C');
  await expect(el(page, 'side-feedback')).toContainText('status ketiga jalur');
  await answer(page, 'B');
  await answer(page, 'clear');
  await expect(page.locator('body')).toHaveAttribute('data-save-state', 'committed');
  await page.reload();
  await tap(page, 'start');
  await expect(el(page, 'world')).toHaveAttribute('data-geo-side-exercise', 'true');
  await tap(page, 'journal');
  await expect(body(page)).toContainText('3 dari 5 bukti');
  await tap(page, 'side-go');
  await expect(el(page, 'side-observe')).toHaveText('Catat penanda B', { timeout: 45_000 });
  await tap(page, 'side-observe');
  await tap(page, 'side-go');
  await expect(el(page, 'side-observe')).toHaveText('Catat tiba di titik kumpul', { timeout: 45_000 });
  await tap(page, 'side-observe');
  await done(page, 'S21');
  await expect(el(page, 'world')).toHaveAttribute('data-geo-side-exercise', 'false');
  await page.screenshot({ path: info.outputPath('04-titik-kumpul.jpg'), type: 'jpeg' });
  const after = await saved(page);
  expect(after.missions.M13).toEqual(prior.M13);
  expect(after.economy.ledger.filter((row: { missionId: string }) => ['S19', 'S20', 'S21'].includes(row.missionId))
    .map((row: { missionId: string }) => row.missionId)).toEqual(['S19', 'S20', 'S21']);
  expect(errors).toEqual([]);
});

test('S22–S24 run from the station interior with independent controls, readings and saves', async ({ page }, info) => {
  test.setTimeout(300_000);
  page.setDefaultTimeout(20_000);
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await start(page);
  const prior = await loadLessonSave(page, 'all-through-m07-v16.json', { region: 'town', activeMission: 'S22' });
  expect(prior.M07.completed).toBe(true);
  expect(prior.M17E3.completed).toBe(true);

  await go(page, 'observatory', 'Observatorium Kota · pengantar simulasi');
  await tap(page, 'enter-region');
  await page.locator('[data-expedition="walk:shuttleDoor"]').tap();
  await expect(el(page, 'panel-title')).toHaveText('Kendaraan ekspedisi', { timeout: 45_000 });
  await page.locator('[data-expedition=board]').tap();
  await completeTrip(page, false);
  await expect(el(page, 'world')).toHaveAttribute('data-expedition-phase', 'interior');
  await expect(el(page, 'active-mission')).toHaveValue('S22');
  await tap(page, 'journal');
  await expect(body(page)).toContainText('0 dari 3 bukti');

  await go(page, 'spaceRotation', 'Siang dan Malam pada Penanda');
  await tap(page, 'side-accept');
  await expect(el(page, 'world')).toHaveAttribute('data-space-focus', 'rotation');
  await tap(page, 'side-instrument-submit');
  await expect(el(page, 'side-feedback')).toContainText('menghadap lampu');
  await el(page, 'side-site').selectOption('B');
  await el(page, 'side-lamp').selectOption('180');
  await expect(el(page, 'side-instrument-live')).toContainText('Pos B · lampu kanan · Siang');
  await page.screenshot({ path: info.outputPath('01-rotasi-pos-b.jpg'), type: 'jpeg' });
  await tap(page, 'side-instrument-submit');
  await expect(el(page, 'side-site')).toBeDisabled();
  await expect(el(page, 'side-lamp')).toHaveValue('180');
  await el(page, 'side-spin').selectOption('270');
  await expect(el(page, 'world')).toHaveAttribute('data-space-angle', '270000');
  await expect(el(page, 'side-instrument-live')).toContainText('Malam');
  await tap(page, 'side-instrument-submit');
  await answer(page, 'rotate');
  await done(page, 'S22');
  await expect(el(page, 'side-space-rotation')).toContainText('270°');
  await expect(el(page, 'world')).toHaveAttribute('data-space-focus', '');

  await selectMission(page, 'S23');
  await go(page, 'spaceMoon', 'Fase Bulan dari Bumi');
  await tap(page, 'side-accept');
  await el(page, 'side-phase').selectOption('new');
  await tap(page, 'side-instrument-submit');
  await expect(el(page, 'side-feedback')).toContainText('pandangan dari Bumi');
  for (const [index, name, percent] of [[0, 'new', 0], [1, 'first', 50], [2, 'full', 100], [3, 'last', 50]] as const) {
    await el(page, 'side-orbit').selectOption(String(index));
    await expect(el(page, 'world')).toHaveAttribute('data-space-angle', String(moonTargets[index]));
    await el(page, 'side-view').selectOption('earth');
    await expect(el(page, 'world')).toHaveAttribute('data-space-earth-view', 'true');
    await expect(el(page, 'side-instrument-live')).toContainText(`${percent}% terang`);
    if (index === 2) {
      await expect(el(page, 'world')).toHaveAttribute('data-space-camera-ready', 'true');
      await page.screenshot({ path: info.outputPath('02-purnama-dari-bumi.jpg'), type: 'jpeg' });
    }
    await el(page, 'side-phase').selectOption(name);
    await tap(page, 'side-instrument-submit');
  }
  await done(page, 'S23');
  await expect(el(page, 'side-space-phases')).toContainText('Perbani akhir');

  await go(page, 'spacePower', 'Daya untuk Stasiun Antariksa');
  await expect(el(page, 'active-mission')).toHaveValue('S24');
  await tap(page, 'side-accept');
  await tap(page, 'side-panel-link');
  await tap(page, 'side-instrument-submit');
  await expect(el(page, 'side-feedback')).toContainText('arah aliran');
  await tap(page, 'side-battery-link');
  await expect(el(page, 'side-instrument-live')).toContainText('Panel 6 Wh');
  await expect(el(page, 'side-instrument-live')).toContainText('Baterai 2 Wh → 4 Wh');
  await tap(page, 'side-instrument-submit');
  await expect(page.locator('body')).toHaveAttribute('data-save-state', 'committed');
  await page.reload();
  await tap(page, 'start');
  await tap(page, 'journal');
  await expect(body(page)).toContainText('1 dari 3 bukti');
  await tap(page, 'side-go');
  await expect(el(page, 'side-instrument-submit')).toBeVisible({ timeout: 45_000 });
  await expect(el(page, 'side-instrument-live')).toContainText('Belum terpenuhi 4 Wh');
  await tap(page, 'side-battery-link');
  await expect(el(page, 'side-instrument-live')).toContainText('Baterai 4 Wh → 0 Wh');
  await tap(page, 'side-instrument-submit');
  await tap(page, 'side-panel-link');
  await tap(page, 'side-battery-link');
  await tap(page, 'side-instrument-submit');
  await done(page, 'S24');
  await expect(el(page, 'side-space-power')).toContainText('0 Wh → 2 Wh');
  await page.screenshot({ path: info.outputPath('03-neraca-daya-stasiun.jpg'), type: 'jpeg' });

  const after = await saved(page);
  expect(after.version).toBe(39);
  // Compare wire values: JSON serializes geometric -0 coordinates as 0.
  expect(after.missions.M07).toEqual(JSON.parse(JSON.stringify(prior.M07)));
  expect(after.missions['M17-E3']).toEqual(prior.M17E3);
  expect(after.missions.S22.answers).toEqual(['B/180/90', 'B/180/270', 'rotate']);
  expect(after.missions.S23.answers).toEqual(['0/earth/new', '1/earth/first', '2/earth/full', '3/earth/last']);
  expect(after.missions.S24.answers).toEqual(['1/1', '0/1', '1/1']);
  expect(after.economy.ledger.filter((row: { missionId: string }) => ['S22', 'S23', 'S24'].includes(row.missionId))
    .map((row: { missionId: string }) => row.missionId)).toEqual(['S22', 'S23', 'S24']);
  expect(errors).toEqual([]);
});
