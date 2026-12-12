import {expect,test,type Page} from '@playwright/test';
import {readFileSync} from 'node:fs';

test.use({hasTouch:true,isMobile:true,viewport:{width:390,height:844},deviceScaleFactor:2});
async function start(page:Page) {
  await page.goto('/');
  await expect(page.locator('#world')).toHaveAttribute('data-ready','true',{timeout:20000});
  await page.locator('#start').tap();
}
test('static mission panels sleep, redraw on rotation and resume after closing',async({page})=>{
  test.setTimeout(90000);
  await page.addInitScript(()=>{
    const proto=WebGL2RenderingContext.prototype,clear=proto.clear;
    proto.clear=function(mask){
      if(this.canvas instanceof HTMLCanvasElement && this.canvas.id==='world')
        document.documentElement.dataset.clears=String(Number(document.documentElement.dataset.clears||0)+1);
      clear.call(this,mask);
    };
  });
  const frames=async()=>Number(await page.locator('html').getAttribute('data-clears'));
  const still=async()=>{
    await page.waitForTimeout(350);
    const before=await frames();
    await page.waitForTimeout(550);
    expect(await frames()).toBe(before);
  };
  await start(page);
  await expect.poll(frames).toBeGreaterThan(1);
  await page.locator('#phone-missions').tap();
  await still();
  const before=await frames();
  await page.setViewportSize({width:844,height:390});
  await expect.poll(frames).toBeGreaterThan(before);
  await still();
  await page.locator('#mission-center').tap();
  await page.locator('#mission-search').fill('A10');
  await expect(page.locator('#mission-results li')).toHaveCount(1);
  await still();
  const asleep=await frames();
  await page.locator('#close-panel').tap();
  await expect.poll(frames).toBeGreaterThan(asleep+1);
  await expect(page.locator('#joystick')).toBeInViewport();
});

test('battery saver is opt-in and survives reload, graphics changes and mission navigation',async({page})=>{
  test.setTimeout(90000);
  const errors:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  await start(page);
  const saver=page.locator('#battery-saver'),quality=page.locator('#low-quality');
  await page.locator('#settings').tap();
  await expect(saver).not.toBeChecked();await expect(quality).toBeChecked();
  await saver.tap();
  for(const expected of ['normal','low','normal','low']){
    await quality.tap();
    await expect(page.locator('#world')).toHaveAttribute('data-quality',expected);
    await expect(page.locator('#world')).toHaveAttribute('data-town-actors',expected==='normal'?'3':'2');
  }
  await page.reload();await page.locator('#start').tap();
  await page.locator('#settings').tap();
  await expect(saver).toBeChecked();await expect(quality).toBeChecked();
  await page.locator('#close-panel').tap();await page.locator('#phone-missions').tap();
  await page.locator('#mission-steps li.active button').tap();
  await expect(page.locator('#accept-mission')).toBeVisible({timeout:30000});
  await page.locator('#accept-mission').tap();
  await expect(page.locator('#world')).toHaveAttribute('data-moving','false');
  expect(errors).toEqual([]);
});

test('low graphics can revisit all eight regions without accumulating scene roots or geometry',async({page})=>{
  test.setTimeout(240000);
  const errors:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  const save=JSON.parse(readFileSync('docs/evidence/market/completed-v17.json','utf8'));
  const counts=new Map<string,string>();
  await start(page);
  const world=page.locator('#world');
  for(let cycle=0;cycle<2;cycle++) for(const region of ['garden','rimba','river','workshop','geopark','coast','space','town']){
    await page.locator('#settings').tap();
    const data={...save,world:{region,activeMission:'M02'}};
    await page.locator('#import-file').setInputFiles({name:'save.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
    await expect(page.locator('#settings-feedback')).toContainText('Cadangan valid',{timeout:15000});
    await page.locator('#close-panel').tap();
    await expect(world).toHaveAttribute('data-region',region);
    await expect(world).toHaveAttribute('data-region-roots','1');
    await expect(world).toHaveAttribute('data-avatar-roots','1');
    const owned=await world.getAttribute('data-region-geometry-count');
    expect(Number(owned)).toBeGreaterThan(0);
    if(cycle)expect(owned,region).toBe(counts.get(region));
    else counts.set(region,owned!);
  }
  expect(errors).toEqual([]);
});
