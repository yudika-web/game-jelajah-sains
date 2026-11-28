import { expect, test } from 'vitest';
import {
  particleIds, particleSamples, separationMethodIds, separationPlaces, separationSampleIds, separationSamples,
  type SeparationMethod, type SeparationSample,
} from '../src/data/separationContent';
import { workshopNavigation } from '../src/data/workshopRegion';
import { findPath } from '../src/engine/navigation';
import { newEconomy, reconcileCoins } from '../src/game/coinEconomy';
import { importBackup, initialGame, makeBackup } from '../src/game/gameState';
import {
  initialSeparation, parseSeparation, particlesReady, reachesSeparationGoal, separationCount,
  separationTransition, simulateSeparation, turbidityIndex, type SeparationEvent, type SeparationProgress,
} from '../src/game/separationMission';

const send = (p: SeparationProgress, e: SeparationEvent) => separationTransition(p, e).progress;
const introduced = () => send(send(initialSeparation(), { type: 'accept' }), { type: 'read' });
const prepared = () => particleIds.reduce((p, id) => send(p, { type: 'classify', particle: id, kind: particleSamples[id].kind }), introduced());
const correct = { clarify: 'dissolved', recover: 'vapor', indicator: 'model' };

function run(p: SeparationProgress, sample: SeparationSample, method: SeparationMethod) {
  p = send(p, { type: 'sample', sample });
  p = send(p, { type: 'method', method });
  return send(p, { type: 'run', serial: p.serial, sample, method });
}

function record(p: SeparationProgress) {
  return send(p, { type: 'record', id: p.trial!.id });
}

test('M12 distinguishes O₂ as an element, H₂O as a compound, and two substances as a mixture', () => {
  const p = introduced();
  expect(send(p, { type: 'sample', sample: 'sandAndSalt' })).toBe(p);
  expect(send(p, { type: 'classify', particle: 'oxygen', kind: 'compound' })).toBe(p);
  expect(particleSamples.helium.kind).toBe('element');
  expect(particleSamples.oxygen.kind).toBe('element');
  expect(particleSamples.water.kind).toBe('compound');
  expect(particleSamples.waterOxygen.kind).toBe('mixture');
  const second = send(p, { type: 'classify', particle: 'oxygen', kind: 'element' });
  expect(send(second, { type: 'classify', particle: 'oxygen', kind: 'element' })).toBe(second);
  expect(particlesReady(p)).toBe(false);
  expect(particlesReady(prepared())).toBe(true);
});

test('M12 accounts for water, salt and coarse sand across methods', () => {
  for (const sample of separationSampleIds) {
    for (const method of separationMethodIds) {
      const inSample = separationSamples[sample];
      const r = simulateSeparation(sample, method);
      expect(r.waterG + r.vaporG).toBe(inSample.waterG);
      expect(r.dissolvedSaltG + r.solidSaltG).toBe(inSample.saltG);
      expect(r.suspendedSandG + r.collectedSandG).toBe(inSample.sandG);
      expect(reachesSeparationGoal(sample, r)).toBe(sample === 'saltwater' ? method === 'evaporate' : method !== 'evaporate');
    }
  }
  const r = simulateSeparation('sandAndSalt', 'filter');
  expect(r).toEqual({ waterG: 100, suspendedSandG: 0, dissolvedSaltG: 4, collectedSandG: 8, solidSaltG: 0, vaporG: 0 });
  expect(turbidityIndex(8)).toBe(80);
  expect(turbidityIndex(r.suspendedSandG)).toBe(0);
  expect(simulateSeparation('saltwater', 'evaporate')).toMatchObject({ solidSaltG: 4, vaporG: 100, waterG: 0, dissolvedSaltG: 0 });
});

test('M12 rejects wrong, duplicate and stale results, and reopens an unrecorded trial', () => {
  const wrong = run(prepared(), 'sandAndSalt', 'evaporate');
  expect(record(wrong)).toBe(wrong);
  const old = wrong.trial!;
  const changed = send(wrong, { type: 'method', method: 'settle' });
  expect(changed.trial).toBeNull();
  expect(send(changed, { type: 'record', id: old.id })).toBe(changed);
  expect(send(changed, { type: 'run', serial: changed.serial, sample: old.sample, method: old.method })).toBe(changed);
  const tested = run(changed, 'sandAndSalt', 'settle');
  expect(send(tested, { type: 'run', serial: changed.serial, sample: 'sandAndSalt', method: 'settle' })).toBe(tested);
  const read = record(parseSeparation(tested));
  expect(separationCount(read)).toBe(1);
  expect(record(read)).toBe(read);
  expect(send(read, { type: 'reset', id: read.trial!.id }).records).toEqual(read.records);
  expect(send(read, { type: 'finish', answer: correct })).toBe(read);
  expect(() => parseSeparation({ ...read, trial: { ...read.trial, method: 'evaporate' } })).toThrow('M12');
});

test('M12 awards once after two accepted trials and survives the v29 import path', () => {
  let p = record(run(prepared(), 'sandAndSalt', 'filter'));
  p = record(run(p, 'saltwater', 'evaporate'));
  expect(separationCount(p)).toBe(2);
  expect(send(p, { type: 'finish', answer: { ...correct, indicator: 'pure' } })).toBe(p);
  const complete = send(p, { type: 'finish', answer: correct });
  expect(complete.reward).toBe(100);
  expect(send(complete, { type: 'finish', answer: correct })).toBe(complete);
  const game = { ...initialGame(), M12: complete };
  const { economy, grants } = reconcileCoins(newEconomy(), game, 'mission-completion');
  expect(grants.map(grant => grant.missionId)).toEqual(['M12']);
  const backup = makeBackup({ ...game, economy });
  expect(importBackup(backup, initialGame()).game.M12).toEqual(complete);
  const blank = makeBackup(initialGame());
  const { M12: omitted, ...missions } = blank.missions;
  const imported = importBackup({ ...blank, version: 29, missions }, { ...game, economy }).game;
  expect(imported.M12).toEqual(complete);
  expect(reconcileCoins(economy, imported, 'legacy-reconciliation').grants).toHaveLength(0);
});

test('M12 places are reachable on a standard W06 route', () => {
  let from = { x: 0, z: 8 };
  for (const place of separationPlaces) {
    const to = { x: place.x, z: place.z + 1.4 };
    expect(findPath(from, to, workshopNavigation).length, place.id).toBeGreaterThan(0);
    from = to;
  }
});
