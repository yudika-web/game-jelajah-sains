import {expect,test} from '@playwright/test';

test.setTimeout(180000);

test('a windowed laptop can walk out of attacks, pause, retry a loss and resume a saved phase',async({page})=>{
  await page.setViewportSize({width:1280,height:585});
  const hud=page.locator('#rb');
  const beat=(value:string)=>expect(hud).toHaveAttribute('data-beat',value,{timeout:45000});
  const click=(id:string)=>page.locator('#rb-'+id).click();
  await page.goto('/');
  await expect(page.locator('#world')).toHaveAttribute('data-ready','true');
  await page.locator('#welcome-missions').click();
  await page.locator('#center-boss').click();
  await page.locator('#rb-tempo').selectOption('challenge');
  await page.locator('button[data-boss=falcon]').click();
  await beat('warn');await page.keyboard.press('p');
  await expect(page.locator('#rb-sheet')).toBeVisible();
  await expect(page.locator('#rb-pulse')).toBeDisabled();
  await click('next');
  await beat('lost');
  await expect(page.locator('#rb-slow')).toBeVisible();
  await click('slow');
  for(const direction of ['a','d']){
    await beat('warn');await page.keyboard.down(direction);
    await beat('exposed');await page.keyboard.up(direction);
    await page.keyboard.press('f');
  }
  await expect(page.locator('#rb-sheet')).toContainText('+50 XP');
  await page.reload();
  await expect(page.locator('#world')).toHaveAttribute('data-ready','true');
  await page.locator('#welcome-boss').click();
  const boss=page.locator('button[data-boss=falcon]');
  await expect(boss).toContainText('Lanjut fase 2');
  await boss.click();await expect(hud).toHaveAttribute('data-phase','2');
  await beat('warn');await page.keyboard.press('Space');await beat('exposed');
  await page.keyboard.press('Escape');await click('exit');
  await expect(hud).toHaveCount(0);
  await page.locator('#open-kit').click();
  await expect(page.locator('#kit-xp')).toHaveText('50 XP Ekspedisi');
});

test.describe('touch combat',()=>{
  test.use({isMobile:true,hasTouch:true,viewport:{width:390,height:700}});
  test('finishes each phase on a phone, rotates and replays without duplicating XP',async({page})=>{
    test.setTimeout(360000);
    const errors:string[]=[];
    page.on('pageerror',e=>errors.push(e.message));
    const tap=(s:string)=>page.locator(s).tap();
    const hud=page.locator('#rb');
    const beat=(value:string)=>expect(hud).toHaveAttribute('data-beat',value,{timeout:45000});
    await page.goto('/');
    await expect(page.locator('#world')).toHaveAttribute('data-ready','true');
    await tap('#welcome-boss');
    for(const [id,w,h] of [['orchid',390,700],['manta',844,390],['falcon',360,640],['orchid',390,700]] as const){
      await page.setViewportSize({width:w,height:h});
      await tap('button[data-boss='+id+']');
      const replay=id==='orchid'&&await page.locator('#rb-lobby').textContent().then(t=>t?.includes('450 XP'));
      for(let phase=1;phase<=(replay?1:3);phase++){
        await expect(hud).toHaveAttribute('data-phase',String(phase));
        for(let i=0;i<2;i++){
          await beat('warn');
          await expect(page.locator('#rb-dash')).toBeInViewport({ratio:1});
          await tap('#rb-dash');
          await beat('exposed');
          await expect(hud).toHaveAttribute('data-hp','3');
          await tap('#rb-pulse');
        }
        await beat('clear');
        await expect(page.locator('#rb-sheet')).toContainText(replay?'sudah pernah':'+50 XP');
        await tap(replay?'#rb-select':'#rb-next');
      }
      await beat('lobby');
    }
    await expect(page.locator('#rb-lobby')).toContainText('450 XP');
    await tap('#rb-leave');await tap('#open-kit');
    await expect(page.locator('#kit-xp')).toHaveText('450 XP Ekspedisi');
    expect(errors).toEqual([]);
  });
});
