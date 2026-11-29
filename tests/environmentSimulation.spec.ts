import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

test.use({ hasTouch: true, viewport: { width: 1280, height: 900 }, deviceScaleFactor: .8 });
const el = (page: Page, id: string) => page.locator('#' + id);
const tap = (page: Page, id: string) => el(page, id).tap();
const amount = (page: Page, name: string) => page.locator(`[data-environment-reading="${name}"]`);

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
}

async function classPreview(page: Page, id: string) {
  if (await el(page, 'panel').isVisible()) await tap(page, 'close-panel');
  await tap(page, 'settings');
  await tap(page, 'class-scenarios');
  await tap(page, 'environment-' + id);
}

async function backup(page: Page) {
  if (await el(page, 'panel').isVisible()) await tap(page, 'close-panel');
  await tap(page, 'settings');
  const download = page.waitForEvent('download');
  await tap(page, 'export');
  const data = JSON.parse(readFileSync((await (await download).path())!, 'utf8'));
  await tap(page, 'close-panel');
  return data;
}

test('environment previews and 3D indicators persist across travel, tab closure and one reset', async ({ page, context }, info) => {
  test.setTimeout(280_000);
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await el(page, 'input-mode').selectOption('ifp');
  await tap(page, 'start');
  await tap(page, 'settings');
  await el(page, 'reduced-motion').check();
  await el(page, 'low-quality').check();
  await tap(page, 'close-panel');
  const before = await backup(page);

  await classPreview(page, 'gardenWater');
  await tap(page, 'environment-start');
  await expect(amount(page, 'current')).toHaveText('250 mL');
  await expect(amount(page, 'baseline')).toHaveText('100 mL');
  await expect(amount(page, 'intervention')).toHaveText('400 mL');
  await expect(page.getByRole('table', { name: 'Riwayat skenario' }).locator('tbody tr')).toHaveCount(1);
  await page.screenshot({ path: info.outputPath('01-air-kebun.jpg'), type: 'jpeg' });
  await tap(page, 'environment-keep');
  await expect(amount(page, 'current')).toHaveText('100 mL');

  await travel(page, 'gardenGate', 'Gerbang menuju Kebun Kehidupan', 'garden');
  await expect(el(page, 'world')).toHaveAttribute('data-environment-stored', '100');
  await expect(el(page, 'world')).toHaveAttribute('data-environment-fill', '0.1');
  await go(page, 'gardenWaterModel', 'Kebun kekurangan air');
  await tap(page, 'environment-intervene');
  await expect(amount(page, 'current')).toHaveText('250 mL');
  await expect(el(page, 'world')).toHaveAttribute('data-environment-fill', '0.25');
  await tap(page, 'close-panel');
  await page.screenshot({ path: info.outputPath('04-stasiun-kebun.jpg'), type: 'jpeg' });
  await travel(page, 'townGate', 'Gerbang menuju Kota Sains', 'town');
  await travel(page, 'riverGate', 'Gerbang menuju Sungai dan Danau', 'river');
  await el(page, 'active-mission').selectOption('S15');
  await go(page, 'runoffModel', 'Genangan di saluran');
  await tap(page, 'environment-start');
  await expect(amount(page, 'current')).toHaveText('20 mm');
  await expect(amount(page, 'baseline')).toHaveText('24 mm');
  await expect(amount(page, 'intervention')).toHaveText('16 mm');
  await tap(page, 'environment-intervene');
  await expect(amount(page, 'current')).toHaveText('16 mm');
  await expect(el(page, 'world')).toHaveAttribute('data-environment-stored', '16000');
  await page.screenshot({ path: info.outputPath('02-genangan.jpg'), type: 'jpeg' });

  const address = page.url();
  await page.close();
  page = await context.newPage();
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(address);
  await tap(page, 'start');
  await expect(el(page, 'world')).toHaveAttribute('data-region', 'river');
  await expect(el(page, 'world')).toHaveAttribute('data-environment-stored', '16000');
  await go(page, 'runoffModel', 'Genangan di saluran');
  await expect(page.getByRole('table', { name: 'Riwayat skenario' }).locator('tbody tr')).toHaveCount(2);
  await tap(page, 'environment-reset');
  await tap(page, 'environment-reset-cancel');
  await expect(amount(page, 'current')).toHaveText('16 mm');
  await tap(page, 'environment-reset');
  await tap(page, 'environment-reset-confirm');
  await expect(amount(page, 'current')).toHaveText('20 mm');
  await expect(el(page, 'world')).toHaveAttribute('data-environment-stored', '20000');

  await travel(page, 'riverTownGate', 'Gerbang menuju Kota Sains', 'town');
  await travel(page, 'workshopGate', 'Gerbang menuju Bengkel dan Energi', 'workshop');
  await go(page, 'energySupplyModel', 'Pasokan energi pos berkurang');
  await tap(page, 'environment-start');
  await expect(amount(page, 'baseline')).toHaveText('0 Wh');
  await expect(amount(page, 'intervention')).toHaveText('2 Wh');
  await tap(page, 'environment-keep');
  await expect(amount(page, 'current')).toHaveText('0 Wh');
  await expect(el(page, 'world')).toHaveAttribute('data-environment-fill', '0');
  await page.screenshot({ path: info.outputPath('03-energi.jpg'), type: 'jpeg' });

  const after = await backup(page);
  expect(after.version).toBe(34);
  expect(after.environment.runs.gardenWater).toMatchObject({ origin: 'class', initial: 250, history: [
    { action: 'baseline', minutes: 60, stored: 100 }, { action: 'intervene', minutes: 120, stored: 250 },
  ] });
  expect(after.environment.runs.runoff).toMatchObject({ origin: 'mission', initial: 20000, history: [] });
  expect(after.environment.runs.energySupply.history).toMatchObject([{ action: 'baseline', minutes: 60, stored: 0 }]);
  for (const mission of ['M14', 'S15', 'M17-E3']) expect(after.missions[mission]).toEqual(before.missions[mission]);
  expect(after.economy.ledger).toEqual(before.economy.ledger);
  expect(errors).toEqual([]);
});
