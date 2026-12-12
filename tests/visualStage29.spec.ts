import {expect,test} from '@playwright/test';

test.use({hasTouch:true,isMobile:true,viewport:{width:360,height:640},deviceScaleFactor:2});
test('inspect nine instruments on a phone, rotate, zoom, and return to the mission list',async({page})=>{
  const errors:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/');
  await page.locator('#welcome-missions').tap();
  const open=page.locator('[data-instrument=cellScope]');
  await open.tap();
  const gallery=page.locator('#instrument-gallery'),stage=gallery.locator('.gallery-stage');
  const fit=async()=>{
    expect(await gallery.evaluate(el=>el.scrollWidth<=el.clientWidth && el.scrollHeight<=el.clientHeight)).toBe(true);
    await expect(gallery.getByText('Awal')).toBeInViewport({ratio:1});
    await expect(gallery.getByLabel('Tutup galeri')).toBeInViewport({ratio:1});
  };
  await fit();
  await expect(gallery.locator('option')).toHaveCount(9);
  for(const id of ['sampleA','sampleB','particleBench','separationBench','reactionBench','corrosionBench','inheritanceBench','fermentationBench','cellScope']){
    await gallery.locator('select').selectOption(id);
    await expect(gallery.locator('select')).toHaveValue(id);
    await expect(stage).toHaveAttribute('data-zoom','1.00');
  }
  const initial=await stage.getAttribute('data-angle');
  await gallery.getByLabel('Putar kanan').tap();
  await expect(stage).not.toHaveAttribute('data-angle',initial!);
  await gallery.getByLabel('Perbesar').tap();
  await expect(stage).toHaveAttribute('data-zoom','1.20');
  await page.setViewportSize({width:568,height:320});
  await fit();
  await gallery.getByText('Awal').tap();
  await expect(stage).toHaveAttribute('data-angle',initial!);
  await expect(stage).toHaveAttribute('data-zoom','1.00');
  const box=(await stage.boundingBox())!;
  await page.mouse.move(box.x+30,box.y+80);
  await page.mouse.down();
  await page.mouse.move(box.x+135,box.y+120,{steps:4});
  await page.mouse.up();
  await expect(stage).not.toHaveAttribute('data-angle',initial!);
  await page.keyboard.press('Escape');
  await expect(gallery).toHaveCount(0);
  await expect(open).toBeVisible();
  await open.tap();
  await gallery.getByLabel('Tutup galeri').tap();
  await expect(open).toBeVisible();
  expect(errors).toEqual([]);
});
