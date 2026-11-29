import { expect, test } from 'vitest';
import { anatomyIds, bodyControlPlace, nervePath, thermalIds, type ThermalId } from '../src/data/bodyControlContent';
import { regions } from '../src/data/regions';
import { findPath } from '../src/engine/navigation';
import { newEconomy, reconcileCoins } from '../src/game/coinEconomy';
import { importBackup, initialGame, makeBackup } from '../src/game/gameState';
import {
  bodyControlTransition, initialBodyControl, parseBodyControl, thermalReading, type BodyControlEvent, type BodyControlProgress,
} from '../src/game/bodyControlMission';

const send = (p: BodyControlProgress, e: BodyControlEvent) => bodyControlTransition(p, e).progress;
const accepted = () => send(initialBodyControl(), { type: 'accept' });

function nerve(p: BodyControlProgress) {
  p = send(send(p, { type: 'read', episode: 'M15-E1' }), { type: 'stimulate' });
  return nervePath.reduce((next, part, step) => send(next, { type: 'neuron', step, part }), p);
}

function thermal(p: BodyControlProgress, condition: ThermalId) {
  const started = send(p, { type: 'thermalStart', condition, serial: p.thermal.serial });
  const { id } = started.thermal.trial!;
  const middle = send(started, { type: 'thermalStep', id, phase: 0 });
  const end = send(middle, { type: 'thermalStep', id, phase: 1 });
  return send(end, { type: 'thermalRecord', id });
}

test('M15 requires a visual stimulus, ordered nerve evidence, and direction reasoning', () => {
  const initial = initialBodyControl();
  expect(send(initial, { type: 'read', episode: 'M15-E1' })).toBe(initial);
  const p = send(accepted(), { type: 'read', episode: 'M15-E1' });
  expect(send(p, { type: 'neuron', step: 0, part: 'retina' })).toBe(p);
  const lit = send(p, { type: 'stimulate' });
  expect(send(lit, { type: 'neuron', step: 0, part: 'motor' })).toBe(lit);
  const recorded = send(lit, { type: 'neuron', step: 0, part: 'retina' });
  expect(send(recorded, { type: 'neuron', step: 0, part: 'retina' })).toBe(recorded);
  const complete = nerve(accepted());
  expect(complete.nerve.steps).toBe(5);
  expect(send(complete, { type: 'explain', episode: 'M15-E1', answer: 'reversed' })).toBe(complete);
  expect(send(complete, { type: 'explain', episode: 'M15-E1', answer: 'inward' }).reward).toBe(0);
});

test('M15 records both anatomy diagrams independently of the other episodes', () => {
  const p = send(accepted(), { type: 'read', episode: 'M15-E2' });
  expect(send(p, { type: 'anatomy', part: 'tube', role: 'uterus' })).toBe(p);
  expect(send(p, { type: 'explain', episode: 'M15-E2', answer: 'uterus' })).toBe(p);
  const matched = anatomyIds.reduce((state, part) => send(state, { type: 'anatomy', part, role: part }), p);
  const done = send(matched, { type: 'explain', episode: 'M15-E2', answer: 'uterus' });
  expect(parseBodyControl(done)).toEqual(done);
  expect(done.explained).toEqual(['M15-E2']);
  expect(done.nerve.steps).toBe(0);
  expect(done.thermal.trial).toBeNull();
  expect(done.reward).toBe(0);
});

test('M15 tracks the response opposing simulated disturbances and rejects stale thermal readings', () => {
  const values = ([0, 1, 2] as const).map(phase => thermalReading('warm', phase).coreTenths);
  expect(values).toEqual([370, 376, 372]);
  expect(([0, 1, 2] as const).map(phase => thermalReading('cold', phase).coreTenths)).toEqual([370, 364, 368]);
  expect(thermalReading('neutral', 2)).toMatchObject({ ambientC: 22, coreTenths: 370, minutes: 10 });
  const ready = send(accepted(), { type: 'read', episode: 'M15-E3' });
  const warm = send(ready, { type: 'thermalStart', condition: 'warm', serial: 0 });
  expect(send(warm, { type: 'thermalStart', condition: 'warm', serial: 0 })).toBe(warm);
  expect(send(warm, { type: 'thermalRecord', id: 1 })).toBe(warm);
  const middle = send(warm, { type: 'thermalStep', id: 1, phase: 0 });
  expect(send(middle, { type: 'thermalStep', id: 1, phase: 0 })).toBe(middle);
  expect(parseBodyControl(middle).thermal.trial).toEqual({ id: 1, condition: 'warm', phase: 1 });
  const cold = send(middle, { type: 'thermalStart', condition: 'cold', serial: 1 });
  expect(send(cold, { type: 'thermalStep', id: 1, phase: 1 })).toBe(cold);
  expect(() => parseBodyControl({ ...cold, thermal: { ...cold.thermal, records: { cold: 2 } } })).toThrow('M15');
});

test('M15 earns a single combined award and round-trips v31 while retaining v30 profiles', () => {
  let p = nerve(accepted());
  p = send(p, { type: 'explain', episode: 'M15-E1', answer: 'inward' });
  p = send(p, { type: 'read', episode: 'M15-E2' });
  for (const part of anatomyIds) p = send(p, { type: 'anatomy', part, role: part });
  p = send(p, { type: 'explain', episode: 'M15-E2', answer: 'uterus' });
  p = send(p, { type: 'read', episode: 'M15-E3' });
  for (const condition of thermalIds) p = thermal(p, condition);
  expect(reconcileCoins(newEconomy(), { ...initialGame(), M15: p }, 'mission-completion').grants).toHaveLength(0);
  expect(send(p, { type: 'explain', episode: 'M15-E3', answer: 'amplifies' })).toBe(p);
  const event = { type: 'explain', episode: 'M15-E3', answer: 'opposes' } as const;
  p = send(p, event);
  expect(send(p, event)).toBe(p);
  expect(p.reward).toBe(100);
  const game = { ...initialGame(), M15: p };
  const { economy, grants } = reconcileCoins(newEconomy(), game, 'mission-completion');
  expect(grants.map(grant => grant.missionId)).toEqual(['M15']);
  expect(reconcileCoins(economy, game, 'mission-completion').grants).toHaveLength(0);
  const backup = makeBackup({ ...game, economy });
  expect(backup.version).toBe(34);
  expect(importBackup(backup, initialGame()).game.M15).toEqual(p);
  const blank = makeBackup(initialGame());
  const { M15: omitted, ...missions } = blank.missions;
  expect(importBackup({ ...blank, version: 30, missions }, { ...game, economy }).game.M15).toEqual(p);
});

test('M15 table and mentor can be reached through the normal W01 navigation', () => {
  const { spawn, navigation, places } = regions.town;
  const mentor = places.find(p => p.id === 'ratri')!;
  const approach = { x: mentor.x, z: mentor.z + 1.4 };
  const table = { x: bodyControlPlace.x, z: bodyControlPlace.z + 1.4 };
  expect(findPath(spawn, approach, navigation).length).toBeGreaterThan(0);
  expect(findPath(approach, table, navigation).length).toBeGreaterThan(0);
});
