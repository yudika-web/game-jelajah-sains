import {expect,test} from 'vitest';
import {healthConclusion,healthEpisodes,healthIds,healthPlaces,type HealthId} from '../src/data/healthContent';
import {findPath} from '../src/engine/navigation';
import {newEconomy,reconcileCoins} from '../src/game/coinEconomy';
import {importBackup,initialGame,makeBackup} from '../src/game/gameState';
import {healthCount,healthTransition,initialHealth,parseHealth,type HealthProgress} from '../src/game/healthMission';

function run(p:HealthProgress,id:HealthId) {
  p=healthTransition(p,{type:'read',episode:id});
  const {tasks,explanation}=healthEpisodes[id];
  for(const task of tasks) p=healthTransition(p,{type:'observe',episode:id,task:task.id,choice:task.answer});
  return healthTransition(p,{type:'explain',episode:id,answer:explanation.answer});
}

test.each(healthIds)('%s records its own model steps and requires its own explanation',(id)=>{
  const baseline=initialHealth(), definition=healthEpisodes[id], first=definition.tasks[0];
  expect(healthTransition(baseline,{type:'observe',episode:id,task:first.id,choice:first.answer})).toBe(baseline);
  const p=healthTransition(baseline,{type:'read',episode:id});
  expect(healthTransition(p,{type:'observe',episode:id,task:first.id,choice:'invalid'})).toBe(p);
  expect(healthTransition(p,{type:'explain',episode:id,answer:definition.explanation.answer})).toBe(p);
  const step=healthTransition(p,{type:'observe',episode:id,task:first.id,choice:first.answer});
  expect(healthTransition(step,{type:'observe',episode:id,task:first.id,choice:first.answer})).toBe(step);
  expect(parseHealth(step)).toEqual(step);
  const finished=run(baseline,id);
  expect(finished.episodes[id].observations).toHaveLength(definition.tasks.length);
  expect(finished.episodes[id].explanation).toBe(definition.explanation.answer);
  for(const other of healthIds.filter(key=>key!==id)) expect(finished.episodes[other]).toEqual(baseline.episodes[other]);
  if(id==='M09-E2') expect(finished.episodes[id].observations.map(row=>row.reading?.perMinute)).toEqual([16,24,32]);
});

test('M09 requires four episodes and the chapter conclusion for one reward and retains progress on v26 import',()=>{
  const bare=makeBackup(initialGame()),{M09:omitted,...missions}=bare.missions;
  const finish={type:'finish',answer:healthConclusion.answer} as const;
  let p=initialHealth();
  for(const id of ['M09-E2','M09-E4','M09-E1'] as const) p=run(p,id);
  expect(healthCount(p)).toBe(3);
  expect(healthTransition(p,finish)).toBe(p);
  expect(reconcileCoins(newEconomy(),{...initialGame(),M09:p},'mission-completion').grants).toEqual([]);
  p=run(p,'M09-E3');
  expect(healthCount(p)).toBe(4);
  expect(healthTransition(p,{type:'finish',answer:'one'})).toBe(p);
  const complete=healthTransition(p,finish);
  expect(healthTransition(complete,finish)).toBe(complete);
  expect(()=>parseHealth({...complete,history:complete.history.slice(0,-1)})).toThrow('M09');
  const game={...initialGame(),M09:complete};
  const {economy,grants}=reconcileCoins(newEconomy(),game,'mission-completion');
  expect(grants.map(receipt=>receipt.missionId)).toEqual(['M09']);
  const restored=importBackup({...bare,version:26,missions},{...game,economy}).game;
  expect(restored.M09).toEqual(complete);
  expect(reconcileCoins(economy,restored,'legacy-reconciliation').grants).toEqual([]);
  expect(importBackup(makeBackup(restored),initialGame()).game).toEqual(restored);
});

test('M09 places and player approaches are reachable on the town walking network',()=>{
  let from={x:-1,z:6};
  for(const place of healthPlaces) {
    const to={x:place.x,z:place.z+1.4};
    expect(findPath(from,to).length,place.id).toBeGreaterThan(0);
    from=to;
  }
});
