import { expect, test } from 'vitest';
import { coastalNavigation } from '../src/data/coastalRegion';
import { lighthousePlaces, mirrorLimits, mirrorStep, optics } from '../src/data/lighthouseContent';
import { findPath } from '../src/engine/navigation';
import { newEconomy, reconcileCoins } from '../src/game/coinEconomy';
import { importBackup, initialGame, makeBackup } from '../src/game/gameState';
import {
  initialLighthouse, lighthouseTransition, parseLighthouse, pendulumHalfSteps, pendulumReading, soundReading,
  traceLighthouseBeam, type LighthouseEvent, type LighthouseProgress,
} from '../src/game/lighthouseMission';

const send = (p: LighthouseProgress, e: LighthouseEvent) => lighthouseTransition(p, e).progress;
const prepared = () => send(send(initialLighthouse(), { type: 'accept' }), { type: 'read' });
const conclusion = { period: '1.5', sound: 'B', light: 'reflection' };

function align(p: LighthouseProgress) {
  while (p.mirrorAngle < -30) p = send(p, { type: 'turn', from: p.mirrorAngle, direction: 1 });
  return p;
}

function recordMeasurements(p: LighthouseProgress) {
  for (let from = p.halfSteps; from < pendulumHalfSteps; from++) p = send(p, { type: 'tick', from });
  p = send(p, { type: 'period', seconds: 1.5 });
  p = send(p, { type: 'sound', source: 'A' });
  p = send(p, { type: 'sound', source: 'B' });
  p = align(p);
  return send(p, { type: 'beam', angle: p.mirrorAngle });
}

test('M11 uses complete swings and a common window to measure period and frequencies', () => {
  const initial = initialLighthouse();
  expect(send(initial, { type: 'tick', from: 0 })).toBe(initial);
  const p = prepared();
  const advanced = send(p, { type: 'tick', from: 0 });
  expect(send(advanced, { type: 'tick', from: 0 })).toBe(advanced);
  expect(send(advanced, { type: 'period', seconds: 1.5 })).toBe(advanced);
  expect(pendulumReading(advanced.halfSteps)).toEqual({ elapsedMs: 750, cycles: 0 });
  expect(pendulumReading(pendulumHalfSteps)).toEqual({ elapsedMs: 6000, cycles: 4 });
  const measured = recordMeasurements(parseLighthouse(advanced));
  expect(measured.periodSeconds).toBe(1.5);
  expect(soundReading('A')).toEqual({ cycles: 2, windowMs: 10, frequencyHz: 200 });
  expect(soundReading('B')).toEqual({ cycles: 4, windowMs: 10, frequencyHz: 400 });
  expect(measured.sounds).toEqual({ A: true, B: true });
  expect(send(measured, { type: 'sound', source: 'A' })).toBe(measured);
});

test('M11 traces a reflected ray to the finite detector and rejects misses and stale angles', () => {
  const p = prepared();
  const hits: number[] = [];
  for (let angle = mirrorLimits.min; angle <= mirrorLimits.max; angle += mirrorStep) {
    if (traceLighthouseBeam(angle).hit) hits.push(angle);
  }
  expect(hits).toEqual([-30]);
  expect(traceLighthouseBeam(-45).end.x).toBeCloseTo(optics.mirror.x);
  const ray = traceLighthouseBeam(-30);
  const { x, y, widthM } = optics.receiver;
  expect(ray.end.y).toBeCloseTo(y);
  expect(Math.abs(ray.end.x - x)).toBeLessThan(widthM / 2);
  expect(ray.incidenceDeg).toBe(60);
  expect(send(p, { type: 'beam', angle: p.mirrorAngle })).toBe(p);
  const aligned = align(parseLighthouse(p));
  expect(send(aligned, { type: 'beam', angle: p.mirrorAngle })).toBe(aligned);
  const read = send(aligned, { type: 'beam', angle: aligned.mirrorAngle });
  expect(read.recordedAngle).toBe(-30);
  const removed = send(read, { type: 'turn', from: read.mirrorAngle, direction: 1 });
  expect(removed.recordedAngle).toBeNull();
  expect(send(removed, { type: 'beam', angle: read.mirrorAngle })).toBe(removed);
  expect(() => parseLighthouse({ ...removed, recordedAngle: removed.mirrorAngle })).toThrow('M11');
});

test('M11 restores after four observations and awards once after an evidence-based conclusion', () => {
  const p = prepared();
  expect(send(p, { type: 'finish', answer: conclusion })).toBe(p);
  expect(send(p, { type: 'restore' })).toBe(p);
  const measured = recordMeasurements(p);
  const restored = send(measured, { type: 'restore' });
  expect(restored.completed).toBe(false);
  expect(send(restored, { type: 'turn', from: restored.mirrorAngle, direction: 1 })).toBe(restored);
  expect(send(restored, { type: 'finish', answer: { ...conclusion, sound: 'A' } })).toBe(restored);
  const complete = send(restored, { type: 'finish', answer: conclusion });
  expect(complete.reward).toBe(100);
  expect(send(complete, { type: 'finish', answer: conclusion })).toBe(complete);
  const game = { ...initialGame(), M11: complete };
  const { economy, grants } = reconcileCoins(newEconomy(), game, 'mission-completion');
  expect(grants.map(grant => grant.missionId)).toEqual(['M11']);
  expect(reconcileCoins(economy, game, 'mission-completion').grants).toEqual([]);

  const backup = makeBackup({ ...game, economy });
  expect(importBackup(backup, initialGame()).game.M11).toEqual(complete);
  expect(() => importBackup({ ...backup, missions: { ...backup.missions, M11: { ...complete, periodSeconds: 6 } } }, initialGame())).toThrow('M11');
  const blank = makeBackup(initialGame());
  const { M11: removed, ...missions } = blank.missions;
  expect(importBackup({ ...blank, version: 28, missions }, { ...game, economy }).game.M11).toEqual(complete);
});

test('M11 book and station can be reached along the W05 shore', () => {
  let from = { x: -3, z: 12 };
  for (const place of lighthousePlaces) {
    const to = { x: place.x, z: place.z + 1.5 };
    expect(findPath(from, to, coastalNavigation).length, place.id).toBeGreaterThan(0);
    from = to;
  }
});
