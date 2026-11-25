import {expect,test} from 'vitest';
import {liftLoad,liftPlaces,type LiftTool} from '../src/data/liftContent';
import {workshopNavigation} from '../src/data/workshopRegion';
import {findPath} from '../src/engine/navigation';
import {newEconomy,reconcileCoins} from '../src/game/coinEconomy';
import {importBackup,initialGame,makeBackup} from '../src/game/gameState';
import {initialLift,liftReady,liftStepsPerTrial,liftTransition,measureLift,parseLift,type LiftProgress} from '../src/game/liftMission';

const answer={lower:'ramp',work:'same',reason:'longer'};
const prepared=()=>({...initialLift(),accepted:true,read:true});
const begin=(p:LiftProgress,tool:LiftTool)=>liftTransition(liftTransition(p,{type:'choose',tool}),{type:'start'});

function moveToTop(p:LiftProgress) {
  const id=p.trial!.id;
  for(let expectedStep=p.trial!.step;expectedStep<liftStepsPerTrial;expectedStep++) {
    p=liftTransition(p,{type:'advance',id,expectedStep});
  }
  return p;
}

function measure(p:LiftProgress,tool:LiftTool) {
  const top=moveToTop(begin(p,tool));
  return liftTransition(top,{type:'record',id:top.trial!.id});
}

test('M10 compares ideal work on a ramp and movable pulley in SI units',()=>{
  const ramp=measureLift('ramp',4), pulley=measureLift('pulley',4);
  expect(ramp).toEqual({forceN:30,distanceM:4,heightM:1,workJ:120});
  expect(pulley).toEqual({forceN:60,distanceM:2,heightM:1,workJ:120});
  expect(ramp.workJ).toBe(liftLoad.weightN*liftLoad.riseM);
  expect(measureLift('ramp',2)).toEqual({forceN:30,distanceM:2,heightM:.5,workJ:60});
});

test('M10 rejects unrecorded motion, repeated input and work from a stale configuration',()=>{
  const p=begin(prepared(),'ramp'), id=p.trial!.id;
  const first=liftTransition(p,{type:'advance',id,expectedStep:0});
  expect(liftTransition(first,{type:'advance',id,expectedStep:0})).toBe(first);
  expect(liftTransition(first,{type:'record',id})).toBe(first);
  const raised=moveToTop(parseLift(first));
  expect(liftReady(raised)).toBe(false);
  expect(liftTransition(raised,{type:'finish',answer})).toBe(raised);
  const other=begin(raised,'pulley');
  expect(liftTransition(other,{type:'record',id})).toBe(other);
  const back=begin(other,'ramp');
  expect(liftTransition(back,{type:'advance',id,expectedStep:0})).toBe(back);
  expect(back.trial!.step).toBe(0);
  expect(Object.keys(back.records)).toHaveLength(0);
  expect(()=>parseLift({...back,trial:{...back.trial,tool:'pulley'}})).toThrow('M10');
});

test('M10 requires a supported conclusion, earns coins only once and round-trips older saves',()=>{
  const p=measure(measure(prepared(),'pulley'),'ramp');
  expect(liftReady(p)).toBe(true);
  expect(liftTransition(p,{type:'finish',answer:{...answer,work:'less'}})).toBe(p);
  const complete=liftTransition(p,{type:'finish',answer});
  expect(complete.completed).toBe(true);
  expect(liftTransition(complete,{type:'finish',answer})).toBe(complete);
  expect(()=>parseLift({...complete,records:{...complete.records,ramp:{...complete.records.ramp,forceN:31}}})).toThrow('M10');
  const blank=makeBackup(initialGame()),{M10:omitted,...missions}=blank.missions;
  const game={...initialGame(),M10:complete};
  const {economy,grants}=reconcileCoins(newEconomy(),game,'mission-completion');
  expect(grants.map(grant=>grant.missionId)).toEqual(['M10']);
  const restored=importBackup({...blank,version:27,missions},{...game,economy}).game;
  expect(restored.M10).toEqual(complete);
  expect(reconcileCoins(economy,restored,'legacy-reconciliation').grants).toEqual([]);
  expect(importBackup(makeBackup(restored),initialGame()).game).toEqual(restored);
});

test('M10 model and book preserve safe walking approaches in the workshop',()=>{
  let from={x:0,z:8};
  for(const place of liftPlaces) {
    const to={x:place.x,z:place.z+1.4};
    expect(findPath(from,to,workshopNavigation).length,place.id).toBeGreaterThan(0);
    from=to;
  }
});
