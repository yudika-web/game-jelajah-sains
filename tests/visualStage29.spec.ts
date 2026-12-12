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

test('touch inspection redraws on demand and releases buffers after each visit',async({page,browserName})=>{
  test.skip(browserName!=='chromium','Touch drags use the Chrome DevTools Protocol.');
  test.setTimeout(90000);
  await page.setViewportSize({width:320,height:568});
  const cdp=await page.context().newCDPSession(page);
  await page.addInitScript(()=>{
    const gl=WebGL2RenderingContext.prototype,clear=gl.clear,create=gl.createBuffer,remove=gl.deleteBuffer;
    const buffers=new Set<WebGLBuffer>();
    gl.createBuffer=function(){
      const buffer=create.call(this);
      if(this.canvas instanceof HTMLCanvasElement && this.canvas.id==='world' && buffer){
        buffers.add(buffer);
        document.documentElement.dataset.live=String(buffers.size);
      }
      return buffer;
    };
    gl.deleteBuffer=function(buffer){
      if(buffer && buffers.delete(buffer))document.documentElement.dataset.live=String(buffers.size);
      remove.call(this,buffer);
    };
    gl.clear=function(mask){
      if(this.canvas instanceof HTMLCanvasElement && this.canvas.id==='world')
        document.documentElement.dataset.draws=String(Number(document.documentElement.dataset.draws||0)+1);
      clear.call(this,mask);
    };
  });
  const drag=(type:'touchStart'|'touchMove'|'touchEnd',x?:number)=>cdp.send('Input.dispatchTouchEvent',{
    type,touchPoints:x?[{x,y:240,id:1}]:[],
  });
  await page.goto('/');
  await page.locator('#welcome-missions').tap();
  const search=page.getByRole('searchbox'),html=page.locator('html');
  await search.fill('M08');
  await expect(html).toHaveAttribute('data-live',/^[1-9]/);
  const buffers=await html.getAttribute('data-live');
  for(let i=0;i<3;i++){
    await page.locator('[data-instrument=cellScope]').tap();
    const stage=page.locator('.gallery-stage');
    await expect(html).not.toHaveAttribute('data-live',buffers!);
    await page.waitForTimeout(450);
    const idle=await html.getAttribute('data-draws'),angle=await stage.getAttribute('data-angle');
    await page.waitForTimeout(500);
    await expect(html).toHaveAttribute('data-draws',idle!);
    // Exercise both a fast flick and a slower drag.
    await drag('touchStart',85);
    for(const x of i===0?[105,201]:[105,137,165,189,198,201]){
      if(i!==0)await page.waitForTimeout(45);
      await drag('touchMove',x);
    }
    if(i!==0)await page.waitForTimeout(120);
    await drag('touchEnd');
    await expect(stage).not.toHaveAttribute('data-angle',angle!);
    await expect(html).not.toHaveAttribute('data-draws',idle!);
    const beforeSwitch=await html.getAttribute('data-draws');
    await page.locator('#instrument-gallery select').selectOption('fermentationBench');
    await expect(html).not.toHaveAttribute('data-draws',beforeSwitch!);
    // Finish the synthetic swipe before sending a separate tap.
    await page.waitForTimeout(400);
    await page.getByLabel('Tutup galeri').tap();
    await expect(search).toHaveValue('M08');
    await expect(html).toHaveAttribute('data-live',buffers!);
  }
});
