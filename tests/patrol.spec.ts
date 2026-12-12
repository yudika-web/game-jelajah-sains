import {test,expect,type Page} from '@playwright/test';

test.setTimeout(120000);
async function start(p:Page,hp:boolean){
  const errors:string[]=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error'&&/webgl|shader/i.test(m.text()))errors.push(m.text());});
  await p.goto('/');
  await p.locator('#input-mode').selectOption(hp?'hp':'laptop');await p.locator('#start').click();
  await expect(p.locator('#patrol-hud')).toBeHidden();
  if(hp)await p.locator('#phone-missions').tap();
  await p.locator('#field-enter').click();
  await p.locator('#patrol-open').click();
  await p.locator('#patrol-relaxed').check();
  await p.locator('#patrol-start').click();
  await expect(p.locator('#patrol-shield')).toBeEnabled({timeout:30000});
  return errors;
}

test.describe('Patroli di HP',()=>{
  test.use({isMobile:true,hasTouch:true,viewport:{width:360,height:640}});
  test('rotate, pause, shield and counter three times, persist one stamp and return to the same map',async({page})=>{
    const errors=await start(page,true);
    const hud=page.locator('#patrol-hud'),guard=page.locator('#patrol-shield'),pulse=page.locator('#patrol-pulse');
    await expect(page.locator('#interact')).toBeHidden();
    await expect(page.locator('#field-atlas')).toBeHidden();
    await guard.tap();
    await expect(page.locator('#patrol-hint')).toHaveText('Perisai aktif');
    await page.locator('#patrol-pause').tap();
    const state=await hud.getAttribute('data-state');
    await page.waitForTimeout(1100);
    expect(await hud.getAttribute('data-state')).toBe(state);
    await page.locator('#patrol-resume').tap();
    for(const size of [{width:360,height:640},{width:568,height:320}]){
      await page.setViewportSize(size);
      for(const id of ['patrol-pause','patrol-track','patrol-pulse','patrol-shield','joystick'])
        await expect(page.locator('#'+id)).toBeInViewport({ratio:1});
      const stick=(await page.locator('#joystick').boundingBox())!;
      expect(stick.x+stick.width).toBeLessThan((await page.locator('#patrol-track').boundingBox())!.x);
    }
    for(let i=0;i<3;i++){
      if(i){await expect(guard).toBeEnabled({timeout:20000});await guard.tap();}
      await expect(pulse).toBeEnabled({timeout:20000});
      await pulse.tap();
      await expect(page.locator('#patrol-cores')).toHaveAttribute('aria-label',(2-i)+' inti tersisa');
    }
    await expect(page.locator('#panel-title')).toHaveText('Wilayah aman!',{timeout:15000});
    await expect(page.locator('#panel-content')).toContainText('3 serangan ditahan');
    await expect(page.locator('#patrol-reward')).toContainText('+100 XP · 2 paduan · 1 kaca prisma · Naik ke level 2');
    await expect(page.locator('body')).toHaveAttribute('data-save-state','committed');
    await page.locator('#patrol-atlas').tap();
    await expect(page.locator('.patrol-card')).toContainText('1/3');
    await page.locator('#field-leave').tap();
    await expect(hud).toBeHidden();
    await expect(page.locator('#phone-missions')).toBeVisible();
    await page.reload();await page.locator('#start').tap();await page.locator('#phone-missions').tap();
    await page.locator('#field-enter').tap();
    await expect(page.locator('#patrol-open')).toHaveText('Ulangi patroli');
    await expect(page.locator('.patrol-card')).toContainText('1/3');
    expect(errors).toEqual([]);
  });
});
test('keyboard shortcuts are isolated from the mission controls and exit removes the opponent',async({page})=>{
  await page.setViewportSize({width:960,height:540});
  const errors=await start(page,false);
  for(const key of ['e','m','i','j'])await page.keyboard.press(key);
  await expect(page.locator('#panel')).toBeHidden();
  await page.keyboard.press('q');
  await expect(page.locator('#patrol-pulse')).toBeEnabled({timeout:20000});
  await page.keyboard.press('f');
  await expect(page.locator('#patrol-cores')).toHaveAttribute('aria-label','2 inti tersisa');
  await page.keyboard.press('Escape');
  await expect(page.locator('#patrol-exit')).toBeVisible();
  await page.locator('#patrol-exit').click();
  await expect(page.locator('.patrol-card')).toContainText('0/3');
  await page.locator('#field-leave').click();
  await expect(page.locator('#patrol-hud')).toBeHidden();
  await page.keyboard.press('m');
  await expect(page.locator('[data-destination=nara]')).toBeVisible();
  expect(errors).toEqual([]);
});
