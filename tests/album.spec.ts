import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { albumIds, albumSpecimens, type AlbumId } from '../src/data/albumContent';
import { BACKUP_VERSION } from '../src/game/gameState';

test.use({ hasTouch: true, viewport: { width: 1280, height: 900 }, deviceScaleFactor: .8 });

const element = (page: Page, id: string) => page.locator('#' + id);
const tap = (page: Page, id: string) => element(page, id).tap();
const mentorTitle = 'Pak Damar · Album Kehidupan Rimba';
const guideTitle = 'Pondok Riset · Kunci klasifikasi';

async function go(page: Page, place: string, title: string) {
  if (await element(page, 'panel').isVisible()) await tap(page, 'close-panel');
  if (await element(page, 'run-toggle').getAttribute('aria-pressed') !== 'true') await tap(page, 'run-toggle');
  await tap(page, 'map');
  await page.locator(`[data-destination="${place}"]`).tap();
  await expect(element(page, 'panel-title')).toHaveText(title, { timeout: 110_000 });
}

async function start(page: Page) {
  await element(page, 'input-mode').selectOption('ifp');
  await element(page, 'start').tap();
  await expect(element(page, 'world')).toHaveAttribute('data-ready', 'true');
}

async function reducedMotion(page: Page) {
  await tap(page, 'settings');
  await element(page, 'reduced-motion').check();
  await element(page, 'low-quality').check();
  await tap(page, 'close-panel');
}

async function waitForSave(page: Page) {
  await expect(page.locator('body:not([data-save-state=pending]):not([data-save-state=failed])')).toHaveCount(1);
}

async function record(page: Page, id: AlbumId, tryWrong = false) {
  const specimen = albumSpecimens[id];
  await go(page, id, `${specimen.label} · ${specimen.location}`);
  await expect(element(page, 'album-record-form')).toHaveCount(0);
  await tap(page, 'album-use');
  await expect(element(page, 'album-record-form')).toHaveCount(0);
  await tap(page, 'album-observe');
  const form = element(page, 'album-record-form');
  const illustration = page.getByRole('img', { name: 'Model ' + specimen.label.toLowerCase() + ' dari jarak dekat' });
  await expect(illustration).toBeVisible();
  expect((await illustration.boundingBox())?.height).toBeGreaterThan(120);
  if (tryWrong) {
    await form.locator('select').selectOption('legs');
    await form.getByRole('button', { name: 'Catat' }).tap();
    await expect(element(page, 'album-feedback')).toHaveText(specimen.hint);
    await expect(element(page, 'album-recorded')).toHaveCount(0);
  }
  await form.locator('select').selectOption(specimen.reason);
  await form.getByRole('button', { name: 'Catat' }).tap();
  await expect(element(page, 'album-recorded')).toBeVisible();
  await waitForSave(page);
}

test('M05 completes six field observations, corrects mistakes and awards once on IFP', async ({ page }, info) => {
  test.setTimeout(540_000);
  await page.goto('/');
  await start(page);
  await reducedMotion(page);
  await element(page, 'active-mission').selectOption('M05');
  await go(page, 'rimbaGate', 'Gerbang menuju Rimba dan Gambut');
  await tap(page, 'enter-region');
  await expect(element(page, 'world')).toHaveAttribute('data-region', 'rimba');
  await expect(element(page, 'active-mission')).toHaveValue('M05');
  await go(page, 'damar', mentorTitle);
  await tap(page, 'album-accept');
  await tap(page, 'album-borrow');
  await record(page, 'albumMoss', true);
  await page.screenshot({ path: info.outputPath('01-pengamatan-lumut.jpg'), type: 'jpeg' });

  await page.reload();
  await start(page);
  await expect(element(page, 'garden-status')).toContainText('1/6');
  for (const id of ['albumSpider', 'albumFern', 'albumFlower', 'albumFrog', 'albumDragonfly'] as const) await record(page,id);
  await go(page, 'forestResearch', guideTitle);
  await expect(element(page, 'album-groups')).toHaveCount(0);
  await tap(page, 'album-read');
  const form = element(page, 'album-groups');
  for (const id of albumIds) {
    await form.locator(`[name="${id}-group"]`).selectOption(albumSpecimens[id].group);
    await form.locator(`[name="${id}-reason"]`).selectOption(albumSpecimens[id].reason);
  }
  await form.locator('[name="albumSpider-group"]').selectOption('insect');
  await form.getByRole('button', { name: 'Periksa klasifikasi' }).tap();
  await expect(element(page, 'album-feedback')).toContainText('laba-laba');
  await form.locator('[name="albumSpider-group"]').selectOption('arachnid');
  await form.getByRole('button', { name: 'Periksa klasifikasi' }).tap();
  await expect(element(page, 'album-classified')).toBeVisible();
  await page.screenshot({ path: info.outputPath('02-klasifikasi.jpg'), type: 'jpeg' });
  await go(page, 'damar', mentorTitle);
  const conclusion = element(page, 'album-conclude');
  await conclusion.locator('select').selectOption('site');
  await conclusion.getByRole('button', { name: 'Serahkan album' }).tap();
  await expect(element(page, 'album-feedback')).toContainText('jumlah kaki');
  await conclusion.locator('select').selectOption('leg-count');
  await conclusion.getByRole('button', { name: 'Serahkan album' }).tap();
  await waitForSave(page);
  await expect(page.locator('.success-banner')).toContainText('M05 selesai');
  await expect(element(page, 'coin-balance')).toHaveText('100');
  await page.screenshot({ path: info.outputPath('03-album-diterima.jpg'), type: 'jpeg' });
  await page.reload();
  await start(page);
  await expect(element(page, 'garden-status')).toContainText('Album diserahkan');
  await expect(element(page, 'coin-balance')).toHaveText('100');
  await tap(page, 'journal');
  await expect(element(page, 'panel-content')).toContainText('capung memiliki enam kaki dan laba-laba delapan');
});

