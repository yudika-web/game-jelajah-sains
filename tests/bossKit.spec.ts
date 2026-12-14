import {readFile} from 'node:fs/promises';
import {test,expect,type Page} from '@playwright/test';

test.setTimeout(135000);
async function chooseA03(page:Page,mode:string){
  await page.locator('#welcome-missions').click();
  await page.locator('#mission-search').fill('A03');
  await page.locator('#mission-results button').click();
  await page.getByRole('button',{name:mode,exact:true}).click();
}

test.describe('Bekal di HP',()=>{
  test.use({hasTouch:true,isMobile:true,viewport:{width:390,height:700}});
  test('practice equipment is temporary, accessible after rotation, and works with touch',async({page})=>{
    const tap=(s:string)=>page.locator(s).tap(),hud=page.locator('#guardian');
    await page.goto('/');
    await tap('#welcome-missions');await tap('#open-kit');await tap('[data-tab=techniques]');
    await expect(page.locator('[data-technique=gust]')).toBeDisabled();
    await tap('[data-technique=focus]');
    await expect(page.locator('[data-technique=focus]')).toHaveAttribute('aria-pressed','true');
    await page.reload();await chooseA03(page,'Latih Penjaga Kanopi');
    await page.getByRole('button',{name:'Fase 1 · Lengan penyapu'}).tap();
    await expect(hud).toHaveAttribute('data-technique','focus');
    await tap('#boss-kit-open');await tap('[data-pick=gust]');await tap('[data-slot=gear]');
    for(const [width,height] of [[568,320],[844,390],[320,568],[390,700]]){
      await page.setViewportSize({width,height});
      for(const id of ['#close-panel','#supply-apply','[data-slot=skill]'])
        await expect(page.locator(id)).toBeInViewport({ratio:1});
      expect(await page.locator('#panel').evaluate(el=>el.scrollWidth<=el.clientWidth&&el.scrollHeight<=el.clientHeight+1)).toBe(true);
    }
    await tap('[data-pick=crystal]');await tap('[data-slot=skill]');await tap('[data-pick=echo]');
    await tap('#supply-apply');
    await expect(hud).toHaveAttribute('data-hp','4');
    await expect(hud).toHaveAttribute('data-skill','echo');
    await tap('#boss-start');await tap('#boss-tech');
    await expect(hud).toHaveAttribute('data-phase','opening');
    await tap('#boss-act');
    await expect(hud).toHaveAttribute('data-phase','warning');
    await expect(page.locator('#boss-tech')).toBeDisabled();
    await tap('#boss-guard');await page.locator('#boss-act:enabled').tap();
    await expect(hud).toHaveAttribute('data-phase','won');
    await tap('#boss-back');await page.getByRole('button',{name:'Latih Penjaga Kanopi'}).tap();
    await page.getByRole('button',{name:'Fase 2 · Sulur dan kipas'}).tap();
    await expect(hud).toHaveAttribute('data-technique','focus');
    await expect(hud).toHaveAttribute('data-hp','3');
    await expect(hud).toHaveAttribute('data-skill','');
    await expect(hud).toHaveAttribute('data-module','');
  });
});

test('campaign checks ownership, persists a loadout at the checkpoint and accepts T',async({page})=>{
  await page.setViewportSize({width:940,height:510});
  await page.goto('/');await page.locator('#start').click();await page.locator('#settings').click();
  const download=page.waitForEvent('download');
  await page.locator('#export').click();
  const file=await download;
  const game=JSON.parse(await readFile(await file.path(),'utf8'));
  game.expedition.canopy={campaign:{route:'tanah',step:'fans',wind:{prediction:'timur',observed:'timur',revised:false}}};
  game.fieldNotes.patrols=['town'];
  game.fieldNotes.kit={gear:null,skill:null,crafted:['lens']};
  await page.locator('#import-file').setInputFiles({name:'stage41.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(game))});
  await expect(page.locator('#settings-feedback')).toContainText('Cadangan valid');
  await page.reload();await chooseA03(page,'Lanjutkan · cerita');
  const hud=page.locator('#guardian');
  await expect(hud).toHaveAttribute('data-technique','dash');
  await page.locator('#boss-kit-open').click();
  await expect(page.locator('[data-pick=gust]')).toBeDisabled();
  await page.locator('[data-pick=focus]').click();
  await page.locator('[data-slot=gear]').click();
  await expect(page.locator('[data-pick]:disabled')).toHaveCount(3);
  await page.locator('[data-pick=lens]').click();
  await page.locator('[data-slot=skill]').click();
  await expect(page.locator('[data-pick]:disabled')).toHaveCount(2);
  await page.locator('[data-pick=alert]').click();
  await page.locator('#supply-apply').click();
  await expect(hud).toHaveAttribute('data-technique','focus');
  await page.reload();await chooseA03(page,'Lanjutkan · cerita');
  await expect(hud).toHaveAttribute('data-step','fans');
  await expect(hud).toHaveAttribute('data-module','lens');
  await expect(hud).toHaveAttribute('data-skill','alert');
  await page.locator('#boss-start').click();
  await page.keyboard.press('t');
  await expect(hud).toHaveAttribute('data-focus','true');
});
