import {test,expect,type Page} from '@playwright/test';

test.setTimeout(120000);

async function checkPanel(page:Page){
  const panel=page.locator('#panel');
  await expect(panel).toBeInViewport({ratio:1});
  expect(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
  await expect(page.locator('#close-panel')).toBeInViewport({ratio:1});
}

test('windowed laptop opens the route to a missing recipe from the welcome screen',async({page})=>{
  await page.setViewportSize({width:900,height:490});
  await page.goto('/');
  await page.locator('#welcome-missions').click();
  await page.locator('#open-kit').click();
  await checkPanel(page);
  await expect(page.locator('#kit-xp')).toHaveText('0 XP Ekspedisi');
  await page.locator('[data-tab=skills]').click();
  await expect(page.locator('[data-skill]:disabled')).toHaveCount(3);
  await page.locator('[data-tab=modules]').click();
  await page.locator('[data-module=lens] [data-route=town]').click();
  await expect(page.locator('#patrol-open')).toBeVisible();
  await page.locator('#atlas-kit').click();
  await page.locator('#kit-back').click();
  await page.locator('#patrol-open').click();
  await expect(page.locator('#patrol-kit')).toContainText('Lv. 1');
});

test.describe('Profil penjelajah di HP',()=>{
  test.use({hasTouch:true,isMobile:true,viewport:{width:360,height:640}});
  test('uses earlier victories, persists both choices, and earns no repeat rewards',async({page})=>{
    const errors:string[]=[];
    page.on('pageerror',e=>errors.push(e.message));
    const tap=(s:string)=>page.locator(s).tap();
    await page.goto('/');
    await page.locator('#input-mode').selectOption('hp');
    await tap('#start');await tap('#settings');
    const download=page.waitForEvent('download');
    await tap('#export');
    const stream=await (await download).createReadStream(),chunks:Buffer[]=[];
    for await(const chunk of stream)chunks.push(chunk);
    const game=JSON.parse(Buffer.concat(chunks).toString());
    game.fieldNotes.patrols=['town','garden','workshop'];
    game.expedition.checkpoint='complete';
    await page.locator('#import-file').setInputFiles({name:'stage-32.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(game))});
    await expect(page.locator('#settings-feedback')).toContainText('Cadangan valid');
    await tap('#close-panel');await tap('#phone-missions');await tap('#mission-center');await tap('#open-kit');
    await checkPanel(page);
    await expect(page.locator('#kit-xp')).toHaveText('400 XP Ekspedisi');
    await expect(page.locator('.kit-stock')).toContainText('6 paduan');
    await tap('[data-build=lens]');
    await expect(page.locator('[data-gear=lens]')).toHaveAttribute('aria-pressed','true');
    await expect(page.locator('.kit-stock')).not.toContainText('Kaca prisma');
    await tap('[data-tab=skills]');await tap('[data-skill=echo]');
    await expect(page.locator('[data-skill=echo]')).toHaveAttribute('aria-pressed','true');
    await page.setViewportSize({width:568,height:320});await checkPanel(page);
    await page.reload();await tap('#start');await tap('#phone-missions');await tap('#field-enter');
    await tap('#patrol-open');
    await expect(page.locator('#patrol-kit')).toContainText('Lv. 4 · Lensa Prisma + Resonansi');
    await page.locator('#patrol-relaxed').check();await tap('#patrol-start');
    const hud=page.locator('#patrol-hud');
    await expect(hud).toHaveAttribute('data-module','lens');
    await expect(hud).toHaveAttribute('data-skill','echo');
    for(const n of [1,0]){
      await expect(page.locator('#patrol-shield')).toBeEnabled({timeout:30000});
      await tap('#patrol-shield');
      await expect(page.locator('#patrol-pulse')).toBeEnabled({timeout:20000});
      await tap('#patrol-pulse');
      await expect(page.locator('#patrol-cores')).toHaveAttribute('aria-label',n+' inti tersisa');
    }
    await expect(page.locator('#patrol-reward')).toContainText('Patroli ulang',{timeout:15000});
    await tap('#result-kit');
    await expect(page.locator('.kit-stock')).toContainText('5 paduan');
    await expect(page.locator('#kit-xp')).toHaveText('400 XP Ekspedisi');
    expect(errors).toEqual([]);
  });
});
