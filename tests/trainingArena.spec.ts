import { expect, test, type Page } from '@playwright/test';

async function visitArena(page: Page, action: string) {
  await page.goto('/');
  await page.locator('#welcome-missions').click();
  await page.getByRole('searchbox',{name:'Cari misi'}).fill('drone');
  await page.getByRole('button',{name:action+' A00',exact:true}).click();
  await expect(page.locator('#panel-title')).toHaveText('Arena Latihan Rimba');
}
async function counter(page: Page, touch: boolean) {
  const opening = page.locator('.arena-layout:has(.arena-enemy.vulnerable) #arena-fire[aria-disabled="false"]');
  const overlay = page.locator('.arena-overlay');
  await expect(overlay).toBeHidden();
  // A tap can land after the core has closed. Follow the next visible opening.
  for (let attempts=0; attempts<8 && await overlay.isHidden(); attempts++) {
    await opening.waitFor({state:'visible',timeout:15_000});
    if (touch) await opening.tap();
    else await page.keyboard.press('f');
  }
  await expect(overlay).toBeVisible();
}

test.describe('A00 di jendela laptop', () => {
  test.use({viewport:{width:900,height:490},deviceScaleFactor:.8});
  test('move, pause, resume at next opponent and award first-clear XP once', async ({page}) => {
    test.setTimeout(100_000);
    await visitArena(page,'Mulai di pos');
    const go = page.locator('#arena-go'), cells = page.locator('#arena-cells');
    await expect(go).toBeInViewport();
    await go.click();
    await expect(page.locator('#arena-fire')).toBeEnabled();
    const player = page.locator('.arena-player');
    const before = await player.evaluate(el=>el.style.left);
    await page.keyboard.down('d');
    await expect.poll(()=>player.evaluate(el=>el.style.left)).not.toBe(before);
    await page.keyboard.up('d');
    await page.keyboard.press('g');
    await expect(player).toHaveClass(/shielded/);
    await page.evaluate(()=>window.dispatchEvent(new Event('blur')));
    await expect(go).toHaveText('Lanjutkan latihan');
    await expect(cells).toHaveText('Sel perisai 3/3');
    await go.click();
    await counter(page,false);
    await expect(page.locator('#arena-heading')).toHaveText('Sulur Pelontar');
    await visitArena(page,'Lanjutkan');
    await expect(page.locator('#arena-heading')).toHaveText('Sulur Pelontar');
    await go.click();
    await counter(page,false);
    await expect(page.locator('#arena-description')).toContainText('+100 XP');
    await visitArena(page,'Latih ulang');
    await expect(page.locator('#arena-level')).toHaveText('Penjelajah Lv. 2 · 100 XP Ekspedisi');
    await go.click();
    await counter(page,false);
    await go.click();
    await counter(page,false);
    await expect(page.locator('#arena-description')).toContainText('Hadiah pertama sudah tercatat');
    await go.click();
    await expect(page.locator('#panel-title')).toHaveText('Pusat Misi');
  });
});

test.describe('A00 sentuhan tunggal', () => {
  test.use({viewport:{width:390,height:640},hasTouch:true,deviceScaleFactor:1});
  test('tap ground and target, retry checkpoint and counter using touch only', async ({page}) => {
    test.setTimeout(90_000);
    await visitArena(page,'Mulai di pos');
    await page.locator('summary').filter({hasText:'Bantuan & kendali'}).tap();
    await page.locator('#arena-auto').uncheck();
    await page.locator('#arena-slow').check();
    await page.locator('#arena-go').tap();
    await expect(page.locator('#arena-fire')).toBeEnabled();
    const field = page.locator('.arena-field'), player=page.locator('.arena-player');
    await field.tap({position:{x:35,y:120}});
    await expect.poll(()=>player.evaluate(el=>parseFloat(el.style.left))).toBeLessThan(29);
    await page.locator('#arena-fire').tap();
    await expect(page.locator('#arena-signal')).toContainText('mengunci sasaran');
    await page.locator('.arena-enemy').tap();
    await expect(page.locator('.arena-enemy')).toHaveClass(/locked/);
    await expect(page.locator('#arena-heading')).toHaveText('Perisai habis',{timeout:35_000});
    await page.locator('#arena-go').tap();
    await expect(page.locator('#arena-cells')).toHaveText('Sel perisai 3/3');
    await page.locator('.arena-enemy').tap();
    await counter(page,true);
    await expect(page.locator('#arena-heading')).toHaveText('Sulur Pelontar');
    await expect(page.locator('#close-panel')).toBeInViewport();
  });
});

test.describe('A00 dari HUD IFP', () => {
  test.use({viewport:{width:1280,height:800},hasTouch:true,deviceScaleFactor:.8});
  test('satu sentuhan per aksi dari HUD hingga checkpoint kedua', async ({page}) => {
    await page.goto('/');
    await expect(page.locator('#world')).toHaveAttribute('data-ready','true');
    await page.locator('#input-mode').selectOption('ifp');
    await page.locator('#start').tap();
    await expect(page.locator('body')).toHaveAttribute('data-mode','ifp');
    await page.locator('#mission-center').tap();
    await page.getByRole('button',{name:'Mulai di pos A00'}).tap();
    await page.locator('#arena-go').tap();
    await expect(page.locator('#arena-fire')).toBeEnabled();
    await page.locator('.arena-field').tap({position:{x:80,y:150}});
    await expect.poll(()=>page.locator('.arena-player').evaluate(el=>parseFloat(el.style.left))).toBeLessThan(28);
    await page.locator('#arena-shield').tap();
    await expect(page.locator('.arena-player')).toHaveClass(/shielded/);
    await counter(page,true);
    await expect(page.locator('#arena-heading')).toHaveText('Sulur Pelontar');
    await page.locator('.arena-return').tap();
    await expect(page.getByRole('button',{name:'Lanjutkan A00'})).toBeVisible();
  });
});
