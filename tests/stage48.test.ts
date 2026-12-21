import {describe,expect,it,vi} from 'vitest';
import * as T from 'three';
import {AdventureDisplay,type DisplayOptions} from '../src/engine/adventureDisplay';
import {basin,crystalShelf,surround} from '../src/engine/arenaScenery';
import {EnvironmentKit} from '../src/engine/environmentKit';
import {disposeRegion} from '../src/engine/disposeRegion';
import {renderRatio} from '../src/engine/screenResolution';

function setup(overrides:Partial<DisplayOptions>={}){
  const canvas={width:0,height:0,dataset:{}};
  let ratio=1;
  const resize=vi.fn((w:number,h:number,r:number)=>{
    canvas.width=Math.floor(w*r);canvas.height=Math.floor(h*r);ratio=r;
  });
  const renderer={domElement:canvas,getPixelRatio:()=>ratio,setDrawingBufferSize:resize};
  const display=new AdventureDisplay(renderer as unknown as T.WebGLRenderer,
    {resolution:'auto',batterySaver:false,lowQuality:false,...overrides});
  display.resize(390,844,3,true);
  return {display,canvas,resize,ratio:renderer.getPixelRatio};
}

describe('adventure graphics',()=>{
  it('preserves HD when rotating, stalling and saving battery without redundant allocations',()=>{
    const {display,canvas,resize}=setup({resolution:'hd',batterySaver:true,lowQuality:true});
    expect(canvas).toMatchObject({width:1170,height:2532});
    display.resize(390,844,3,true);
    for(let i=0;i<60;i++)display.tick(i*170);
    expect(resize).toHaveBeenCalledTimes(1);
    display.resize(844,390,3,true);
    expect(canvas).toMatchObject({width:2532,height:1170});
    display.resize(844,390,2,true);
    expect(canvas).toMatchObject({width:1688,height:780});
  });
  it('ignores pauses, lowers auto quality during sustained stalls and restores it',()=>{
    const {display,ratio}=setup();
    for(let i=0;i<4;i++)display.tick(i*150);
    display.pause();
    for(let i=0;i<4;i++)display.tick(5000+i*150);
    expect(ratio()).toBe(2);
    for(let i=4;i<15;i++)display.tick(5000+i*150);
    expect(ratio()).toBe(1.5);
    for(let i=0;i<900;i++)display.tick(7200+i*16);
    expect(ratio()).toBe(2);
  });
  it.each([60,90,120,144])('keeps battery saver near 30 draws per second at %i Hz',hz=>{
    const {display}=setup({batterySaver:true});
    let count=0;
    for(let i=0;i<hz*10;i++)if(display.tick(i*1000/hz))count++;
    expect(count).toBe(300);
  });
  it.each(['auto','economy','hd'] as const)('limits %s on a 4K monitor',mode=>{
    const r=renderRatio(mode,2,3840,2160,false,false);
    expect(Math.floor(3840*r)*Math.floor(2160*r)).toBeLessThanOrEqual(mode==='economy'?1650000:3000000);
  });
});

it.each(['orchid','manta','falcon','cave'] as const)('%s keeps the new scenery outside the action in at most four batches',id=>{
  const scene=new T.Scene(),k=new EnvironmentKit(scene);
  basin(scene,id);
  const base=scene.getObjectByName('arena-basin') as T.Mesh;
  expect(new T.Box3().setFromObject(base).max.y).toBeLessThan(0);
  const disposed=vi.fn();
  base.geometry.addEventListener('dispose',disposed);
  if(id==='cave')crystalShelf(k);
  else surround(k,id);
  k.finish();
  let batches=0,triangles=0,intrusions=0;
  k.root.traverse(mesh=>{
    if(!(mesh instanceof T.Mesh))return;
    batches++;
    const p=mesh.geometry.getAttribute('position');
    triangles+=mesh.geometry.index.count/3;
    expect(p.array.every(Number.isFinite)).toBe(true);
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      if(y>0&&Math.abs(x)<6&&z<6&&z>(id==='cave'?-6:-2))intrusions++;
    }
  });
  expect(intrusions).toBe(0);
  expect(batches).toBeGreaterThan(0);
  expect(batches).toBeLessThanOrEqual(4);
  expect(triangles).toBeLessThan(45000);
  disposeRegion(scene);
  expect(disposed).toHaveBeenCalledTimes(1);
});
