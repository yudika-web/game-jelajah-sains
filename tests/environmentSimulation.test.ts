import { expect, test } from 'vitest';
import { displayEnvironmentValue, environmentIds, environmentLimit, environmentScenarios, type EnvironmentAction, type EnvironmentId } from '../src/data/environmentScenarios';
import { regions } from '../src/data/regions';
import { findPath } from '../src/engine/navigation';
import { importBackup, initialGame, makeBackup } from '../src/game/gameState';
import {
  environmentReading, environmentTransition, initialEnvironment, parseEnvironment, previewEnvironment, storedValue,
  type EnvironmentProgress,
} from '../src/game/environmentSimulation';
import { observedGarden } from './helpers/garden';
import { measuredIrrigation } from './helpers/irrigation';
import { suppliedEnergy } from './helpers/energy';

function start(p: EnvironmentProgress, id: EnvironmentId, origin: 'mission' | 'class' = 'class') {
  return environmentTransition(p, { type: 'start', id, origin, revision: p.revision }).progress;
}
function tick(p: EnvironmentProgress, id: EnvironmentId, action: EnvironmentAction) {
  return environmentTransition(p, { type: 'tick', id, action, revision: p.revision }).progress;
}

test('environment balances volume, water height and battery in their documented units', () => {
  expect(environmentReading('gardenWater', 250, 'baseline').stored).toBe(100);
  expect(environmentReading('gardenWater', 250, 'intervene').stored).toBe(400);
  expect(environmentReading('runoff', 20000, 'baseline').stored).toBe(24000);
  expect(displayEnvironmentValue('runoff', environmentReading('runoff', 20000, 'intervene').stored)).toBe(16);
  expect(displayEnvironmentValue('energySupply', environmentReading('energySupply', 2000, 'baseline').stored)).toBe(0);
  expect(displayEnvironmentValue('energySupply', environmentReading('energySupply', 2000, 'intervene').stored)).toBe(2);
  expect(environmentReading('energySupply', 0, 'baseline').unmet).toBe(2000);
  for (const id of environmentIds) {
    for (const start of [0, environmentScenarios[id].initial, environmentScenarios[id].capacity]) {
      for (const action of ['baseline', 'intervene'] as const) {
        const reading = environmentReading(id, start, action);
        expect(start + reading.input).toBe(reading.stored + reading.released + reading.excess);
        expect(reading.stored).toBeGreaterThanOrEqual(0);
        expect(reading.stored).toBeLessThanOrEqual(environmentScenarios[id].capacity);
      }
    }
  }
});

test('preview leaves no record, both launch origins work and duplicate interval inputs are rejected', () => {
  const p = start(start(initialEnvironment(), 'gardenWater', 'mission'), 'runoff');
  const run = p.runs.gardenWater!;
  expect(run.origin).toBe('mission');
  expect(p.runs.runoff?.origin).toBe('class');
  expect(previewEnvironment('gardenWater', run, 'intervene')).toMatchObject({ minutes: 60, stored: 400 });
  expect(run.history).toEqual([]);
  const event = { type: 'tick', id: 'gardenWater', action: 'intervene', revision: p.revision } as const;
  const next = environmentTransition(p, event).progress;
  expect(next.runs.runoff).toEqual(p.runs.runoff);
  expect(environmentTransition(next, event).progress).toBe(next);
  expect(storedValue('gardenWater', next.runs.gardenWater)).toBe(400);
});

test('reset restores a single scenario and replay validates recorded actions, minutes and results', () => {
  let p = start(initialEnvironment(), 'gardenWater');
  for (let i = 0; i < environmentLimit; i++) p = tick(p, 'gardenWater', 'intervene');
  expect(tick(p, 'gardenWater', 'baseline')).toBe(p);
  p = tick(start(p, 'energySupply'), 'energySupply', 'baseline');
  expect(parseEnvironment(p)).toEqual(p);
  const changed = structuredClone(p);
  changed.runs.gardenWater!.history[0].minutes = 30;
  expect(() => parseEnvironment(changed)).toThrow('simulasi lingkungan');
  const reset = environmentTransition(p, { type: 'reset', id: 'gardenWater', revision: p.revision }).progress;
  expect(storedValue('gardenWater', reset.runs.gardenWater)).toBe(250);
  expect(reset.runs.gardenWater?.history).toEqual([]);
  expect(reset.runs.energySupply).toEqual(p.runs.energySupply);
});

test('environment round-trips in v34 and old v33 imports preserve active scenario and legacy mission evidence', () => {
  const p = tick(start(initialEnvironment(), 'runoff'), 'runoff', 'intervene');
  const game = { ...initialGame(), environment: p, M14: observedGarden(2), S15: measuredIrrigation(true), M17E3: suppliedEnergy() };
  const backup = makeBackup(game);
  expect(backup.version).toBe(36);
  expect(importBackup(backup, initialGame()).game).toEqual(game);
  const { environment: omitted, ...old } = backup;
  const restored = importBackup({ ...old, version: 33 }, { ...game, M14: initialGame().M14 }).game;
  expect(restored.environment).toEqual(p);
  expect(restored.M14).toEqual(game.M14);
  expect(restored.S15).toEqual(game.S15);
  expect(restored.M17E3).toEqual(game.M17E3);
});

test('3D stations have walkable learning approaches in their regions', () => {
  for (const id of environmentIds) {
    const { place, region } = environmentScenarios[id];
    const { spawn, navigation } = regions[region];
    expect(findPath(spawn, { x: place.x, z: place.z + 1.4 }, navigation).length, place.id).toBeGreaterThan(0);
  }
});
