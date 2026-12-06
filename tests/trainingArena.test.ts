import { expect, it } from 'vitest';
import { initialGame, makeBackup, importBackup } from '../src/game/gameState';
import { type Encounter, advanceExpedition, explorerStats, newEncounter, pulse, shield, stepEncounter } from '../src/game/trainingArena';

const still = {x:0,y:0};
function waitFor(e: Encounter, reached: () => boolean) {
  for (let frame=0; frame<1000 && !reached(); frame++) stepEncounter(e,.05,still);
  expect(reached()).toBe(true);
}
it.each(['drone','sulur'] as const)('%s locks a readable warning, can be dodged, shielded and countered', opponent => {
  const e = newEncounter(opponent,false);
  expect(pulse(e,true)).toBe(true);
  expect(e.stability).toBe(3);
  for (let i=0;i<25;i++) stepEncounter(e,.05,{x:1,y:0});
  expect(e.phase).toBe('warning');
  expect(e.aim.x).toBe(32);
  waitFor(e,() => e.phase === 'recover');
  expect(e.cells).toBe(3);
  expect(pulse(e,false)).toBe(false);
  expect(pulse(e,true)).toBe(true);
  expect(pulse(e,true)).toBe(false);
  expect(e.stability).toBe(2);
  waitFor(e,() => e.phase === 'flight');
  shield(e);
  waitFor(e,() => e.phase === 'recover');
  expect(e.cells).toBe(3);
  waitFor(e,() => e.cells === 0);
  expect(pulse(e,true)).toBe(false);
});

it('migrates legacy profiles and merges a first-clear receipt on same-profile restore', () => {
  const game = initialGame(), backup = makeBackup(game);
  delete backup.expedition;
  expect(importBackup(backup,game).game.expedition.checkpoint).toBe('new');
  game.expedition = advanceExpedition(game.expedition,'complete');
  const completed = makeBackup(game);
  for (const source of [backup,completed,completed]) {
    const restored = importBackup(source,game).game;
    expect(explorerStats(restored.expedition)).toEqual({xp:100,level:2});
    expect(restored.M01).toEqual(game.M01);
    expect(restored.economy).toBeUndefined();
  }
  expect(() => importBackup({...completed,expedition:{version:2}},game)).toThrow('Checkpoint');
});
