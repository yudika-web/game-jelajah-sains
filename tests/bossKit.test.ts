import {expect,it} from 'vitest';
import {Scene} from 'three';
import {canopyBossView} from '../src/engine/canopyBossView';
import {CanopyBoss,court,pad,startPoint,type BossStep} from '../src/game/canopyBoss';
import {newEconomy} from '../src/game/coinEconomy';
import {changeKit,emptyKit,equipForBoss,moduleIds,parseKit,profile,type BossLoadout} from '../src/game/explorerKit';
import {initialGame,importBackup,makeBackup} from '../src/game/gameState';

const idle={x:0,z:0};
function fight(step:BossStep,opts:Partial<BossLoadout>){
  return new CanopyBoss(step,false,{technique:'dash',gear:null,skill:null,extraTime:0,...opts});
}
function reach(b:CanopyBoss,phase:CanopyBoss['phase'],p={...startPoint}){
  for(let i=0;i<300&&b.phase!==phase;i++)b.tick(.05,p);
  expect(b.phase).toBe(phase);
}
it('dashes once per turn in the selected direction, clamped to the deck',()=>{
  const p={...startPoint},b=fight('sweep',{});
  expect(b.useTechnique(p,idle)).toBe(false);
  b.begin(p);expect(b.useTechnique(p,idle)).toBe(true);
  b.tick(.1,p);expect(p.x).toBeCloseTo(startPoint.x-1.6);
  expect(b.useTechnique(p,idle)).toBe(false);
  reach(b,'opening',p);expect(b.safe(p)).toBe(true);
  expect(b.canUse).toBe(false);
  reach(b,'warning',p);expect(b.useTechnique(p,{x:-1,z:0})).toBe(true);
  b.tick(.2,p);expect(p.x).toBe(court.minX);
  expect(b.safe(p)).toBe(false);
});
it('targets the fan or escapes pods when dashing without directional input',()=>{
  for(const step of ['fans','storm'] as const){
    const b=fight(step,{}),p={...startPoint};
    b.begin(p);
    if(step==='storm'){b.protect();reach(b,'opening');reach(b,'warning');expect(b.pattern).toBe('pods');}
    expect(b.useTechnique(p,idle)).toBe(true);
    reach(b,'opening',p);expect(b.result).toBe('safe');
  }
});
it('stops at a nearby fan instead of overshooting the safe circle',()=>{
  const b=fight('fans',{}),p={...b.fan,x:b.fan.x+.25};
  b.begin(p);b.useTechnique(p,idle);b.tick(.2,p);
  expect(p.x).toBeCloseTo(b.fan.x);expect(b.safe(p)).toBe(true);
});
it('slows the boss clock for three real seconds, including on a partial frame',()=>{
  const b=fight('fans',{technique:'focus',skill:'alert'});
  b.begin(startPoint);expect(b.useTechnique(startPoint,idle)).toBe(true);
  for(let i=0;i<16;i++)b.tick(.19,startPoint);
  expect(b.elapsed).toBeCloseTo(3*.45+.04);expect(b.focusLeft).toBe(0);
  reach(b,'recover');reach(b,'warning');expect(b.canUse).toBe(false);
});
it('interrupts once per phase, still requires the lit fan and stacks time bonuses',()=>{
  const b=fight('fans',{gear:'bloom',technique:'gust',skill:'alert',extraTime:.3});
  b.begin(startPoint);expect(b.duration).toBeCloseTo(3.75);
  reach(b,'strike');expect(b.useTechnique(startPoint,idle)).toBe(true);
  expect(b.duration).toBeCloseTo(5.4);expect(b.counter(startPoint)).toBe(false);
  expect(b.counter(b.fan)).toBe(true);reach(b,'warning');
  expect(b.canUse).toBe(false);expect(b.counters).toBe(1);
});
it('prioritizes a manual block and only recharges on a timely manual counter',()=>{
  const b=fight('sweep',{gear:'aurora',skill:'echo',technique:'gust'});
  b.begin(startPoint);b.protect();expect(b.canUse).toBe(false);
  reach(b,'opening');expect(b.autoGuard).toBe(true);
  b.counter(startPoint);expect(b.echoed).toBe(true);
  reach(b,'warning');expect(b.canShield).toBe(true);
  reach(b,'opening');expect(b.result).toBe('aurora');expect(b.autoGuard).toBe(false);
  reach(b,'warning');b.protect();reach(b,'opening');reach(b,'warning');
  expect(b.canShield).toBe(false);reach(b,'recover');expect(b.health).toBe(2);
});
it('heals only once after losing health and evading, up to the crystal limit',()=>{
  const b=fight('sweep',{gear:'crystal',skill:'mend'});
  b.begin(startPoint);reach(b,'opening',pad(-1));expect(b.healed).toBe(false);
  for(const hp of [4,3]){
    reach(b,'warning');reach(b,'recover');reach(b,'warning');reach(b,'opening',pad(-1));
    expect(b.health).toBe(hp);expect(b.justHealed).toBe(hp===4);
  }
});
it('applies the lens to all three footprints',()=>{
  for(const gear of [null,'lens'] as const){
    const b=fight('storm',{gear}),f=fight('fans',{gear});
    b.begin(startPoint);f.begin(startPoint);
    expect(b.safe({...startPoint,x:startPoint.x-1})).toBe(!!gear);
    expect(f.safe({...f.fan,x:f.fan.x+2})).toBe(!!gear);
    reach(b,'recover');reach(b,'warning');
    expect(b.safe({...startPoint,z:startPoint.z+1.5})).toBe(!!gear);
  }
});
it('replaces companion models without keeping unused objects in the arena',()=>{
  const scene=new Scene(),view=canopyBossView(scene);
  for(const gear of [...moduleIds,null]){
    const b=fight('storm',{gear});b.begin(startPoint);
    view.draw(b,startPoint,.05,true);view.draw(b,startPoint,.05,false);
    for(const id of moduleIds)expect(!!scene.getObjectByName('companion-'+id)).toBe(id===gear);
  }
  view.dispose();expect(scene.children).toHaveLength(0);
});
it('derives Gust only from the first campaign clear, including legacy backups',()=>{
  const g=initialGame();g.economy=newEconomy();
  const done={route:'tanah',step:'complete',wind:{prediction:'timur',observed:'timur',revised:false}} as const;
  g.expedition.canopy={solo:done};g.fieldNotes.kit=emptyKit();
  const before=profile(g.expedition,g.fieldNotes),old=makeBackup(g);
  expect(before.loadout.technique).toBe('dash');
  for(const option of [{technique:'gust'},{gear:'lens'},{skill:'alert'}] as const)
    expect(equipForBoss(before,{...before.loadout,...option})).toBeNull();
  for(const technique of ['gust','bad','constructor',null])
    expect(()=>parseKit({...emptyKit(),technique},[],g.expedition)).toThrow();
  g.expedition.canopy={campaign:done,solo:done};
  const p=profile(g.expedition,g.fieldNotes);
  expect(p.gustUnlocked).toBe(true);
  g.fieldNotes.kit=changeKit(p,{kind:'technique',id:'gust'})!;
  const unlocked=makeBackup(g);
  let merged=initialGame();
  for(const save of [old,unlocked,unlocked,old])merged=importBackup(save,merged).game;
  expect(profile(merged.expedition,merged.fieldNotes)).toMatchObject({gustUnlocked:true,xp:100,alloy:0,loadout:{technique:'gust'}});
  expect(merged.economy).toEqual(g.economy);
});
