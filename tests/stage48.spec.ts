import {test,expect} from '@playwright/test';

test.use({isMobile:true,hasTouch:true,viewport:{width:390,height:844},deviceScaleFactor:3});
test('HD survives rotation and reduced motion stops idle cave rendering',async({page})=>{
  test.setTimeout(180000);
  const errors:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
    localStorage.setItem('jelajah-sains.preferences.v1',JSON.stringify({
      cameraDistance:'normal',lowQuality:true,reducedMotion:true,batterySaver:true,resolution:'hd',
    }));
    const gl=WebGL2RenderingContext.prototype,clear=gl.clear;
    gl.clear=function(mask){
      const c=this.canvas;
      if(c instanceof HTMLCanvasElement&&c.closest('#rb,#cave')&&(mask&this.COLOR_BUFFER_BIT)){
        c.dataset.draws=String(Number(c.dataset.draws||0)+1);
      }
      return clear.call(this,mask);
    };
  });
  const tap=(selector:string)=>page.locator(selector).tap();
  const hd=async(selector:string)=>{
    const canvas=page.locator(selector+' canvas');
    await expect(canvas).toHaveAttribute('data-resolution','hd');
    await expect.poll(()=>canvas.evaluate((c:HTMLCanvasElement)=>
      c.clientWidth>0&&c.clientHeight>0&&c.width===3*c.clientWidth&&c.height===3*c.clientHeight)).toBe(true);
  };
  const idle=async(selector:string)=>{
    const canvas=page.locator(selector+' canvas');
    await expect(canvas).toHaveAttribute('data-draws',/^[1-9]/);
    return canvas.evaluate(async el=>{
      const frame=()=>new Promise<void>(resolve=>requestAnimationFrame(()=>resolve()));
      await frame();await frame();
      const count=el.dataset.draws;
      for(let i=0;i<6;i++)await frame();
      if(el.dataset.draws!==count)return 0;
      return Number(count);
    });
  };
  await page.goto('/');
  await expect(page.locator('#world')).toHaveAttribute('data-ready','true');
  await tap('#welcome-boss');await tap('[data-boss=manta]');
  await expect(page.locator('#rb')).toHaveAttribute('data-beat','warn');
  await tap('#rb-pause');
  await hd('#rb');
  await page.setViewportSize({width:844,height:390});
  await hd('#rb');
  expect(await idle('#rb')).toBeGreaterThan(0);
  await tap('#rb-next');
  for(const id of ['stick','dash','pulse','pause'])await expect(page.locator('#rb-'+id)).toBeInViewport({ratio:1});
  await tap('#rb-dash');await tap('#rb-pause');await tap('#rb-exit');
  await tap('#center-cave');
  await hd('#cave');
  const before=await idle('#cave');
  expect(before).toBeGreaterThan(0);
  await page.setViewportSize({width:390,height:844});
  await hd('#cave');
  expect(await idle('#cave')).toBeGreaterThan(before);
  await tap('[data-gate=azur]');
  await expect(page.locator('#cave')).toHaveAttribute('data-room','azur');
  await tap('button[data-mirror="0"]');
  await expect(page.locator('#cave-action')).toHaveText('Putar 1');
  await tap('#cave-action');
  await expect(page.locator('#cave-tip')).not.toHaveText('Menyimpan…');
  expect(errors).toEqual([]);
});
