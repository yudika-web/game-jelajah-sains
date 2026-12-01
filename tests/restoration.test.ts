import { expect, test } from 'vitest';
import { restorationIds, restorationIndicators, type RestorationId } from '../src/data/restorationContent';
import { regions, regionOf } from '../src/data/regions';
import { findPath } from '../src/engine/navigation';
import { newEconomy, reconcileCoins } from '../src/game/coinEconomy';
import { importBackup, initialGame, makeBackup } from '../src/game/gameState';
import { environmentTransition, initialEnvironment } from '../src/game/environmentSimulation';
import {
  auditCount, auditValues, initialRestoration, parseRestoration, restorationTransition, withoutInterventions,
  type RestorationEvent, type RestorationProgress,
} from '../src/game/restorationMission';

type Action = RestorationEvent extends infer E ? E extends { revision: number } ? Omit<E, 'revision'> : never : never;
const send = (p: RestorationProgress, e: Action) => restorationTransition(p, { ...e, revision: p.revision }).progress;
const packaged = () => send(initialRestoration(), { type: 'classPack' });

function plan(ids: RestorationId[]) {
  const p = ids.reduce((current, id) => send(current, { type: 'select', id }), packaged());
  return send(p, { type: 'start' });
}

function step(p: RestorationProgress) {
  const { id, history } = p.trial!;
  return send(p, { type: 'step', id, index: history.length });
}

function finish(p: RestorationProgress, priority: RestorationId, reason = priority, limit = 'short') {
  return send(p, { type: 'finish', id: p.trial!.id, priority, reason, limit });
}

test('M20 requires three audit readings and fills missing values from the class package', () => {
  const begin = send(initialRestoration(), { type: 'accept' });
  const partial = send(begin, { type: 'audit', id: 'waste' });
  expect(auditCount(partial)).toBe(1);
  expect(send(partial, { type: 'start' })).toBe(partial);
  expect(send(partial, { type: 'select', id: 'energy' })).toBe(partial);
  const filled = send(partial, { type: 'classPack' });
  expect(auditValues(filled)).toEqual({ waste: 800, water: 250, energy: 2000 });
  expect(filled.audits.waste?.origin).toBe('field');
  expect(filled.audits.water?.origin).toBe('class');
  expect(send(filled, { type: 'classPack' })).toBe(filled);
  expect(() => parseRestoration({ ...plan(['waste', 'water']), audits: partial.audits })).toThrow('M20');
});

test('M20 accepts distinct pairs with partial improvements and requires a supported priority and limitation', () => {
  const waterWaste = step(step(plan(['waste', 'water'])));
  const waterEnergy = step(step(plan(['water', 'energy'])));
  const wasteEnergy = step(step(plan(['waste', 'energy'])));
  expect(waterWaste.trial?.history.map(t => [t.minutes, t.values])).toEqual([
    [60, { waste: 500, water: 400, energy: 0 }], [120, { waste: 200, water: 550, energy: 0 }],
  ]);
  expect(waterWaste.trial?.history[1].energyUnmetMWh).toBe(2000);
  expect(waterEnergy.trial?.history[1].values).toEqual({ waste: 1000, water: 550, energy: 4000 });
  expect(wasteEnergy.trial?.history[1].values).toEqual({ waste: 200, water: 0, energy: 4000 });
  expect(withoutInterventions(auditValues(waterEnergy)!)).toEqual({ waste: 1000, water: 0, energy: 0 });
  expect(finish(waterWaste, 'energy')).toBe(waterWaste);
  expect(finish(waterWaste, 'waste', 'water')).toBe(waterWaste);
  expect(finish(waterWaste, 'waste', 'waste', 'universal')).toBe(waterWaste);
  expect(finish(waterWaste, 'waste').completed).toBe(true);
  expect(finish(waterEnergy, 'energy', 'energy', 'fixed').completed).toBe(true);
  expect(finish(wasteEnergy, 'energy').completed).toBe(true);
});

test('M20 resumes a draft safely, bounds choices, and drops only the active results on retry', () => {
  let p = send(send(packaged(), { type: 'select', id: 'water' }), { type: 'select', id: 'energy' });
  expect(send(p, { type: 'select', id: 'waste' })).toBe(p);
  p = send(p, { type: 'start' });
  const oldStep = { type: 'step', revision: p.revision, id: p.trial!.id, index: 0 } as const;
  const partial = step(p);
  expect(restorationTransition(partial, oldStep).progress).toBe(partial);
  expect(finish(partial, 'energy')).toBe(partial);
  expect(send(partial, { type: 'select', id: 'water' })).toBe(partial);
  expect(parseRestoration(partial)).toEqual(partial);
  const corrupt = structuredClone(partial);
  corrupt.trial!.history[0].values.energy = 9_000;
  expect(() => parseRestoration(corrupt)).toThrow('M20');
  const retry = send(partial, { type: 'retry', id: partial.trial!.id });
  expect(retry.trial).toBeNull();
  expect(retry.audits).toEqual(partial.audits);
  expect(step(send(retry, { type: 'start' })).trial?.history).toEqual(partial.trial?.history);
});

test('M20 awards once after reporting and v34 imports preserve project and preview states', () => {
  const partial = step(step(plan(['waste', 'energy'])));
  const game = { ...initialGame(), M20: partial };
  const economy = newEconomy();
  expect(reconcileCoins(economy, game, 'mission-completion').grants).toHaveLength(0);
  const complete = finish(partial, 'energy');
  expect(finish(complete, 'energy')).toBe(complete);
  const environment = environmentTransition(initialEnvironment(), { type: 'start', id: 'runoff', revision: 0, origin: 'class' }).progress;
  const final = { ...game, M20: complete, environment };
  const awarded = reconcileCoins(economy, final, 'mission-completion');
  expect(awarded.grants.map(g => g.missionId)).toEqual(['M20']);
  expect(reconcileCoins(awarded.economy, final, 'mission-completion').grants).toHaveLength(0);
  const backup = makeBackup({ ...final, economy: awarded.economy });
  expect(backup.version).toBe(36);
  expect(importBackup(backup, initialGame()).game.M20).toEqual(complete);
  const blank = makeBackup({ ...initialGame(), environment });
  const { M20: omitted, ...missions } = blank.missions;
  const restored = importBackup({ ...blank, version: 34, missions }, final).game;
  expect(restored.M20).toEqual(complete);
  expect(restored.environment).toEqual(environment);
});

test('M20 audit locations have safe on-land routes', () => {
  for (const id of restorationIds) {
    const placeId = restorationIndicators[id].place;
    const r = regions[regionOf(placeId)];
    const site = r.places.find(place => place.id === placeId)!;
    expect(findPath(r.spawn, { x: site.x, z: site.z + 1.4 }, r.navigation).length, id).toBeGreaterThan(0);
  }
});
