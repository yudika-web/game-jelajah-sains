import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 900, height: 490 }, deviceScaleFactor: .8 });

test('windowed laptop can find, start and resume a mission from the catalog', async ({ page }) => {
  page.setDefaultTimeout(20_000);
  await page.goto('/');
  const dialog = page.locator('#panel');
  const search = page.getByRole('searchbox', { name: 'Cari misi' });
  const openWelcome = page.locator('#welcome-missions');
  await openWelcome.click();
  await expect(dialog).toBeVisible();
  await expect(page.locator('#mission-results li')).toHaveCount(57);
  await search.fill('tidak-ada-misi');
  await expect(page.locator('#mission-result-count')).toHaveText('Tidak ada misi yang cocok.');
  await page.getByRole('button', { name: 'Hapus filter' }).click();
  await page.getByLabel('Jenis', { exact: true }).selectOption('side');
  await expect(page.locator('#mission-results li')).toHaveCount(24);
  await page.getByLabel('Jenis', { exact: true }).selectOption('');
  await search.fill('A03');
  await expect(page.locator('#mission-results')).toContainText('Belum dimulai');
  await search.fill('M12');
  await page.getByRole('button', { name: 'Mulai di pos M12' }).click();
  await expect(page.locator('#world')).toHaveAttribute('data-region', 'workshop');
  await expect(page.locator('#active-mission')).toHaveValue('M12');
  await page.locator('[data-guide="bima"]').click();
  await expect(page.locator('#panel-title')).toContainText('Air untuk Laboratorium');
  await page.locator('#m12-accept').click();
  await page.locator('#close-panel').click();

  await page.reload();
  await openWelcome.click();
  await search.fill('pemisahan');
  await page.getByRole('button', { name: 'Lanjutkan M12' }).click();
  await expect(page.locator('#active-mission')).toHaveValue('M12');
  await expect(page.locator('#mission-steps li.active')).toContainText(/baca|buku/i);
  await page.locator('#mission-center').click();
  await dialog.evaluate(node => { node.scrollTop = node.scrollHeight; });
  await expect(page.getByRole('button', { name: 'Tutup panel' })).toBeInViewport();
  const bounds = await dialog.boundingBox();
  expect(bounds!.y).toBeGreaterThanOrEqual(0);
  expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(490);
  await page.setViewportSize({ width: 390, height: 640 });
  await search.fill('M16-E1');
  await expect(dialog).toContainText('Ekspedisi Tekanan Bawah Air');
  await expect(page.getByRole('button', { name: 'Mulai di pos M16-E1' })).toBeVisible();
});
