import {test,expect,type Page} from '@playwright/test';

const button=(page:Page,name:string)=>page.getByRole('button',{name,exact:true});
const tap=(page:Page,name:string)=>button(page,name).tap();
async function center(page:Page) {
  await expect(page.locator('#world')).toHaveAttribute('data-ready','true',{timeout:20000});
  await page.locator('#welcome-missions').tap();
}
async function fits(page:Page) {
  const panel=page.locator('#panel');
  expect(await panel.evaluate(node=>node.scrollWidth-node.clientWidth)).toBeLessThanOrEqual(1);
  await expect(page.locator('#close-panel')).toBeInViewport();
}
test.use({hasTouch:true,isMobile:true,viewport:{width:360,height:640},deviceScaleFactor:1});
test('phone reads both relay traces, rotates mid-crossing and resumes from the last stable platform',async({page})=>{
  test.setTimeout(110000);
  await page.goto('/');await center(page);await fits(page);
  await expect(page.locator('#input-mode')).toHaveValue('hp');
  await expect(page.locator('#world')).toHaveAttribute('data-quality','low');
  await tap(page,'Mainkan A07');await fits(page);
  await tap(page,'2 Hz');await expect(page.locator('.ridge output')).toContainText('puncak');
  await tap(page,'3 Hz');await expect(page.locator('.ridge h3')).toContainText('Relai 2');
  await tap(page,'2 Hz');await tap(page,'Lanjut ke A08');
  await tap(page,'Ukur B');await expect(button(page,'Lintasi A')).toHaveCount(0);
  await page.setViewportSize({width:640,height:360});await tap(page,'Ukur A');await fits(page);
  await tap(page,'Lintasi A');await expect(page.locator('.ridge output')).toContainText('terlalu');
  await tap(page,'Lintasi B');await expect(page.locator('.ridge h3')).toContainText('Bentang 2');
  await page.reload();await center(page);await tap(page,'Mainkan A08');
  for(const lane of ['A','B']) {
    await tap(page,'Ukur A');await tap(page,'Ukur B');await tap(page,'Lintasi '+lane);
  }
  await tap(page,'Lanjut ke A09');await expect(page.locator('#panel-title')).toHaveText('Golem Resonansi');
});
test('direct mobile boss access, pause, checkpoint, three chambers and round trip on the lift',async({page})=>{
  test.setTimeout(140000);
  const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto('/');await center(page);
  await page.locator('#mission-search').fill('golem');
  await tap(page,'Mulai di pos A09');
  for(const [room,lane] of [['Basalt','Kiri'],['Kuarsa','Kiri'],['Inti','Kanan']]) {
    await expect(page.locator('.ridge input')).toBeChecked();
    await tap(page,'Masuk ruang '+room);
    if(room==='Basalt') {
      await page.evaluate(()=>window.dispatchEvent(new Event('blur')));
      await expect(page.locator('.ridge')).toHaveAttribute('data-phase','paused');
      await page.setViewportSize({width:640,height:360});await tap(page,'Lanjutkan');
    }
    await fits(page);
    await expect(button(page,'Redam gema')).toBeInViewport({ratio:1});
    await tap(page,lane);
    await expect(button(page,'Redam gema')).toBeEnabled({timeout:20000});await tap(page,'Redam gema');
    if(room==='Basalt') {
      await expect(page.locator('.ridge h3')).toContainText('Kuarsa');
      await page.reload();await center(page);await tap(page,'Lanjutkan A09');
    }
  }
  await tap(page,'Naik lift tebing');
  const world=page.locator('#world');
  await expect(world).toHaveAttribute('data-region','geopark',{timeout:16000});
  await expect(world).toHaveAttribute('data-z','-19.00',{timeout:15000});
  await page.locator('#map').tap();await page.locator('[data-destination="geoMuster"]').tap();
  await tap(page,'Turun ke terminal');await page.locator('#lift-skip').tap();
  await expect(world).toHaveAttribute('data-z','16.00');
  expect(errors).toEqual([]);
});

test('small landscape phone has a fully tappable mission shortcut and joystick',async({page})=>{
  await page.setViewportSize({width:568,height:320});
  await page.goto('/');await expect(page.locator('#world')).toHaveAttribute('data-ready','true');
  await page.locator('#start').tap();
  for(const selector of ['#phone-missions','#joystick','#map','#interact'])
    await expect(page.locator(selector)).toBeInViewport({ratio:1});
  await expect(page.locator('.mission-card')).toBeHidden();
  await page.locator('#phone-missions').tap();
  await page.locator('#mission-center').tap();
  await fits(page);await tap(page,'Mainkan A07');await fits(page);
});
