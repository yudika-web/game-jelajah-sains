import { expect, test } from 'vitest';
import { forestFoodNodes, forestObservationIds, requiredForestLinks } from '../src/data/forestFood';
import { rimbaNavigation, rimbaPlace } from '../src/data/rimbaRegion';
import { rimbaSpawn } from '../src/data/rimbaTrails';
import { findPath } from '../src/engine/navigation';
import { albumTransition } from '../src/game/albumMission';
import { newEconomy, reconcileCoins } from '../src/game/coinEconomy';
import { forestFoodTransition, initialForestFood, parseForestFood, type ForestFoodProgress } from '../src/game/forestFoodMission';
import { importBackup, initialGame, makeBackup } from '../src/game/gameState';

const start = (p: ForestFoodProgress) => forestFoodTransition(p, { type: 'start' });
const decision = { type: 'finish', effect: 'index-lower', evidence: 'larva-stays', action: 'keep-diversity' } as const;

function completeWeb() {
  let p = forestFoodTransition(initialForestFood(), { type: 'accept' });
  p = forestFoodTransition(p, { type: 'read', source: 'log' });
  p = forestFoodTransition(p, { type: 'read', source: 'plot' });
  for (const id of forestObservationIds) p = forestFoodTransition(p, { type: 'observe', id, role: forestFoodNodes[id].role });
  for (const link of requiredForestLinks) p = forestFoodTransition(p, { type: 'link', ...link });
  return p;
}

test('M06 gates the web on field evidence and requires direction, recorded results and a supported conclusion', () => {
  const fresh = forestFoodTransition(initialForestFood(), { type: 'accept' });
  const expected = { type: 'link', from: 'leaves', to: 'hopper' } as const;
  expect(forestFoodTransition(fresh, expected)).toBe(fresh);
  expect(forestFoodTransition(fresh, { type: 'observe', id: 'frog', role: 'consumer' })).toBe(fresh);
  const read = forestFoodTransition(fresh, { type: 'read', source: 'log' });
  expect(forestFoodTransition(read, { type: 'observe', id: 'leaves', role: 'consumer' })).toBe(read);
  const web = completeWeb();
  expect(web.links).toEqual(requiredForestLinks);
  expect(forestFoodTransition(web, { type: 'link', from: 'hopper', to: 'leaves' })).toBe(web);
  expect(forestFoodTransition(web, expected)).toBe(web);
  const initial = start(web);
  expect(forestFoodTransition(initial, { type: 'record' })).toBe(initial);
  expect(forestFoodTransition(initial, decision)).toBe(initial);
  const changed = forestFoodTransition(parseForestFood(initial), { type: 'advance' });
  expect(parseForestFood(changed)).toEqual(changed);
  expect(forestFoodTransition(changed, { type: 'advance' })).toBe(changed);
  const recorded = forestFoodTransition(changed, { type: 'record' });
  expect(recorded.results).toEqual({
    before: { hopper: 12, larva: 8, preyIndex: 20 },
    after: { hopper: 4, larva: 8, preyIndex: 12 },
  });
  expect(forestFoodTransition(recorded, { ...decision, action: 'one-prey' })).toBe(recorded);
  const complete = forestFoodTransition(recorded, decision);
  expect(parseForestFood(complete)).toEqual(complete);
  expect(forestFoodTransition(complete, decision)).toBe(complete);
  expect(() => parseForestFood({ ...complete, history: complete.history.slice(0, -1) })).toThrow('M06');
});

test('M06 preserves M05, Pos Rimba and the single reward on v24 import and v25 re-export', () => {
  const game = initialGame();
  game.M05 = albumTransition(game.M05, { type: 'accept' });
  game.world = { region: 'rimba', activeMission: 'M05' };
  const old = makeBackup(game);
  const { M06: omitted, ...legacyMissions } = old.missions;
  game.M06 = forestFoodTransition(forestFoodTransition(forestFoodTransition(start(completeWeb()), { type: 'advance' }), { type: 'record' }), decision);
  const { economy, grants } = reconcileCoins(newEconomy(), game, 'mission-completion');
  expect(grants.map(receipt => receipt.missionId)).toEqual(['M06']);
  game.economy = economy;
  const restored = importBackup({ ...old, version: 24, missions: legacyMissions }, game).game;
  expect(restored.M06).toEqual(game.M06);
  expect(restored.M05).toEqual(game.M05);
  expect(restored.Rimba).toEqual(game.Rimba);
  expect(reconcileCoins(economy, restored, 'mission-completion').grants).toEqual([]);
  expect(importBackup(makeBackup(restored), initialGame()).game).toEqual(restored);
});

test('M06 field stations connect on the existing walking network', () => {
  let from = rimbaSpawn;
  for (const id of ['damar', 'foodLog', 'foodWatch', 'foodPlot', 'forestResearch'] as const) {
    const place = rimbaPlace(id);
    const to = { x: place.x, z: place.z + 1.4 };
    expect(findPath(from, to, rimbaNavigation()).length, id).toBeGreaterThan(0);
    from = to;
  }
});
