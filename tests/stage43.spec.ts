import {readFile} from 'node:fs/promises';
import {expect,test} from '@playwright/test';

test.setTimeout(135000);
test.use({hasTouch:true,isMobile:true,viewport:{width:390,height:700},deviceScaleFactor:1});
test('local measurements, settings sleep, rotation and optional field notes',async({page},info)=>{
  await page.addInitScript(()=>{
    const proto=WebGL2RenderingContext.prototype,clear=proto.clear;
    proto.clear=function(mask:number){
      if((this.canvas as HTMLCanvasElement).id==='world'){
        const root=document.documentElement;
        root.dataset.draws=String(Number(root.dataset.draws||0)+1);
      }
      return clear.call(this,mask);
    };
  });
  const tap=(s:string)=>page.locator(s).tap();
  const count=()=>page.locator('html').getAttribute('data-draws');
  await page.goto('/');await tap('#start');await page.waitForTimeout(5400);await tap('#settings');
  await tap('#performance-report > summary');
  const report=page.locator('#performance-report');
  await expect(report).toContainText(/\d FPS/);
  await report.evaluate(el=>el.scrollIntoView({block:'center'}));
  await page.waitForTimeout(350);
  await page.screenshot({path:info.outputPath('kinerja.png')});
  const before=await count();
  await page.waitForTimeout(750);
  expect(await count()).toBe(before);
  await tap('.perf-notes summary');
  await page.locator('[name=temperature]').fill('34.5');
  await page.locator('[name=battery]').fill('82');
  await page.locator('[name=rating]').selectOption('Pas');
  const download=page.waitForEvent('download');
  await tap('#perf-download');
  const data=JSON.parse(await readFile(await (await download).path(),'utf8'));
  expect(data).toMatchObject({scene:'town',tempo:'normal',notes:{temperatureC:34.5,batteryPercent:82,difficulty:'Pas'}});
  expect(data.firstDrawMs).toBeGreaterThan(0);expect(data.fps).toBeGreaterThan(0);
  expect(data.p95ms).toBeGreaterThan(0);expect(data.activeMs).toBeGreaterThanOrEqual(3000);
  for(const [width,height] of [[320,568],[844,390],[390,700]]){
    await page.setViewportSize({width,height});
    await expect(page.locator('#close-panel')).toBeInViewport();
    expect(await page.locator('#panel').evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
  }
  await expect.poll(count).not.toBe(before);
  await tap('#close-panel');
  const paused=await count();
  await expect.poll(count).not.toBe(paused);
});

test('challenge persists separately and the relaxed retry keeps the current checkpoint',async({page},info)=>{
  const tap=(s:string)=>page.locator(s).tap(),hud=page.locator('#guardian');
  await page.goto('/');await tap('#start');await tap('#settings');
  await page.locator('#combat-tempo').selectOption('challenge');
  await page.locator('#reduced-motion').check();
  await page.reload();await tap('#welcome-missions');
  await page.locator('#mission-search').fill('A03');await tap('#mission-results button');
  for(const name of ['Latih Penjaga Kanopi','Fase 1 · Lengan penyapu'])
    await page.getByRole('button',{name,exact:true}).tap();
  await expect(hud).toHaveAttribute('data-tempo','challenge');
  await tap('#boss-start');await expect(hud).toHaveAttribute('data-phase','warning');
  await page.screenshot({path:info.outputPath('tantangan.png')});
  await expect(hud).toHaveAttribute('data-phase','lost',{timeout:85000});
  await page.screenshot({path:info.outputPath('ulangi.png')});
  await tap('#boss-pause');
  await expect(page.locator('#performance-report')).toContainText('Tempo Tantangan');
  await expect(page.locator('#performance-report')).toContainText('3 kali terkena');
  await expect(page.locator('#boss-slow')).not.toBeChecked();
  await tap('#boss-resume');
  await tap('#boss-assist');
  await expect(hud).toHaveAttribute('data-tempo','relaxed');
  await expect(hud).toHaveAttribute('data-step','sweep');
  await expect(hud).toHaveAttribute('data-phase','ready');
  await expect(hud).toHaveAttribute('data-hp','3');
  await tap('#boss-pause');await expect(page.locator('#boss-slow')).toBeChecked();
  await page.reload();await tap('#start');await tap('#settings');
  await expect(page.locator('#combat-tempo')).toHaveValue('challenge');
});
