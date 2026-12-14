// Run separately on each build, on an otherwise idle machine.
// CHROMIUM_PATH=/usr/bin/chromium node scripts/measure-stage43.mjs http://127.0.0.1:5252
import {chromium} from 'playwright';
const origin=process.argv[2];
if(!origin)throw Error('Pass the local build URL.');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,
  args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const results=[];
try{
  for(const mobile of [true,false]){
    const viewport=mobile?{width:390,height:844}:{width:940,height:510},deviceScaleFactor=mobile?3:1;
    const page=await browser.newPage({viewport,deviceScaleFactor,isMobile:mobile,hasTouch:mobile});
    page.setDefaultTimeout(60000);
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(()=>{
      const proto=WebGL2RenderingContext.prototype,clear=proto.clear;
      window.draws=[];
      proto.clear=function(mask){
        // Count only color clears of the main canvas, never shadow maps.
        if(this.canvas.id==='world'&&(mask&this.COLOR_BUFFER_BIT)&&!this.getParameter(this.DRAW_FRAMEBUFFER_BINDING))
          window.draws.push(performance.now());
        return clear.call(this,mask);
      };
    });
    const sample=async(ms)=>page.evaluate(async ms=>{
      const start=performance.now(),at=window.draws.length;
      await new Promise(resolve=>setTimeout(resolve,ms));
      const elapsed=performance.now()-start;
      const times=window.draws.slice(at);
      const gaps=times.slice(1).map((t,i)=>t-times[i]).sort((a,b)=>a-b);
      const c=document.querySelector('#world');
      return {ms:Math.round(elapsed),frames:times.length,fps:+(1000*times.length/elapsed).toFixed(1),
        p95ms:gaps.length?Math.round(gaps[Math.ceil(gaps.length*.95)-1]):null,
        buffer:[c.width,c.height],drawCalls:+c.dataset.drawCalls,triangles:+c.dataset.triangles};
    },ms);
    await page.goto(origin);
    await page.waitForFunction(()=>window.draws.length>0);
    const firstClearMs=await page.evaluate(()=>Math.round(window.draws[0]));
    await page.locator('#start').click();
    await page.waitForTimeout(4000);
    const town=await sample(6500);
    await page.locator('#settings').click();await page.waitForTimeout(1200);
    const settings=await sample(3500);
    await page.reload();
    await page.locator('#welcome-missions').click();await page.locator('#mission-search').fill('A03');
    await page.locator('#mission-results button').click();
    for(const name of ['Latih Penjaga Kanopi','Fase 1 · Lengan penyapu'])
      await page.getByRole('button',{name,exact:true}).click();
    await page.locator('#boss-start').waitFor();
    await page.waitForTimeout(4000);
    const arena=await sample(5500);
    await page.locator('#boss-start').click();
    await page.waitForFunction(()=>document.querySelector('#guardian').dataset.phase==='warning');
    const warning=await sample(1250);
    await page.locator('#boss-pause').click();await page.waitForTimeout(1200);
    const pause=await sample(3500);
    results.push({viewport,deviceScaleFactor,firstClearMs,town,settings,arena,warning,pause});
    if(errors.length)throw Error(errors.join('\n'));
    await page.close();
  }
  console.log(JSON.stringify({chromium:browser.version(),renderer:'SwiftShader',results},null,2));
}finally{await browser.close();}
