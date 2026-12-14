import {expect,test} from '@playwright/test';

test('laptop can approach and disengage manually and exit via the pause menu',async({page})=>{
  await page.setViewportSize({width:960,height:530});
  await page.goto('/');
  await page.locator('#welcome-missions').click();
  await page.locator('#center-wild').click();
  const hud=page.locator('#wild-hud');
  await expect(hud).toHaveAttribute('data-phase','explore');
  await page.keyboard.down('w');
  await expect(hud).toHaveAttribute('data-phase',/chase|warn/);
  await page.keyboard.up('w');
  await page.keyboard.press('m');
  await expect(page.locator('#wild-panel button[data-site]:disabled')).toHaveCount(4);
  await page.locator('#wild-resume').click();
  await page.keyboard.down('s');
  await expect(hud).toHaveAttribute('data-phase','explore');
  await page.keyboard.up('s');
  await page.keyboard.press('p');
  await page.locator('#wild-zoom').click();
  await page.keyboard.press('p');
  await page.locator('#wild-leave').click();
  await expect(hud).toHaveCount(0);
  await page.locator('#open-kit').click();
  await expect(page.locator('#kit-xp')).toHaveText('0 XP Ekspedisi');
});

test.describe('Rimba Liar on mobile',()=>{
  test.use({hasTouch:true,isMobile:true,viewport:{width:390,height:700}});
  test('restores a beacon after reload and defeats the queen in a different order',async({page})=>{
    test.setTimeout(300000);
    const errors:string[]=[];
    page.on('pageerror',e=>errors.push(e.message));
    const tap=(s:string)=>page.locator(s).tap();
    const hud=page.locator('#wild-hud');
    const phase=(s:string)=>expect(hud).toHaveAttribute('data-phase',s,{timeout:45000});
    await page.goto('/');
    await page.locator('#input-mode').selectOption('hp');
    await tap('#welcome-wild');
    for(const [index,id] of ['pass','root','mist','crown'].entries()){
      await phase('explore');
      await expect(hud).toHaveAttribute('data-clears',String(index));
      await tap('#wild-map');
      const map=page.locator('.wild-map');
      await expect(map).toBeVisible();
      expect((await map.boundingBox())!.height).toBeGreaterThan(70);
      if(index===0)await expect(page.locator('button[data-site=crown]')).toBeDisabled();
      await tap('button[data-site='+id+']');
      await expect(hud).toHaveAttribute('data-site',id);
      await tap('#wild-track');
      for(let round=0;round<(id==='crown'?3:2);round++){
        await phase('warn');
        if(await page.locator('#wild-guard').isEnabled())await tap('#wild-guard');
        else if(id!=='crown')await tap('#wild-dash');
        await tap('#wild-pulse:enabled');
        if(id==='crown'&&round<2){await phase('echo');await tap('#wild-dash:enabled');}
      }
      if(index===0){
        await phase('explore');await page.reload();
        await expect(page.locator('#welcome-wild')).toContainText('1/3');
        await tap('#welcome-wild');
        await page.setViewportSize({width:844,height:390});
      }
      if(index===1)await page.setViewportSize({width:390,height:700});
    }
    await phase('complete');
    await expect(page.locator('#wild-end')).toContainText('+75 XP');
    await tap('#wild-exit');await tap('#open-kit');
    await expect(page.locator('#kit-xp')).toHaveText('150 XP Ekspedisi');
    expect(errors).toEqual([]);
  });
});
