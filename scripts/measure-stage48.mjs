// Run against a local production build. Each profile runs in its own browser.
// CHROMIUM_PATH=/usr/bin/chromium node scripts/measure-stage48.mjs http://127.0.0.1:5280
import {chromium} from 'playwright';
const origin=process.argv[2];
if(!origin)throw Error('Pass the local game URL.');
const profiles=[
  ['phone-390',390,844,3],['phone-360',360,800,2],['laptop',940,510,1],
];
async function measure([id,width,height,dpr]){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,
    args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const mobile=dpr>1,portrait={width,height},wide=mobile?{width:height,height:width}:{width:1280,height:585};
  const page=await browser.newPage({viewport:portrait,deviceScaleFactor:dpr,isMobile:mobile,hasTouch:mobile});
  page.setDefaultTimeout(150000);
  const errors=[],samples=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('crash',()=>errors.push('renderer crash'));
  const click=async selector=>{
    await page.waitForSelector(selector);
    await page.locator(selector).evaluate(el=>el.click());
  };
  try{
    await page.addInitScript(()=>{
      const gl=WebGL2RenderingContext.prototype,clear=gl.clear;
      window.frames48=[];window.losses48=0;
      document.addEventListener('webglcontextlost',e=>{if(e.target.isConnected)window.losses48++;},true);
      gl.clear=function(mask){
        if(this.canvas.isConnected&&this.canvas.clientWidth&&(mask&this.COLOR_BUFFER_BIT)&&
            !this.getParameter(this.DRAW_FRAMEBUFFER_BINDING))window.frames48.push(performance.now());
        return clear.call(this,mask);
      };
    });
    async function load(){
      await page.goto(origin);
      await page.waitForSelector('#world[data-ready=true]');
    }
    async function minute(scene,viewport){
      await page.setViewportSize(viewport);
      const data=await page.evaluate(async scene=>{
        const time=performance.now();
        const canvas=document.querySelector(scene==='cave'?'#cave canvas':scene==='boss'?'#rb canvas':'#world');
        window.frames48=[];
        let foe=0,lastMove=0;
        const keys=['a','d','d','a'];
        let lastKey='';
        const operate=setInterval(()=>{
          const tap=s=>document.querySelector(s)?.click();
          if(scene==='boss'){
            const beat=document.querySelector('#rb').dataset.beat;
            if(beat==='lobby')tap('[data-boss='+['orchid','manta','falcon'][foe++%3]+']');
            else if(beat==='warn')tap('#rb-dash:enabled');
            else if(beat==='exposed')tap('#rb-pulse:enabled');
            else if(beat==='clear'||beat==='lost')tap('#rb-next');
          }else if(scene==='cave'||scene==='town'){
            const t=Math.floor((performance.now()-time)/3500);
            if(lastMove!==t){
              lastMove=t;
              if(lastKey)window.dispatchEvent(new KeyboardEvent('keyup',{key:lastKey}));
              lastKey=t%2?keys[(t>>1)%4]:'';
              if(lastKey)window.dispatchEvent(new KeyboardEvent('keydown',{key:lastKey}));
            }
          }
        },200);
        await new Promise(r=>setTimeout(r,60000));
        clearInterval(operate);
        if(lastKey)window.dispatchEvent(new KeyboardEvent('keyup',{key:lastKey}));
        const ms=Math.round(performance.now()-time);
        const times=window.frames48;
        const gaps=times.slice(1).map((t,i)=>t-times[i]).sort((a,b)=>a-b);
        return {scene,ms,draws:times.length,fps:+(times.length*1000/ms).toFixed(2),
          p95ms:gaps.length?Math.round(gaps[Math.ceil(.95*gaps.length)-1]):null,
          resolution:canvas.dataset.resolution,buffer:[canvas.width,canvas.height],losses:window.losses48,
          focused:document.hasFocus(),visible:!document.hidden};
      },scene);
      samples.push({...data,viewport:[viewport.width,viewport.height]});
      console.error(id,samples.length,scene,data.draws,data.losses,data.focused);
    }
    await load();
    await click('#start');
    await minute('town',portrait);await minute('town',wide);
    await load();await click('#welcome-wild');await page.waitForSelector('#wild-hud');
    await minute('wild',wide);await minute('wild',portrait);
    await click('#wild-pause');await click('#wild-leave');
    await click('#center-cave');await page.waitForSelector('#cave');
    await minute('cave',portrait);await minute('cave',wide);
    await load();await click('#start');await click('#settings');
    await page.locator('#resolution-mode').selectOption('hd');
    await load();await click('#welcome-boss');await page.waitForSelector('#rb-list');
    for(const size of [wide,portrait,wide,portrait])await minute('boss',size);
  }catch(e){errors.push(e.message);}
  finally{await browser.close();}
  return {id,dpr,browser:browser.version(),samples,errors};
}
const results=await Promise.all(profiles.map(measure));
console.log(JSON.stringify({renderer:'SwiftShader',concurrent:true,results},null,2));
if(results.some(r=>r.errors.length||r.samples.length!==10||r.samples.some(s=>s.losses||!s.draws||!s.focused||!s.visible)))process.exitCode=1;