test('imports actual v23 exports with partial or completed M05 and preserves the coin receipt', async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto('/');
  await start(page);
  await tap(page, 'settings');
  for (const [fixture, coins] of [['partial', '0'], ['complete', '100']] as const) {
    await element(page, 'import-file').setInputFiles(new URL(`./fixtures/m05-v23-${fixture}.json`, import.meta.url).pathname);
    const confirmation = element(page, 'confirm-profile-restore');
    await expect(element(page, 'settings-feedback')).toContainText(/Cadangan valid|profil lokal berbeda/);
    if (await confirmation.count()) await confirmation.tap();
    await expect(element(page, 'settings-feedback')).toContainText('Cadangan valid');
    await expect(element(page, 'coin-balance')).toHaveText(coins);
  }
  const event = page.waitForEvent('download');
  await tap(page, 'export');
  const file = await event;
  expect(file.suggestedFilename()).toContain('v' + BACKUP_VERSION);
  const exported = JSON.parse(readFileSync((await file.path())!, 'utf8'));
  expect(exported.missions.M05).toMatchObject({
    completed: true, reward: 100, observations: { albumFern: 'legacy', albumMoss: 'legacy', albumDragonfly: 'legacy' },
  });
  expect(exported.economy.ledger.map((receipt: { missionId: string }) => receipt.missionId)).toEqual(['M05']);
  await tap(page, 'close-panel');
  await element(page, 'active-mission').selectOption('M05');
  await tap(page, 'journal');
  await expect(element(page, 'panel-content')).toContainText('Daun muda menggulung pada bagian ujung.');
  await expect(element(page, 'panel-content')).toContainText('Dua pasang sayap tipis terbentang saat hinggap.');
});

test('opens a completed v23 album already stored at the same browser address', async ({ page }) => {
  await page.goto('/');
  await start(page);
  const old = JSON.parse(readFileSync(new URL('./fixtures/m05-v23-complete.json', import.meta.url), 'utf8'));
  await page.evaluate(async (old) => {
    await new Promise<void>((resolve, reject) => {
      const request = indexedDB.open('jelajah-sains', 2);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const database = request.result;
        const tx = database.transaction('saves', 'readwrite');
        const store = tx.objectStore('saves');
        store.put(old.missions.M05, 'M05');
        store.put(old.economy, 'economy');
        store.put({ version: 1, revision: 2, profileId: old.economy.profileId }, 'save-meta');
        store.put({ region: 'town', activeMission: 'M05' }, 'world');
        tx.oncomplete = () => { database.close(); resolve(); };
        tx.onerror = () => reject(tx.error);
      };
    });
  }, old);
  await page.reload();
  await start(page);
  await expect(element(page, 'garden-status')).toContainText('Album diserahkan');
  await expect(element(page, 'coin-balance')).toHaveText('100');
  await tap(page, 'journal');
  await expect(element(page, 'panel-content')).toContainText('3 pengamatan tercatat');
});
