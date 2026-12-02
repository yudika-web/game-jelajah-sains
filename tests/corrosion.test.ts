import { expect, test } from 'vitest';
import { corrosionDays, corrosionFactors, corrosionPlaces, referenceCoupon, type CorrosionFactor } from '../src/data/corrosionContent';
import { workshopNavigation } from '../src/data/workshopRegion';
import { findPath } from '../src/engine/navigation';
import { newEconomy, reconcileCoins } from '../src/game/coinEconomy';
import { importBackup, initialGame, makeBackup } from '../src/game/gameState';
import {
  comparisonCoupon, corrosionCount, corrosionTransition, designIssue, fasterCoupon, initialCorrosion,
  parseCorrosion, rustCoverage, rustRate, type CorrosionEvent, type CorrosionProgress,
} from '../src/game/corrosionMission';

const send = (p: CorrosionProgress, e: CorrosionEvent) => corrosionTransition(p, e).progress;
const prepared = () => send(send(initialCorrosion(), { type: 'accept' }), { type: 'read' });

function design(p: CorrosionProgress, factor: CorrosionFactor) {
  p = send(p, { type: 'factor', factor });
  const coupon = comparisonCoupon(factor);
  return corrosionFactors.reduce((next, id) => send(next, { type: 'adjust', factor: id, value: coupon[id] }), p);
}

function grow(p: CorrosionProgress) {
  const { id } = p.trial!;
  for (let day = p.trial!.day; day < corrosionDays; day++) p = send(p, { type: 'step', id, day });
  return p;
}

test('M18 rejects zero, multiple, and mismatched factors before starting and accepts a repaired design', () => {
  const p = send(prepared(), { type: 'factor', factor: 'salt' });
  expect(send(p, { type: 'start', revision: p.revision })).toBe(p);
  const wrong = send(p, { type: 'adjust', factor: 'coating', value: true });
  expect(designIssue(wrong.plan)).toContain('pelapis');
  expect(send(wrong, { type: 'start', revision: wrong.revision })).toBe(wrong);
  const multiple = send(wrong, { type: 'adjust', factor: 'salt', value: true });
  expect(designIssue(multiple.plan)).toContain('Lebih dari satu');
  expect(send(multiple, { type: 'start', revision: multiple.revision })).toBe(multiple);
  const fixed = send(multiple, { type: 'adjust', factor: 'coating', value: false });
  expect(send(fixed, { type: 'start', revision: multiple.revision })).toBe(fixed);
  const active = send(fixed, { type: 'start', revision: fixed.revision });
  expect(active.trial?.day).toBe(0);
  expect(send(active, { type: 'start', revision: fixed.revision })).toBe(active);
});

test('M18 computes equal-duration surface coverage and rates for all three pairs', () => {
  expect(rustRate(referenceCoupon)).toBe(4);
  expect(Array.from({ length: 4 }, (_, day) => rustCoverage(referenceCoupon, day))).toEqual([0, 4, 8, 12]);
  expect(Array.from({ length: 4 }, (_, day) => rustCoverage(comparisonCoupon('salt'), day))).toEqual([0, 9, 18, 27]);
  expect(rustRate(comparisonCoupon('salt'))).toBe(9);
  expect(rustRate(comparisonCoupon('water'))).toBe(0);
  expect(rustRate(comparisonCoupon('coating'))).toBe(0);
  expect(corrosionFactors.map(f => fasterCoupon(comparisonCoupon(f)))).toEqual(['A', 'B', 'A']);
});

test('M18 resumes and clears stale results on redesign while retaining saved pairs', () => {
  const plan = design(prepared(), 'salt');
  const active = send(plan, { type: 'start', revision: plan.revision });
  const id = active.trial!.id;
  const stepped = send(active, { type: 'step', id, day: 0 });
  expect(send(stepped, { type: 'step', id, day: 0 })).toBe(stepped);
  expect(parseCorrosion(stepped)).toEqual(stepped);
  expect(send(stepped, { type: 'record', id, observation: 'spots', faster: 'B' })).toBe(stepped);
  const full = grow(parseCorrosion(stepped));
  expect(send(full, { type: 'record', id, observation: 'spots', faster: 'A' })).toBe(full);
  const recorded = send(full, { type: 'record', id, observation: 'spots', faster: 'B' });
  expect(corrosionCount(recorded)).toBe(1);
  expect(send(recorded, { type: 'record', id, observation: 'spots', faster: 'B' })).toBe(recorded);
  const reset = send(recorded, { type: 'reset', id });
  expect(reset.trial).toBeNull();
  expect(reset.comparisons).toEqual(recorded.comparisons);
  const nextPlan = design(reset, 'coating');
  const next = send(nextPlan, { type: 'start', revision: nextPlan.revision });
  expect(send(next, { type: 'step', id, day: 0 })).toBe(next);
  expect(() => parseCorrosion({ ...next, plan: { ...next.plan, coupon: { ...next.plan.coupon, salt: true } } })).toThrow('M18');
});

test('M18 requires two forms of evidence and one conclusion, with a single reward and v31 import', () => {
  const plan = design(prepared(), 'water');
  const full = grow(send(plan, { type: 'start', revision: plan.revision }));
  const measured = send(full, { type: 'record', id: full.trial!.id, observation: 'spots', faster: 'A' });
  const finish = { type: 'finish', rust: 'new', bubbles: 'gas' } as const;
  expect(send(measured, finish)).toBe(measured);
  const observed = send(measured, { type: 'demo' });
  expect(send(observed, { type: 'demoRecord', observation: 'both' })).toBe(observed);
  const read = send(observed, { type: 'demoRecord', observation: 'bubbles' });
  expect(send(read, { ...finish, bubbles: 'identify' })).toBe(read);
  const complete = send(read, finish);
  expect(send(complete, finish)).toBe(complete);
  expect(complete.reward).toBe(100);
  const game = { ...initialGame(), M18: complete };
  const { economy, grants } = reconcileCoins(newEconomy(), game, 'mission-completion');
  expect(grants.map(grant => grant.missionId)).toEqual(['M18']);
  expect(reconcileCoins(economy, game, 'mission-completion').grants).toHaveLength(0);
  const backup = makeBackup({ ...game, economy });
  expect(backup.version).toBe(38);
  expect(importBackup(backup, initialGame()).game.M18).toEqual(complete);
  const blank = makeBackup(initialGame());
  const { M18: omitted, ...missions } = blank.missions;
  expect(importBackup({ ...blank, version: 31, missions }, { ...game, economy }).game.M18).toEqual(complete);
});

test('M18 locations support safe approaches in W06', () => {
  let from = { x: 0, z: 8 };
  for (const place of corrosionPlaces) {
    const to = { x: place.x, z: place.z + 1.4 };
    expect(findPath(from, to, workshopNavigation).length, place.id).toBeGreaterThan(0);
    from = to;
  }
});
