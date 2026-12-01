import { expect, test } from 'vitest';
import { sideLessonIds, sideLessons, type SideLessonId } from '../src/data/sideLessons';
import { coinRule, newEconomy, reconcileCoins } from '../src/game/coinEconomy';
import { importBackup, initialGame, makeBackup } from '../src/game/gameState';
import { initialSideLesson, parseSideLesson, sideLessonTransition, type SideLessonProgress } from '../src/game/sideLessonMission';
import { findPath } from '../src/engine/navigation';
import { regionOf, regions } from '../src/data/regions';

const first = '2026-12-01T00:00:00.000Z';
const later = () => '2027-03-01T00:00:00.000Z';
const accept = (id: SideLessonId) => sideLessonTransition(initialSideLesson(id), { type: 'accept' }).progress;
function record(p: SideLessonProgress, now = () => first) {
  const step = p.answers.length;
  const task = sideLessons[p.mission].tasks[step];
  return sideLessonTransition(p, { type: 'record', step, choice: task.kind === 'choice' ? task.answer : null }, now).progress;
}
function finish(p: SideLessonProgress, now = () => first) {
  while (!p.completed) p = record(p, now);
  return p;
}

test.each(sideLessonIds)('%s requires the full ordered evidence and rejects tampered or cross-mission records', id => {
  const fresh = initialSideLesson(id);
  expect(sideLessonTransition(fresh, { type: 'record', step: 0, choice: null }).ok).toBe(false);
  const ready = accept(id);
  expect(sideLessonTransition(ready, { type: 'record', step: 1, choice: null }).progress).toBe(ready);
  expect(sideLessonTransition(ready, { type: 'record', step: 0, choice: 'unknown' }).progress).toBe(ready);
  const partial = record(ready);
  expect(parseSideLesson(partial, id)).toEqual(partial);
  const complete = finish(partial);
  expect(parseSideLesson(complete, id)).toEqual(complete);
  expect(() => parseSideLesson({ ...complete, answers: ['unknown', ...complete.answers.slice(1)] }, id)).toThrow(id);
  expect(() => parseSideLesson({ ...complete, rewardProof: [] }, id)).toThrow(id);
  expect(() => parseSideLesson({ ...complete, accepted: false }, id)).toThrow(id);
  expect(() => parseSideLesson(complete, id === 'S01' ? 'S02' : 'S01')).toThrow();
  expect(coinRule(id)?.coins).toBe(30);
});

test('S05 is independent of clock, reload, and other missions and keeps the first reward after a retake', () => {
  const initial = initialGame();
  const partial = record(record(accept('S05')));
  const backup = makeBackup({ ...initial, S05: partial, world: { region: 'garden', activeMission: 'S05' } });
  const resumed = importBackup(backup, initial).game;
  expect(backup.version).toBe(37);
  expect(resumed.S05).toEqual(partial);
  expect(resumed.world.activeMission).toBe('S05');
  expect(resumed.M14).toEqual(initial.M14);
  const completed = finish(resumed.S05);
  const earned = reconcileCoins(newEconomy(), { ...resumed, S05: completed }, 'mission-completion');
  expect(earned.grants.map(grant => grant.missionId)).toEqual(['S05']);
  const reset = sideLessonTransition(completed, { type: 'reset' }, later).progress;
  expect(reset.answers).toEqual([]);
  expect(reset.completed).toBe(false);
  expect(parseSideLesson(reset, 'S05').firstCompletedAt).toBe(first);
  const restarted = sideLessonTransition(reset, { type: 'accept' }, later).progress;
  const replayed = finish(restarted, later);
  expect(replayed.firstCompletedAt).toBe(first);
  expect(reconcileCoins(earned.economy, { ...resumed, S05: replayed }, 'mission-completion').grants).toEqual([]);
});

test('v35 preserves each local side mission, and stale v37 or an invalid receipt cannot remove earned XP', () => {
  const current = { ...initialGame(), S01: finish(accept('S01')), S06: record(accept('S06')) };
  const newest = reconcileCoins(newEconomy(), current, 'mission-completion').economy;
  const old = makeBackup(initialGame());
  const missions: Record<string, unknown> = { ...old.missions };
  for (const id of sideLessonIds) delete missions[id];
  const restored = importBackup({ ...old, version: 35, missions }, { ...current, economy: newest }).game;
  expect(restored.S01).toEqual(current.S01);
  expect(restored.S06).toEqual(current.S06);
  const stale = importBackup(old, { ...current, economy: newest }).game;
  expect(stale.S01.reward).toBe(50);
  expect(stale.economy?.balance).toBe(30);
  const bad = makeBackup({ ...current, economy: newest });
  bad.missions.S01.reward = 0;
  expect(() => importBackup(bad, initialGame())).toThrow();
});

test.each(sideLessonIds)('%s activity stations have walkable approaches from spawn', id => {
  const lesson = sideLessons[id];
  for (const place of new Set([lesson.start, ...lesson.tasks.map(task => task.place)])) {
    const region = regions[regionOf(place)];
    const target = region.places.find(item => item.id === place)!;
    expect(findPath(region.spawn, { x: target.x, z: target.z + 1.4 }, region.navigation).length, place).toBeGreaterThan(0);
  }
});

test('v36 restores Kota and Kebun and preserves local Rimba and Bengkel sessions', () => {
  const current = { ...initialGame(), S07: finish(accept('S07')), S10: record(accept('S10')) };
  const older = makeBackup({ ...initialGame(), S03: finish(accept('S03')) });
  const missions: Partial<typeof older.missions> = { ...older.missions };
  for (const id of ['S07', 'S08', 'S09', 'S10', 'S11', 'S12'] as const) delete missions[id];
  const v36 = { ...older, version: 36, missions };
  const restored = importBackup(v36, current).game;

  expect(restored.S07).toEqual(current.S07);
  expect(restored.S10).toEqual(current.S10);
  expect(restored.S03).toEqual(older.missions.S03);
  expect(importBackup(makeBackup(restored), initialGame()).game).toEqual(restored);
  expect(() => importBackup({ ...v36, version: 37 }, current)).toThrow('S07');
});
