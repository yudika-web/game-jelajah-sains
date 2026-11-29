import { expect, test } from 'vitest';
import { genotypes, seedsPlaces, seedsSteps, type SeedsEpisode } from '../src/data/seedsContent';
import { regions } from '../src/data/regions';
import { findPath } from '../src/engine/navigation';
import { newEconomy, reconcileCoins } from '../src/game/coinEconomy';
import { importBackup, initialGame, makeBackup } from '../src/game/gameState';
import {
  doughReading, initialSeeds, parseSeeds, punnett, purpleChance, sampleOffspring, seedsTransition,
  type SeedsEvent, type SeedsProgress,
} from '../src/game/seedsMission';

const send = (p: SeedsProgress, e: SeedsEvent) => seedsTransition(p, e).progress;
const ready = () => send(send(initialSeeds(), { type: 'accept' }), { type: 'read' });

function paired() {
  const a = send(ready(), { type: 'parent', slot: 0, genotype: 'Pp' });
  return send(a, { type: 'parent', slot: 1, genotype: 'Pp' });
}

function start(p: SeedsProgress, episode: SeedsEpisode) {
  return send(p, { type: 'start', episode, revision: p[episode].revision });
}

function advance(p: SeedsProgress, episode: SeedsEpisode) {
  const { id, step } = p[episode].trial!;
  for (let next = step; next < seedsSteps; next++) p = send(p, { type: 'step', episode, id, step: next });
  return p;
}

function finish(p: SeedsProgress, episode: SeedsEpisode, reasoning = episode === 'seed' ? 'sampling' : 'yeastGas') {
  return send(p, { type: 'finish', episode, id: p[episode].trial!.id, reasoning });
}

test('M19 computes all single-gene probabilities and reproduces the same finite sample', () => {
  const expected = [[100, 100, 100], [100, 75, 50], [100, 50, 0]];
  expect(genotypes.map(a => genotypes.map(b => purpleChance([a, b])))).toEqual(expected);
  expect(punnett(['Pp', 'Pp'])).toEqual(['PP', 'Pp', 'Pp', 'pp']);
  const rounds = sampleOffspring(['Pp', 'Pp'], 3);
  expect(rounds.map(row => row.length)).toEqual([8, 8, 8]);
  expect(rounds.flat().filter(g => g !== 'pp')).toHaveLength(21);
  expect(sampleOffspring(['Pp', 'Pp'], 3)).toEqual(rounds);
  expect(sampleOffspring(['Pp', 'Pp'], 2)).toEqual(rounds.slice(0, 2));
  expect(sampleOffspring(['pp', 'pp'], 3).flat().every(g => g === 'pp')).toBe(true);
});

test('M19 gates prediction and blocks duplicate, stale and premature evidence', () => {
  const p = paired();
  expect(start(p, 'seed')).toBe(p);
  expect(send(p, { type: 'predict', value: 50 })).toBe(p);
  const active = start(send(p, { type: 'predict', value: 75 }), 'seed');
  const id = active.seed.trial!.id;
  const step = { type: 'step', episode: 'seed', id, step: 0 } as const;
  const sampled = send(active, step);
  expect(send(sampled, step)).toBe(sampled);
  expect(finish(sampled, 'seed')).toBe(sampled);
  expect(parseSeeds(sampled)).toEqual(sampled);
  const reset = send(sampled, { type: 'reset', episode: 'seed', id });
  expect(reset.seed.prediction).toBe(75);
  expect(start(reset, 'seed').seed.trial?.id).toBeGreaterThan(id);
  const changed = send(sampled, { type: 'parent', slot: 1, genotype: 'pp' });
  expect(changed.seed).toMatchObject({ prediction: null, trial: null });
  expect(send(changed, step)).toBe(changed);
});

test('M19 accepts a fermentation control with the same simulated conditions and updates indicators', () => {
  const p = send(ready(), { type: 'comparator', comparator: 'differentWarmth' });
  expect(start(p, 'ferment')).toBe(p);
  const valid = send(p, { type: 'comparator', comparator: 'noYeast' });
  const active = start(valid, 'ferment');
  expect(doughReading(0)).toEqual({ minutes: 0, yeast: { doughMl: 100, gasMl: 0 }, control: { doughMl: 100, gasMl: 0 } });
  expect(doughReading(3)).toMatchObject({ minutes: 45, yeast: { doughMl: 133, gasMl: 66 }, control: { doughMl: 100, gasMl: 0 } });
  const grown = advance(active, 'ferment');
  expect(finish(grown, 'ferment', 'time')).toBe(grown);
  const completed = finish(grown, 'ferment');
  expect(completed.ferment.done).toBe(true);
  expect(completed.seed.done).toBe(false);
  expect(completed.reward).toBe(0);
  expect(() => parseSeeds({ ...completed, ferment: { ...completed.ferment, comparator: 'differentPortion' } })).toThrow('M19');
});

test('M19 completes after both independent proofs and preserves the single reward and v32 imports', () => {
  let p = send(paired(), { type: 'predict', value: 75 });
  p = finish(advance(start(p, 'seed'), 'seed'), 'seed');
  expect(p.seed.done).toBe(true);
  expect(p.ferment.done).toBe(false);
  const economy = newEconomy();
  const game = { ...initialGame(), M19: p };
  expect(reconcileCoins(economy, game, 'mission-completion').grants).toHaveLength(0);
  p = send(p, { type: 'comparator', comparator: 'noYeast' });
  const complete = finish(advance(start(p, 'ferment'), 'ferment'), 'ferment');
  expect(finish(complete, 'ferment')).toBe(complete);
  const final = { ...game, M19: complete };
  const rewarded = reconcileCoins(economy, final, 'mission-completion');
  expect(complete.reward).toBe(100);
  expect(rewarded.grants.map(grant => grant.missionId)).toEqual(['M19']);
  expect(reconcileCoins(rewarded.economy, final, 'mission-completion').grants).toHaveLength(0);
  const backup = makeBackup({ ...final, economy: rewarded.economy });
  expect(backup.version).toBe(34);
  expect(importBackup(backup, initialGame()).game.M19).toEqual(complete);
  const blank = makeBackup(initialGame());
  const { M19: omitted, ...missions } = blank.missions;
  expect(importBackup({ ...blank, version: 32, missions }, { ...final, economy: rewarded.economy }).game.M19).toEqual(complete);
});

test('M19 stations are reachable on the normal Garden learning paths', () => {
  const { navigation, spawn } = regions.garden;
  let from = spawn;
  for (const place of seedsPlaces) {
    const to = { x: place.x, z: place.z + 1.4 };
    expect(findPath(from, to, navigation).length, place.id).toBeGreaterThan(0);
    from = to;
  }
});
