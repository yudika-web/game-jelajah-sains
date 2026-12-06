import { expect,it } from 'vitest';
import { counter, danger, defend, fanLane, goal, newFight, parseCanopyHistory, startCanopy, tickFight, type FightStep } from '../src/game/canopyMission';
import { advanceExpedition, explorerStats } from '../src/game/trainingArena';
import { initialGame, importBackup, makeBackup } from '../src/game/gameState';
import { rimbaNavigation } from '../src/data/rimbaRegion';
import { crossingEntry } from '../src/data/rimbaTrails';
import { findPath, walkable } from '../src/engine/navigation';

it('opens a continuous crossing while preserving the W03 logistics gate',()=>{
  const closed=rimbaNavigation(), opened=rimbaNavigation(false,false,true);
  expect(walkable({x:-68,z:crossingEntry.z},closed)).toBe(false);
  for(let x=-79;x<=-2;x++) expect(walkable({x,z:crossingEntry.z},opened)).toBe(true);
  expect(walkable({x:5,z:-9},opened)).toBe(false);
  const path=findPath(crossingEntry,{x:-2,z:crossingEntry.z},opened);
  expect(path.length).toBeGreaterThan(0);
  expect(path.every(p=>Math.abs(p.z-crossingEntry.z)<1)).toBe(true);
});
it('retains both profiles of A03 and awards campaign XP once through restore and A00 completion',()=>{
  const game=initialGame(), old=makeBackup(game);
  const complete={route:'kanopi',step:'complete',wind:{prediction:'timur',observed:'barat',revised:true}} as const;
  game.expedition.canopy={solo:complete,campaign:startCanopy('tanah')};
  expect(explorerStats(game.expedition).xp).toBe(0);
  const campaign=makeBackup(game);
  campaign.expedition!.canopy!.campaign=complete;
  const won=importBackup(campaign,game).game;
  for(const backup of [old,campaign,makeBackup(game)]) {
    const restored=importBackup(backup,won).game.expedition;
    expect(explorerStats(restored)).toEqual({level:2,xp:100});
    expect(restored.canopy?.solo).toEqual(complete);
    expect(advanceExpedition(restored,'complete').canopy).toEqual(restored.canopy);
    expect(explorerStats(advanceExpedition(restored,'complete')).xp).toBe(200);
  }
  expect(()=>parseCanopyHistory({campaign:{...complete,wind:null}})).toThrow();
  expect(()=>parseCanopyHistory({solo:{...complete,wind:{...complete.wind,observed:'timur'}}})).toThrow();
});
it.each(['drone','sweep','fans','storm'] as FightStep[])('requires a visible opening and the right action for %s',step=>{
  const f=newFight(step,false);
  expect(counter(f,'pulse')).toBe(false);
  for(let i=0;i<650 && f.counters<goal(step);i++) {
    if(step==='fans') f.lane=fanLane(f);
    else if(danger(f,f.lane)) f.lane=([0,1,2] as const).find(l=>!danger(f,l))!;
    tickFight(f,.05);
    if(f.phase==='opening') {
      expect(counter(f,step==='fans'?'pulse':'fan')).toBe(false);
      counter(f,step==='fans'?'fan':'pulse');
      expect(counter(f,step==='fans'?'fan':'pulse')).toBe(false);
    }
  }
  expect(f.counters).toBe(goal(step));expect(f.cells).toBe(3);
});
it('guards a single attack, then stops after three unguarded hits',()=>{
  const f=newFight('drone',false);
  for(let i=0;i<40;i++) tickFight(f,.05);
  defend(f);
  for(let i=0;i<20;i++) tickFight(f,.05);
  expect(f.cells).toBe(3);
  for(let i=0;i<600;i++) tickFight(f,.05);
  expect(f.cells).toBe(0);expect(counter(f,'pulse')).toBe(false);
});
