import {it,expect} from 'vitest';
import {canDampen,exposed,parseRidge,startEcho,tickEcho} from '../src/game/resonance';
import {initialGame,importBackup,makeBackup} from '../src/game/gameState';
import {explorerStats} from '../src/game/trainingArena';
import {liftPosition} from '../src/engine/cliffLift';
import {geoNavigation} from '../src/data/geoparkRegion';
import {walkable} from '../src/engine/navigation';

it('retains each chamber and earlier chapters through repeated and older imports',()=>{
  const game=initialGame();
  game.expedition.estuary={A06:3};
  const previous=makeBackup(game),progress=makeBackup(game),boss=makeBackup(game);
  progress.expedition={version:1,checkpoint:'new',ridge:{A07:2,A08:3,A09:1}};
  boss.expedition={version:1,checkpoint:'new',ridge:{A09:3}};
  let current=game;
  for(const backup of [progress,boss,previous,progress,boss]) current=importBackup(backup,current).game;
  expect(current.expedition.ridge).toEqual({A07:2,A08:3,A09:3});
  expect(explorerStats(current.expedition).xp).toBe(400);
  for(const invalid of [{A07:3},{A09:-1},{A08:.5},{A09:'3'},{A10:1},[]]) expect(()=>parseRidge(invalid)).toThrow();
});
it('echoes require both a stable ledge and an open core, with a recoverable failure',()=>{
  for(const room of [0,1,2]) {
    const e=startEcho(room,false);
    expect(canDampen(e)).toBe(false);
    for(let round=0;round<3;round++) {
      e.lane=[0,1,2].find(i=>exposed(e,i))!;
      for(let i=0;i<50&&e.phase==='warning';i++) tickEcho(e,.1);
      expect(e.hearts).toBe(2-round);
      if(e.hearts===0) break;
      for(let i=0;i<6;i++) tickEcho(e,.1);
      expect(canDampen(e)).toBe(false);
      e.lane=[0,1,2].find(i=>!exposed(e,i))!;
      expect(canDampen(e)).toBe(true);
      for(let i=0;i<30 && e.phase==='open';i++) tickEcho(e,.1);
    }
    expect(canDampen(e)).toBe(false);
  }
});
it('lift connects walkable terminals and clears the models above the trail',()=>{
  for(const t of [0,1]) expect(walkable(liftPosition(t),geoNavigation())).toBe(true);
  expect(liftPosition(.5).y).toBeGreaterThan(4);
});
