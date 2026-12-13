import {test,expect,type Page} from '@playwright/test';

test.setTimeout(130000);
async function enter(p:Page){
  await p.goto('/');
  await p.locator('#welcome-missions').click();
  await p.locator('#tide-entry').click();
  await expect(p.locator('#vault')).toBeVisible();
}
async function walk(p:Page,i:number){
  await p.locator('[data-cell="'+i+'"]').click();
  await expect(p.locator('#panel-content')).toHaveAttribute('data-position',String(i));
}
async function reachBoss(p:Page,pearls:boolean){
  for(const i of pearls?[4,20,2,14]:[20,2,14])await walk(p,i);
  await p.locator('#vault-next').click();
  for(const i of pearls?[0,5,19]:[5,19])await walk(p,i);
  await p.locator('#vault-next').click();
  await expect(p.locator('#vault-start')).toBeVisible();
}
async function fit(p:Page){
  expect(await p.locator('#panel').evaluate(el=>el.scrollWidth<=el.clientWidth+1&&el.scrollHeight<=el.clientHeight+1)).toBe(true);
  await expect(p.locator('#vault-pause')).toBeInViewport({ratio:1});
  await expect(p.locator('#vault-grid')).toBeInViewport({ratio:1});
}

test.describe('Kubah Pasang di HP',()=>{
  test.use({isMobile:true,hasTouch:true,viewport:{width:360,height:640}});
  test('finds both pearls, resumes a boss phase, unlocks the hidden melody and preserves both rewards',async({page})=>{
    const errors:string[]=[];
    page.on('pageerror',e=>errors.push(e.message));
    const tap=(id:string)=>page.locator('#vault-'+id).tap();
    await enter(page);await fit(page);
    await walk(page,2);await expect(page.locator('#vault-next')).toBeDisabled();
    await reachBoss(page,true);
    await fit(page);
    await page.setViewportSize({width:568,height:320});await fit(page);
    for(let phase=1;phase<=3;phase++){
      if(phase===2)await enter(page);
      if(phase===3)await tap('continue');
      await expect(page.locator('#vault-chapter')).toContainText(phase+'/3');
      await page.locator('#vault-slow').check();
      await tap('start');
      if(phase===1){
        await tap('pause');await expect(page.locator('#vault-sheet')).toBeVisible();
        await tap('resume');await fit(page);
      }
      for(let n=0;n<2;n++){
        await page.locator('[data-cell][data-danger=false]').first().tap();
        await expect(page.locator('#vault-pulse')).toBeEnabled();
        await tap('pulse');
      }
      await expect(page.locator('#vault-sheet')).toBeVisible();
    }
    await expect(page.locator('#vault-sheet')).toContainText('+150 XP');
    await tap('secret');
    await page.setViewportSize({width:360,height:640});
    await fit(page);
    await walk(page,21);await walk(page,22);
    await expect(page.locator('#vault-tip')).toContainText('meleset');
    await tap('hint');
    for(const i of [21,16,11,12,7,8,3])await walk(page,i);
    await expect(page.locator('#vault-sheet')).toContainText('+75 XP');
    await tap('leave');
    await expect(page.locator('#open-kit')).toContainText('225 XP');
    await page.reload();await page.locator('#welcome-missions').tap();
    await page.locator('#mission-search').fill('A14');
    await expect(page.locator('#mission-results li')).toHaveCount(1);
    await page.getByRole('button',{name:'Tinjau A14'}).tap();
    for(const i of [21,16,11,12,7,8,3])await walk(page,i);
    await expect(page.locator('#vault-sheet')).toContainText('sudah tercatat');
    await tap('leave');await expect(page.locator('#open-kit')).toContainText('225 XP');
    expect(errors).toEqual([]);
  });
});

test('laptop can pause, lose and retry a timed phase, then recover a missing pearl using the room menu',async({page})=>{
  await page.setViewportSize({width:900,height:490});
  await page.goto('/');await page.locator('#welcome-missions').click();
  await page.locator('#mission-search').fill('A14');
  await expect(page.locator('#mission-results li')).toHaveCount(0);
  await page.locator('#mission-search').fill('rajapit');
  await page.getByRole('button',{name:'Mulai di pos A13'}).click();
  await fit(page);
  await reachBoss(page,false);
  await page.locator('#vault-slow').uncheck();
  await page.locator('#vault-start').click();
  await page.keyboard.press('Escape');
  await expect(page.locator('#vault-resume')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#vault-retry')).toBeVisible({timeout:42000});
  await page.locator('#vault-retry').click();
  await expect(page.locator('#vault-count')).toContainText('♥♥♥');
  await page.locator('#vault-slow').check();await page.locator('#vault-start').click();
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('#panel-content')).toHaveAttribute('data-position','21');
  await page.keyboard.press('ArrowUp');
  await expect(page.locator('#vault-pulse')).toBeEnabled();
  await page.keyboard.press('f');
  await expect(page.locator('#vault-count')).toContainText('1 inti tersisa');
  await page.locator('#vault-pause').click();await page.locator('#vault-room0').click();
  await walk(page,4);
  await page.locator('#vault-pause').click();
  await expect(page.locator('#vault-room0')).toContainText('· ◆');
  await expect(page.locator('#vault-secret')).toHaveCount(0);
  await page.locator('#vault-leave').click();
  await expect(page.locator('#open-kit')).toContainText('0 XP');
});
