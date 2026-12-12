import {expect,it} from 'vitest';
import {initialGame,makeBackup,importBackup} from '../src/game/gameState';
import {explorerStats} from '../src/game/trainingArena';
import {canLink,energyCost,evaRoutes,linkTarget,newOrbitFight,parseOrbit,reachable,shelter,tickOrbit} from '../src/game/orbit';

it('both EVA routes have a connected set of anchors, without diagonal moves or row wrapping',()=>{
  for(const route of evaRoutes) {
    const seen=new Set([route.from]);
    for(const from of seen) for(let i=0;i<12;i++) if(reachable(from,i,route.blocked)) seen.add(i);
    expect(seen.has(route.to)).toBe(true);
    expect(route.blocked.some(i=>seen.has(i))).toBe(false);
  }
  expect(reachable(3,4,[])).toBe(false);
  expect(reachable(3,6,[])).toBe(false);
});
it('calculates eclipse consumption from running time and selected loads',()=>{
  expect(energyCost(0,new Set([0,1]))).toBe(3);
  expect(energyCost(1,new Set([0,2]))).toBe(1.75);
  expect(energyCost(1,new Set([0,1,2]))).toBe(2.25);
});
it('requires shelter before connecting a different module in each phase',()=>{
  for(const step of [0,1,2]) {
    const f=newOrbitFight(step,false);
    f.position=linkTarget(f);
    expect(canLink(f)).toBe(false);
    for(let i=0;i<42;i++) tickOrbit(f,.1);
    expect(f.hearts).toBe(2);
    expect(canLink(f)).toBe(false);
    f.position=shelter(f);
    for(let i=0;i<45&&f.phase!=='link';i++) tickOrbit(f,.1);
    expect(canLink(f)).toBe(false);
    f.position=linkTarget(f);
    expect(canLink(f)).toBe(true);
  }
});
it('merges legacy saves and independent orbit checkpoints without extra XP',()=>{
  const game=initialGame();
  game.expedition.ridge={A09:3};
  const legacy=makeBackup(game),eva=makeBackup(game),last=makeBackup(game);
  eva.expedition={version:1,checkpoint:'new',orbit:{A10:2,A11:2,A12:1}};
  last.expedition={version:1,checkpoint:'new',orbit:{A12:3}};
  let current=game;
  for(const save of [eva,last,legacy,eva,last]) current=importBackup(save,current).game;
  expect(current.expedition.orbit).toEqual({A10:2,A11:2,A12:3});
  expect(explorerStats(current.expedition).xp).toBe(400);
  for(const bad of [{A12:4},{A10:-1},{A11:1.5},{A12:'3'},[],{A13:1}]) expect(()=>parseOrbit(bad)).toThrow();
});
