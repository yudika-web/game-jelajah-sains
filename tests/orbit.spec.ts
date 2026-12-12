import {test,expect,type Page} from '@playwright/test';
test.use({hasTouch:true,isMobile:true,viewport:{width:360,height:640},deviceScaleFactor:1});
const button=(page:Page,name:string)=>page.getByRole('button',{name,exact:true});
const tap=(page:Page,name:string)=>button(page,name).tap();
async function start(page:Page) {
  await page.goto('/');await expect(page.locator('#world')).toHaveAttribute('data-ready','true',{timeout:20000});
}
test('phone keeps the world clear and restores the same mission controls after closing, rotating or following a guide',async({page})=>{
  test.setTimeout(100000);
  await start(page);await page.locator('#start').tap();
  const card=page.locator('.mission-card'),panel=page.locator('#panel');
  await expect(card).toBeHidden();
  await tap(page,'Misi');await expect(card).toBeVisible();
  await expect(page.locator('#phone-missions')).toHaveAttribute('aria-expanded','true');
  await page.locator('#active-mission').selectOption('M08');
  await page.locator('#mission-details').tap();
  await page.setViewportSize({width:568,height:320});
  await expect(page.locator('#close-panel')).toBeInViewport();
  await page.locator('#close-panel').tap();await expect(card).toBeHidden();
  await expect(page.locator('#phone-missions')).toHaveAttribute('aria-expanded','false');
  await tap(page,'Misi');await expect(page.locator('#active-mission')).toHaveValue('M08');
  await page.locator('#mission-center').tap();await expect(page.locator('#panel-title')).toHaveText('Pusat Misi');
  await page.locator('#close-panel').tap();
  await page.setViewportSize({width:360,height:640});await tap(page,'Misi');
  await page.locator('#active-mission').selectOption('M01');
  await page.touchscreen.tap(3,3);await expect(panel).toBeHidden();
  await tap(page,'Misi');await page.locator('#mission-steps li.active button').tap();
  await expect(card).toBeHidden();await expect(page.locator('#accept-mission')).toBeVisible({timeout:30000});
  await expect(page.locator('#active-mission')).toHaveCount(1);
});
test('switching from phone to laptop and back keeps a single mission card',async({page})=>{
  await start(page);await page.locator('#start').tap();
  await tap(page,'Misi');await page.locator('#active-mission').selectOption('M08');
  await page.keyboard.press('Escape');
  for(const mode of ['laptop','hp']) {
    await page.locator('#settings').tap();await page.locator('#settings-mode').selectOption(mode);
    await page.locator('#close-panel').tap();
    await expect(page.locator('.hud > .mission-card')).toBeVisible({visible:mode==='laptop'});
    await expect(page.locator('#phone-missions')).toBeVisible({visible:mode==='hp'});
    await expect(page.locator('#active-mission')).toHaveValue('M08');
  }
});
test('EVA checkpoints and energy choices on small touch screens',async({page})=>{
  test.setTimeout(90000);
  await start(page);await page.locator('#welcome-missions').tap();await tap(page,'Mainkan A10');
  await expect(button(page,'Pengait 6')).toBeDisabled();
  for(const name of ['Pengait 10','Pengait 11','Pengait 7','Pengait 3','Antena','Hubungkan Antena']) await tap(page,name);
  await expect(page.locator('.orbit h3')).toContainText('EVA 2');
  await page.reload();await page.locator('#welcome-missions').tap();await tap(page,'Mainkan A10');
  for(const name of ['Pengait 3','Pengait 7','Pengait 11','Relai','Hubungkan Relai']) await tap(page,name);
  await tap(page,'Lanjut ke A11');
  await tap(page,'Udara · 4 kW');await tap(page,'Kamera · 5 kW');await tap(page,'Gunakan baterai');
  await expect(page.locator('.orbit output')).toContainText('Energi kurang');
  await tap(page,'Kamera · 5 kW');await tap(page,'Radio · 2 kW');await tap(page,'Gunakan baterai');
  await expect(page.locator('.orbit h3')).toContainText('Bayangan 2');
  await tap(page,'Udara · 4 kW');await tap(page,'Relai · 3 kW');await tap(page,'Gunakan baterai');
  await tap(page,'Lanjut ke A12');await expect(page.locator('#panel-title')).toHaveText('Orbita-0');
});
test('Orbita checkpoints, active beacons and return to the town observatory',async({page})=>{
  test.setTimeout(125000);
  await start(page);await page.locator('#welcome-missions').tap();await page.locator('#mission-search').fill('orbita');
  await tap(page,'Mulai di pos A12');
  for(const [i,[safe,target]] of [['Panel','Antena'],['Inti','Antena'],['Antena','Inti']].entries()) {
    await tap(page,'Hadapi Orbita-0');
    if(i===0) {
      await tap(page,'Jeda');await page.setViewportSize({width:568,height:320});
      await expect(button(page,'Sambungkan')).toBeInViewport({ratio:1});
      await tap(page,'Lanjutkan');
    }
    await tap(page,safe);
    await expect(page.locator('.orbit-task')).toHaveText('Sambungkan '+target,{timeout:18000});
    await tap(page,target);await tap(page,'Sambungkan');
    if(i===0) {
      await expect(page.locator('.orbit h3')).toContainText('Fase 2');
      await page.reload();await page.locator('#welcome-missions').tap();await tap(page,'Lanjutkan A12');
    }
  }
  await tap(page,'Kembali ke Kota · Peta suar');
  await expect(page.locator('.beacon-map button')).toHaveCount(4);
  await expect(page.locator('.beacon-map .lit')).toHaveCount(1);
  await expect(page.locator('.beacon-map .lit')).toContainText('Antariksa dan Kota');
  await page.locator('#close-panel').tap();await page.locator('#interact').tap();
  await tap(page,'Peta suar');await expect(page.locator('.beacon-map .lit')).toHaveCount(1);
});
