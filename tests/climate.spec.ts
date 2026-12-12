import {test,expect,type Page} from '@playwright/test';
import {readFileSync} from 'node:fs';

test.setTimeout(150000);
async function start(page:Page,phone=false){
  const errors:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&/shader|webgl/i.test(m.text()))errors.push(m.text());});
  await page.goto('/');
  await expect(page.locator('#world')).toHaveAttribute('data-ready','true',{timeout:25000});
  await page.locator('#input-mode').selectOption(phone?'hp':'laptop');
  await page.locator('#start').click();
  return errors;
}
async function restore(page:Page,save:unknown){
  await page.locator('#settings').click();
  await page.locator('#import-file').setInputFiles({name:'save.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(save))});
  await expect(page.locator('#settings-feedback')).toContainText('Cadangan valid',{timeout:15000});
  await page.locator('#close-panel').click();
}
test.describe('Suasana jelajah',()=>{
  test.use({hasTouch:true,isMobile:true,viewport:{width:360,height:640}});
  test('phone presets survive rotation and reload, with motion and mission controls independent',async({page})=>{
    const errors=await start(page,true),world=page.locator('#world');
    const progress=await page.locator('#progress-text').textContent();
    const time=page.locator('#climate-time'),weather=page.locator('#climate-weather');
    await page.locator('#settings').tap();
    await expect(time).toHaveValue('auto');await expect(weather).toHaveValue('auto');
    await time.selectOption('night');await weather.selectOption('rain');
    await expect(page.locator('#climate-status')).toHaveText('22.00 · Hujan');
    for(const size of [{width:360,height:640},{width:568,height:320}]){
      await page.setViewportSize(size);
      await weather.scrollIntoViewIfNeeded();
      await expect(time).toBeInViewport({ratio:1});await expect(weather).toBeInViewport({ratio:1});
      await expect(page.locator('#close-panel')).toBeInViewport({ratio:1});
      expect(await page.locator('#panel').evaluate(e=>e.scrollWidth<=e.clientWidth)).toBe(true);
    }
    await page.locator('#close-panel').tap();
    await expect(world).toHaveAttribute('data-period','night');
    await expect(world).toHaveAttribute('data-rain','true');
    await page.reload();await page.locator('#start').tap();
    await expect(world).toHaveAttribute('data-rain','true');
    await page.locator('#settings').tap();
    await expect(time).toHaveValue('night');await expect(weather).toHaveValue('rain');
    await page.locator('#reduced-motion').check();
    await page.locator('#close-panel').tap();
    await expect(world).toHaveAttribute('data-rain','false');
    await expect(world).toHaveAttribute('data-weather','rain');
    await expect(page.locator('#progress-text')).toHaveText(progress!);
    await expect(page.locator('#joystick')).toBeInViewport();
    expect(errors).toEqual([]);
  });
});

test('rain at night yields to instruments, ROV and space, then resumes on land',async({page})=>{
  await page.setViewportSize({width:960,height:540});
  const errors=await start(page),world=page.locator('#world');
  await page.locator('#settings').click();
  await page.locator('#climate-time').selectOption('night');
  await page.locator('#climate-weather').selectOption('rain');
  await page.locator('#close-panel').click();
  await expect(world).toHaveAttribute('data-rain','true');
  const backup=JSON.parse(readFileSync('docs/evidence/market/completed-v17.json','utf8'));
  await restore(page,backup);
  await page.locator('#map').click();await page.locator('[data-destination=marketPhase]').click();
  await expect(page.locator('#panel-title')).toContainText('Perubahan wujud',{timeout:45000});
  await expect(world).toHaveAttribute('data-atmosphere','inspection');
  await expect(world).toHaveAttribute('data-rain','false');
  await page.locator('#close-panel').click();
  await expect(world).toHaveAttribute('data-rain','true');
  await restore(page,JSON.parse(readFileSync('docs/evidence/pressure/ready-v11.json','utf8')));
  await page.locator('#map').click();await page.locator('[data-destination=rovControl]').click();
  await page.locator('#pressure-launch').click({timeout:45000});
  await expect(world).toHaveAttribute('data-atmosphere','underwater');
  await expect(world).toHaveAttribute('data-rain','false');
  await page.locator('#rov-home').click();
  await expect(world).toHaveAttribute('data-rov-active','false');
  if(await page.locator('#panel').isVisible())await page.locator('#close-panel').click();
  await restore(page,{...backup,world:{region:'space',activeMission:'M02'}});
  await expect(world).toHaveAttribute('data-atmosphere','space');
  await expect(world).toHaveAttribute('data-rain','false');
  await restore(page,backup);
  await expect(world).toHaveAttribute('data-rain','true');
  await page.locator('#settings').click();
  await page.locator('#climate-time').selectOption('auto');
  await page.locator('#climate-weather').selectOption('auto');
  await page.locator('#close-panel').click();
  await expect(world).toHaveAttribute('data-period','day');
  await expect(world).toHaveAttribute('data-weather','clear');
  expect(errors).toEqual([]);
});
