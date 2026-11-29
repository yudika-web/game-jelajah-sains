import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

test.use({ hasTouch: true, viewport: { width: 1280, height: 900 }, deviceScaleFactor: .8 });
const el = (page: Page, id: string) => page.locator('#' + id);
const tap = (page: Page, id: string) => el(page, id).tap();
const station = 'Stasiun Uji Mercusuar';

async function go(page: Page, place: string, title: string) {
  if (await el(page, 'panel').isVisible()) await tap(page, 'close-panel');
  await tap(page, 'map');
  await page.locator(`[data-destination="${place}"]`).tap();
  await expect(el(page, 'panel-title')).toHaveText(title, { timeout: 80_000 });
}

async function exportGame(page: Page) {
  await tap(page, 'close-panel');
  await tap(page, 'settings');
  const download = page.waitForEvent('download');
  await tap(page, 'export');
  return JSON.parse(readFileSync((await (await download).path())!, 'utf8'));
}

test('M11 restores the W05 beacon with muted evidence and resumes a mirror checkpoint', async ({ page }, info) => {
  test.setTimeout(280_000);
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => {
    const create = AudioContext.prototype.createOscillator;
    AudioContext.prototype.createOscillator = function () {
      const oscillator = create.call(this);
      const start = oscillator.start.bind(oscillator);
      oscillator.start = (when) => {
        document.documentElement.dataset.testToneHz = String(oscillator.frequency.value);
        start(when);
      };
      return oscillator;
    };
  });
  await page.goto('/');
  await el(page, 'input-mode').selectOption('ifp');
  await tap(page, 'start');
  await tap(page, 'settings');
  await el(page, 'reduced-motion').check();
  await el(page, 'low-quality').check();
  await tap(page, 'close-panel');
  await el(page, 'active-mission').selectOption('M11');
  await go(page, 'riverGate', 'Gerbang menuju Sungai dan Danau');
  await tap(page, 'enter-region');
  await expect(el(page, 'world')).toHaveAttribute('data-region', 'river');
  await go(page, 'riverCoastDock', 'Dermaga menuju Pesisir dan Laut');
  await tap(page, 'enter-region');
  await expect(el(page, 'world')).toHaveAttribute('data-region', 'coast');
  await expect(el(page, 'active-mission')).toHaveValue('M11');
  await expect(el(page, 'world')).toHaveAttribute('data-lighthouse-lit', 'false');

  await go(page, 'coastLestari', 'Kak Lestari · Mercusuar dan Pesan Hilang');
  await tap(page, 'm11-accept');
  await tap(page, 'm11-go-book');
  await expect(el(page, 'panel-title')).toHaveText('Buku Getaran, Bunyi, dan Cahaya', { timeout: 30_000 });
  await tap(page, 'm11-read');
  await tap(page, 'm11-go-station');
  await expect(el(page, 'panel-title')).toHaveText(station, { timeout: 30_000 });
  await expect(el(page, 'm11-restore')).toBeDisabled();
  expect((await page.getByRole('img', { name: /Bandul di batas/ }).boundingBox())?.height).toBeGreaterThan(100);

  for (let i = 0; i < 8; i++) await tap(page, 'm11-tick');
  await expect(el(page, 'm11-time')).toHaveText('6 s · 4 dari 4 ayunan lengkap');
  await el(page, 'm11-seconds').fill('6');
  await tap(page, 'm11-save-period');
  await expect(el(page, 'm11-feedback')).toContainText('Bagi waktu total');
  await el(page, 'm11-seconds').fill('1,5');
  await tap(page, 'm11-save-period');
  await expect(el(page, 'm11-feedback')).toContainText('Periode bandul tercatat');
  await page.screenshot({ path: info.outputPath('01-bandul.jpg'), type: 'jpeg' });

  await tap(page, 'm11-tab-sound');
  await expect(el(page, 'm11-audio')).not.toBeChecked();
  await expect(el(page, 'm11-listen-A')).toBeDisabled();
  await expect(page.getByRole('img', { name: 'Sumber A, 2 getaran dalam 10 milidetik.' })).toBeVisible();
  await expect(page.getByRole('img', { name: 'Sumber B, 4 getaran dalam 10 milidetik.' })).toBeVisible();
  expect((await page.getByRole('img', { name: /^Sumber B/ }).boundingBox())?.height).toBeGreaterThan(75);
  await expect(page.locator('.lighthouse-sounds')).toContainText('200 Hz');
  await expect(page.locator('.lighthouse-sounds')).toContainText('400 Hz');
  await tap(page, 'm11-sound-A');
  await tap(page, 'm11-sound-B');
  await expect(el(page, 'm11-listen-B')).toBeDisabled();
  await expect(page.locator('html')).not.toHaveAttribute('data-test-tone-hz');
  await page.screenshot({ path: info.outputPath('02-bunyi.jpg'), type: 'jpeg' });
  await el(page, 'm11-audio').check();
  await tap(page, 'm11-listen-B');
  await expect(page.locator('html')).toHaveAttribute('data-test-tone-hz', '400');
  await el(page, 'm11-audio').uncheck();

  await tap(page, 'm11-tab-mirror');
  await expect(el(page, 'm11-beam-status')).toHaveText('Berkas belum mengenai penerima.');
  await tap(page, 'm11-record-beam');
  await expect(el(page, 'm11-feedback')).toContainText('Putar cermin satu langkah');
  await expect(el(page, 'm11-restore')).toBeDisabled();
  await expect(el(page, 'world')).toHaveAttribute('data-lighthouse-lit', 'false');
  for (let i = 0; i < 3; i++) await tap(page, 'm11-turn-less');
  await expect(page.locator('.lighthouse-instrument')).toContainText('Cermin 40°');
  await expect(page.locator('body')).toHaveAttribute('data-save-state', 'committed');

  await page.reload();
  await tap(page, 'start');
  await go(page, 'lighthouseStation', station);
  await expect(el(page, 'm11-tab-mirror')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.lighthouse-instrument')).toContainText('Cermin 40°');
  await expect(el(page, 'm11-beam-status')).toHaveText('Berkas belum mengenai penerima.');
  await tap(page, 'm11-turn-less');
  await tap(page, 'm11-turn-less');
  await expect(el(page, 'm11-beam-status')).toHaveText('Berkas mengenai penerima.');
  await expect(el(page, 'm11-restore')).toBeDisabled();
  await tap(page, 'm11-record-beam');
  await tap(page, 'm11-restore');
  await expect(el(page, 'world')).toHaveAttribute('data-lighthouse-lit', 'true');
  await expect(el(page, 'm11-restored')).toHaveText('✓ Penanda mercusuar menyala.');
  await expect(el(page, 'coin-balance')).toHaveText('0');
  await page.screenshot({ path: info.outputPath('03-pantulan.jpg'), type: 'jpeg' });

  await tap(page, 'm11-journal');
  const form = el(page, 'm11-conclusion');
  await form.locator('[name=period]').selectOption('1.5');
  await form.locator('[name=sound]').selectOption('A');
  await form.locator('[name=light]').selectOption('reflection');
  await tap(page, 'm11-finish');
  await expect(el(page, 'm11-feedback')).toContainText('rentang waktu yang sama');
  await form.locator('[name=sound]').selectOption('B');
  await tap(page, 'm11-finish');
  await expect(page.locator('.success-banner')).toContainText('M11 selesai');
  await expect(el(page, 'coin-balance')).toHaveText('100');
  await page.screenshot({ path: info.outputPath('04-jurnal.jpg'), type: 'jpeg' });

  const save = await exportGame(page);
  expect(save.version).toBe(34);
  expect(save.missions.M11).toMatchObject({ periodSeconds: 1.5, sounds: { A: true, B: true },
    recordedAngle: -30, restored: true, completed: true, reward: 100 });
  expect(save.economy.ledger.map((row: { missionId: string }) => row.missionId)).toEqual(['M11']);

  await page.reload();
  await tap(page, 'start');
  await expect(el(page, 'world')).toHaveAttribute('data-lighthouse-lit', 'true');
  await expect(el(page, 'coin-balance')).toHaveText('100');
  await tap(page, 'journal');
  await expect(page.locator('.success-banner')).toContainText('M11 selesai');
  expect(errors).toEqual([]);
});
