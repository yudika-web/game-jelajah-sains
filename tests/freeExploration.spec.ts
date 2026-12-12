import { expect, test, type Page } from '@playwright/test';
import { initialGame, makeBackup, type RegionId } from '../src/game/gameState';
import { habitats } from '../src/game/fieldNotes';

async function start(p:Page,mode='ifp'){
  await p.goto('/');await expect(p.locator('#start')).toBeEnabled();
  await p.locator('#input-mode').selectOption(mode);await p.locator('#start').click();
}
async function visit(p:Page,region:RegionId){
  const fixture=makeBackup(initialGame());
  fixture.world={region,activeMission:'M14'};
  const legacy={...fixture,version:39};
  await p.locator('#settings').click();
  await p.locator('#import-file').setInputFiles({name:'legacy.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(legacy))});
  await expect(p.locator('#settings-feedback')).toContainText('Cadangan valid');
  await p.locator('#close-panel').click();
}
async function go(p:Page,place:string){
  if(!await p.locator('#panel').isVisible())await p.locator('#field-atlas').click();
  await p.locator('[data-field-go="'+place+'"]').click();
  await expect(p.locator('#panel')).toBeVisible({timeout:60000});
}
async function snapshot(p:Page){
  await p.locator('#settings').click();
  const waiting=p.waitForEvent('download');await p.locator('#export').click();const file=await waiting;
  const stream=await file.createReadStream();const parts:Buffer[]=[];for await(const c of stream!)parts.push(c);
  await p.locator('#close-panel').click();
  return JSON.parse(Buffer.concat(parts).toString());
}
test('travel from the plaza, tend the free plot and retain notes across legacy imports and reload',async({page})=>{
  test.setTimeout(240000);const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  await start(page);const before=await snapshot(page);
  await page.locator('#field-enter').click();await page.locator('[data-field-region=garden]').click();
  await page.locator('#field-gate').click();await page.locator('#enter-region').click({timeout:50000});
  await expect(page.locator('#world')).toHaveAttribute('data-region','garden');
  await go(page,'sideSunnyPlot');await page.locator('#field-seed').selectOption('lettuce');await page.locator('#field-plant').click();
  await page.locator('#field-grow').click();await expect(page.locator('#field-feedback')).toContainText('Sesuaikan');
  for(let i=0;i<2;i++){await page.locator('#field-light').selectOption('1');await page.locator('#field-grow').click();}
  await expect(page.locator('.field-station')).toContainText('Daun terbuka');await page.locator('#close-panel').click();
  await go(page,'sideAnimalPens');await page.locator('#care-chicken').click();await page.locator('#feed-rabbit').selectOption('1');await page.locator('#care-rabbit').click();await page.locator('#close-panel').click();
  await go(page,'sideCompost');for(let i=0;i<3;i++)await page.locator('#field-compost').click();await page.locator('#close-panel').click();
  await go(page,habitats.garden.place);await page.locator('#field-record').click();await page.locator('#close-panel').click();
  let record=await snapshot(page);expect(record.fieldNotes).toMatchObject({visited:['garden'],growth:2,rabbit:true,chicken:true,compost:3});
  expect(record.missions.M14).toEqual(before.missions.M14);expect(record.missions.S05).toEqual(before.missions.S05);expect(record.missions.S06).toEqual(before.missions.S06);expect(record.world.activeMission).toEqual(before.world.activeMission);
  // The coast itinerary continues from the garden via the same town and river gates used on foot.
  await page.locator('#field-atlas').click();await page.locator('[data-field-region=coast]').click();
  for(const region of ['town','river']){
    await page.locator('#field-gate').click();await page.locator('#enter-region').click({timeout:50000});
    await expect(page.locator('#world')).toHaveAttribute('data-region',region);
    await page.locator('#field-atlas').click();await expect(page.locator('[data-field-region=coast]')).toHaveAttribute('aria-pressed','true');
  }
  await page.locator('[data-field-region=river]').click();
  for(const id of ['fishingA','fishingB']){await go(page,id);await page.locator('#field-bait').selectOption('1');await page.locator('#field-fish').click();await page.locator('#close-panel').click();}
  await visit(page,'town');await go(page,'wardrobe');await expect(page.locator('#field-item option[value=pack-expedition]')).toHaveCount(0);await page.locator('#field-item').selectOption('pack-mustard');await page.locator('#field-mount').click();await page.locator('#close-panel').click();
  await page.reload();await page.locator('#start').click();record=await snapshot(page);
  expect(record.fieldNotes).toMatchObject({seed:'lettuce',growth:2,visited:['garden'],display:'pack-mustard',fishing:{A:[1],B:[1]}});
  expect(record.missions.S13).toEqual(before.missions.S13);await page.locator('#journal').click();await page.getByRole('button',{name:'Koleksi habitat'}).click();await expect(page.locator('.field-collection')).toContainText('Naungan kebun');
  expect(errors).toEqual([]);
});
test('phone portrait and landscape, keyboard, reduced motion, silent play and cancelled touch',async({page})=>{
  test.setTimeout(90000);await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'reduce'});await start(page,'hp');
  await page.locator('#settings').click();await expect(page.locator('#reduced-motion')).toBeChecked();
  await page.locator('#effects-on').uncheck();await page.locator('#music-on').check();await page.locator('#music-on').uncheck();await page.locator('#close-panel').click();
  await page.locator('#phone-missions').click();
  await page.locator('#field-enter').focus();await page.keyboard.press('Enter');await expect(page.locator('#panel-title')).toHaveText('Atlas penjelajah');
  await page.locator('[data-field-region=coast]').focus();await page.keyboard.press('Enter');await expect(page.locator('.field-route')).toContainText('Sungai');
  for(const [width,height] of [[390,844],[844,390]]){
    await page.setViewportSize({width,height});const b=await page.locator('#panel').boundingBox();expect(b!.width).toBeLessThanOrEqual(width);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
  await page.keyboard.press('Escape');const stick=page.locator('#joystick'),b=await stick.boundingBox();const x=b!.x+b!.width/2,y=b!.y+b!.height/2;
  await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+28,y);await page.waitForTimeout(280);
  await stick.evaluate(n=>{n.dispatchEvent(new PointerEvent('pointercancel',{pointerId:1,bubbles:true}));});await page.mouse.up();await page.waitForTimeout(250);
  const stopped=await page.locator('#world').getAttribute('data-x');await page.waitForTimeout(250);expect(await page.locator('#world').getAttribute('data-x')).toBe(stopped);
  await page.locator('#settings').click();await expect(page.locator('#effects-on')).not.toBeChecked();await expect(page.locator('#music-on')).not.toBeChecked();
});
test('offline reader exposes all eight chapters and their diagrams and tables without WebGL',async({page})=>{
  await page.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(...args:Parameters<typeof original>){if(String(args[0]).includes('webgl'))return null;return original.apply(this,args);} as typeof original;});
  await page.goto('/');await expect(page.locator('#chapter-prev')).toBeDisabled();
  for(let i=0;i<8;i++){
    if(i)await page.locator('#chapter-next').click();
    await expect(page.locator('#chapter-body figure li')).toHaveCount(3);await expect(page.locator('#chapter-body table')).toBeVisible();
  }
  await expect(page.locator('#chapter-next')).toBeDisabled();await expect(page.locator('#chapter-body h2')).toContainText('Antariksa');
});
