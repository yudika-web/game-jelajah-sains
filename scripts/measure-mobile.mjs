// Compare two local production builds with the same Chromium executable and viewport.
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
const origin=process.argv[2]??'http://127.0.0.1:5173';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,
  args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2});
  page.on('pageerror',error=>{throw error;});
  await page.addInitScript(()=>{
    // Track requested WebGL buffer sizes without retaining the buffers or forcing a GPU sync.
    const proto=WebGL2RenderingContext.prototype, bound=new Map(), bytes=new WeakMap();
    const metrics=window.mobileMetrics={buffers:0,frames:0,mutations:0,labelCanvases:0};
    const getContext=HTMLCanvasElement.prototype.getContext;
    const seen=new WeakSet();
    HTMLCanvasElement.prototype.getContext=function(type,...args){
      if(type==='2d'&&this.width===512&&this.height===96&&!seen.has(this)) {
        seen.add(this);
        metrics.labelCanvases++;
      }
      return getContext.call(this,type,...args);
    };
    function wrap(name,measure) {
      const original=proto[name];
      proto[name]=function(...args){
        if(this.canvas.id==='world') measure(...args);
        return original.apply(this,args);
      };
    }
    wrap('bindBuffer',(target,buffer)=>bound.set(target,buffer));
    wrap('bufferData',(target,data,usage,offset=0,length=0)=>{
      const buffer=bound.get(target);
      if(!buffer)return;
      const size=typeof data==='number'?data:length?length*data.BYTES_PER_ELEMENT:data.byteLength-offset*(data.BYTES_PER_ELEMENT??1);
      metrics.buffers+=size-(bytes.get(buffer)??0);
      bytes.set(buffer,size);
    });
    wrap('deleteBuffer',buffer=>{
      metrics.buffers-=bytes.get(buffer)??0;
      bytes.delete(buffer);
    });
    wrap('clear',()=>metrics.frames++);
  });
  await page.goto(origin);
  await page.locator('#world[data-ready=true]').waitFor();
  await page.locator('#start').tap();
  const sample=async(label,duration=3000)=>{
    await page.waitForTimeout(3000);
    const result=await page.evaluate(async duration=>{
      const canvas=document.querySelector('#world'), m=window.mobileMetrics;
      const observer=new MutationObserver(records=>m.mutations+=records.length);
      observer.observe(canvas,{attributes:true});
      const start=performance.now();m.frames=m.mutations=0;
      await new Promise(resolve=>setTimeout(resolve,duration));
      observer.disconnect();
      const {drawCalls,triangles,geometries,textures,pixelRatio,quality}=canvas.dataset;
      return {...m,ms:Math.round(performance.now()-start),drawCalls,triangles,geometries,textures,pixelRatio,quality};
    },duration);
    console.log(JSON.stringify({label,...result}));
  };
  await sample('town');
  await page.locator('#phone-missions').tap();
  await sample('popup');
  await page.locator('#close-panel').tap();
  const backup=JSON.parse(readFileSync(new URL('../docs/evidence/market/completed-v17.json',import.meta.url)));
  for(const region of ['rimba','workshop','town']){
    await page.locator('#settings').tap();
    const data={...backup,world:{region,activeMission:'M02'}};
    await page.locator('#import-file').setInputFiles({name:'save.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
    await page.locator('#settings-feedback').filter({hasText:'Cadangan valid'}).waitFor();
    await page.locator('#close-panel').tap();
    await page.locator('#world[data-region='+region+']').waitFor();
    await sample(region);
  }
} finally { await browser.close(); }
