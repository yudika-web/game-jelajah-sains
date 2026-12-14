import {expect,it} from 'vitest';
import {Scene} from 'three';
import {rimbaNavigation} from '../src/data/rimbaRegion';
import {walkable,findPath} from '../src/engine/navigation';
import {wildView} from '../src/engine/wildView';
import {WildRun,landing,sites,wildArea} from '../src/game/wildRun';
import {wildIds,gateOpen,type WildId} from '../src/game/wildProgress';
import {explorerStats,parseExpedition,initialExpedition} from '../src/game/trainingArena';
import {initialGame,makeBackup,importBackup} from '../src/game/gameState';
import {newEconomy} from '../src/game/coinEconomy';

const base=wildArea(rimbaNavigation());
const make=(clears:WildId[]=[])=>new WildRun(base,clears,{gear:null,skill:null,extraTime:0},'normal');
it('connects all approaches to dry land regardless of the A03 bridge',()=>{
  for(const bridge of [true,false]){
    const area=wildArea(rimbaNavigation(false,false,bridge));
    for(const id of wildIds){
      const start=landing(id),end=landing(id,true);
      for(const p of [start,end,sites[id]])expect(walkable(p,area),JSON.stringify(p)).toBe(true);
      for(const origin of [start,landing('mist')])expect(findPath(origin,end,area).length,id).toBeGreaterThan(0);
    }
  }
});

function until(run:WildRun,p:{x:number,z:number},condition:()=>boolean){
  for(let i=0;i<500&&!condition();i++)run.step(.05,p);
  expect(condition(),run.active+' '+run.current?.phase).toBe(true);
}

it('plays a non-linear route with immediate bonuses, evades both echoes and cleans up',()=>{
  const run=make(),scene=new Scene(),view=wildView(scene);
  for(const id of ['root','pass','mist','crown'] as const){
    expect(run.foes.has('crown')).toBe(id==='crown');
    const p=landing(id,true);
    view.draw(run,p,.05,false,0);
    for(let i=0;i<(id==='crown'?3:2);i++){
      until(run,p,()=>run.current?.phase==='warn');
      expect(run.active).toBe(id);
      if(!i)expect(run.protect()).toBe(true);
      until(run,p,()=>!!run.current?.canPulse);
      expect(run.counter()).toBe(true);
      if(id==='crown'&&i<2){
        until(run,p,()=>run.echoLeft>0);
        view.draw(run,p,.05,false,0);
        const hp=run.current!.health;
        expect(run.protect()).toBe(false);
        expect(run.dash(p,{x:0,z:0})).toBe(true);
        expect(run.dashLeft).toBe(1.65);
        until(run,p,()=>!run.echoLeft);
        expect(run.current!.health).toBe(hp);
        expect(walkable(p,base)).toBe(true);
      }
    }
    expect(run.restore()).toBe(id);
    expect(run.restore()).toBeUndefined();
    view.ignite(id);view.draw(run,p,.05,true,0);
    for(const foe of run.foes.values())expect(foe.bonuses.extraTime).toBe(.6);
  }
  expect(run.foes.size).toBe(0);
  view.dispose();expect(scene.children).toHaveLength(0);
});
it('leaves a single attack active, resets on retreat and grants nothing on defeat',()=>{
  const run=make(),p=landing('mist',true);
  run.step(.05,p);
  expect(run.active).toBe('mist');
  expect(run.dash(p,{x:1,z:0})).toBe(true);
  expect(run.dash(p,{x:1,z:0})).toBe(false);
  Object.assign(p,landing('pass'));
  run.step(.05,p);expect(run.active).toBeUndefined();
  expect(run.dashLeft).toBe(0);
  Object.assign(p,landing('pass',true));
  until(run,p,()=>run.current?.phase==='lost');
  expect(run.restore()).toBeUndefined();expect(run.clears).toEqual([]);
  run.retreat();expect(run.foes.get('pass')!.health).toBe(3);
});
it('counts only unique receipts from both generations of backup and rejects forged unlocks',()=>{
  const g=initialGame();g.economy=newEconomy();
  const old=makeBackup(g);
  g.expedition.wild=[...wildIds];
  const full=makeBackup(g);
  let merged=initialGame();
  for(const backup of [full,old,full])merged=importBackup(backup,merged).game;
  expect(explorerStats(merged.expedition)).toEqual({level:2,xp:150});
  expect(gateOpen(['root','mist'])).toBe(false);
  expect(parseExpedition(initialExpedition())).toEqual(initialExpedition());
  for(const wild of [['mist','mist'],['crown'],['fake'],null,{xp:255}]){
    expect(()=>parseExpedition({...initialExpedition(),wild})).toThrow();
  }
});

it('can jump to any unlocked camp without triggering patrols on the way',()=>{
  const run=make();
  expect(run.travel('crown')).toBeUndefined();
  for(const id of ['pass','mist','root','pass'] as const){
    const pos=run.travel(id)!;
    for(let i=0;i<40;i++)run.step(.05,pos);
    expect(run.active).toBeUndefined();
  }
  run.step(.05,landing('pass',true));
  expect(run.active).toBe('pass');
  expect(run.travel('mist')).toBeUndefined();
});

it('punishes staying in the echo even after a successful shield',()=>{
  const run=make(['mist','root','pass']),p=landing('crown',true);
  until(run,p,()=>run.current?.phase==='warn');
  run.protect();
  until(run,p,()=>!!run.current?.canPulse);
  run.counter();
  until(run,p,()=>run.echoLeft>0);
  until(run,p,()=>!run.echoLeft);
  expect(run.current?.health).toBe(2);
});
