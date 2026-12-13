import {test,expect} from '@playwright/test';

test.use({isMobile:true,hasTouch:true,viewport:{width:390,height:700}});
test('A01 supports two thumbs, pause, defeat, retry and exit to exploration',async({page,browserName})=>{
  test.skip(browserName!=='chromium','The two-finger input uses Chromium DevTools.');
  test.setTimeout(180000);
  const errors:string[]=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto('/');
  const hud=page.locator('#duel'),world=page.locator('#world');
  await expect(world).toHaveAttribute('data-ready','true',{timeout:30000});
  await page.locator('#input-mode').selectOption('hp');
  await page.locator('#welcome-missions').tap();
  await page.locator('#chapter-next').tap();
  await expect(hud).toHaveAttribute('data-phase','dock',{timeout:25000});
  await expect(world).toHaveAttribute('data-region','garden');
  await expect(page.locator('#interact')).toBeHidden();
  const client=await page.context().newCDPSession(page);
  const point=async(id:string,finger:number)=>{
    const box=(await page.locator(id).boundingBox())!;
    return {x:box.x+box.width/2,y:box.y+box.height/2,id:finger};
  };
  const stick=await point('#joystick',1);
  await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[stick]});
  await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{...stick,y:stick.y-37}]});
  await expect(page.locator('#duel-dock')).toBeEnabled({timeout:12000});
  await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await page.locator('#duel-dock').tap();
  await page.locator('#duel-pause').tap();
  await page.locator('#duel-relaxed').check();
  const before=await hud.getAttribute('data-state');
  await page.waitForTimeout(500);
  expect(await hud.getAttribute('data-state')).toBe(before);
  await page.locator('#duel-resume').tap();
  await expect(hud).toHaveAttribute('data-phase','warn',{timeout:20000});
  await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[stick]});
  const left={...stick,x:stick.x-34};
  await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[left]});
  await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[left,await point('#duel-fire',2)]});
  await page.waitForFunction(()=>Number(document.querySelector('#world')?.getAttribute('data-x'))< -1.6);
  await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await expect(hud).toHaveAttribute('data-phase','exposed',{timeout:30000});
  await expect(hud).toHaveAttribute('data-state',/^exposed-3-3-/);
  for(const size of [{width:320,height:568},{width:844,height:390},{width:390,height:700}]){
    await page.setViewportSize(size);
    for(const id of ['duel-guard','duel-fire','duel-dash','joystick','duel-pause'])
      await expect(page.locator('#'+id)).toBeInViewport({ratio:1});
    const box=(await page.locator('#joystick').boundingBox())!;
    expect(box.x+box.width).toBeLessThan((await page.locator('#duel-dash').boundingBox())!.x);
  }
  await page.locator('#duel-pause').tap();
  await page.locator('#duel-relaxed').uncheck();
  await page.locator('#duel-resume').tap();
  await expect(page.locator('#panel-title')).toHaveText('Energi habis',{timeout:80000});
  await page.locator('#duel-retry').tap();
  await expect(hud).toHaveAttribute('data-hp','3');
  await page.locator('#duel-pause').tap();
  await page.locator('#duel-exit').tap();
  await expect(hud).toHaveCount(0);
  await page.locator('#close-panel').tap();
  await expect(page.locator('#phone-missions')).toBeVisible();
  expect(errors).toEqual([]);
});
