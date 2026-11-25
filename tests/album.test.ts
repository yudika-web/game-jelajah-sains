import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { albumIds, albumSpecimens, legacyAlbumIds } from '../src/data/albumContent';
import { rimbaNavigation, rimbaPlace } from '../src/data/rimbaRegion';
import { rimbaSpawn } from '../src/data/rimbaTrails';
import { findPath } from '../src/engine/navigation';
import { albumTransition, initialAlbum, parseAlbum, type AlbumProgress } from '../src/game/albumMission';
import { newEconomy, reconcileCoins } from '../src/game/coinEconomy';
import { importBackup, initialGame, makeBackup } from '../src/game/gameState';

const v23Fixture = (name: string) => JSON.parse(readFileSync(new URL(`./fixtures/m05-v23-${name}.json`, import.meta.url), 'utf8'));
const choices = Object.fromEntries(albumIds.map(id => [id, {
  group: albumSpecimens[id].group, reason: albumSpecimens[id].reason,
}]));

function recordAll(p: AlbumProgress) {
  p = albumTransition(p, { type: 'borrow' });
  for (const id of albumIds) p = albumTransition(p, { type: 'record', id, trait: albumSpecimens[id].reason });
  return p;
}

describe('M05 field evidence and progression', () => {
  test('requires the loan, six valid observations, the guide and a valid classification', () => {
    let p = initialAlbum();
    const observe = { type: 'record', id: 'albumFern', trait: 'spores' } as const;
    expect(albumTransition(p, observe)).toBe(p);
    p = albumTransition(p, { type: 'accept' });
    expect(albumTransition(p, observe)).toBe(p);
    p = albumTransition(p, { type: 'borrow' });
    expect(albumTransition(p, { ...observe, trait: 'legs' })).toBe(p);
    p = albumTransition(p, observe);
    expect(albumTransition(p, observe)).toBe(p);
    expect(albumTransition(p, { type: 'classify', answers: choices })).toBe(p);
    p = recordAll(p);
    expect(albumTransition(p, { type: 'classify', answers: choices })).toBe(p);
    p = albumTransition(p, { type: 'read' });
    expect(albumTransition(p, { type: 'classify', answers: { ...choices, albumFern: { group: 'moss', reason: 'spores' } } })).toBe(p);
    p = albumTransition(p, { type: 'classify', answers: choices });
    expect(parseAlbum(p)).toEqual(p);
    expect(albumTransition(p, { type: 'finish', conclusion: 'site' })).toBe(p);
    p = albumTransition(p, { type: 'finish', conclusion: 'leg-count' });
    expect(p).toMatchObject({ completed: true, reward: 100 });
    expect(albumTransition(p, { type: 'finish', conclusion: 'leg-count' })).toBe(p);
    expect(() => parseAlbum({ ...p, conclusion: null })).toThrow('M05');
    expect(() => parseAlbum({ ...p, observations: { albumFern: 'spores' } })).toThrow('M05');
    const game = { ...initialGame(), M05: p };
    const first = reconcileCoins(newEconomy(), game, 'mission-completion');
    expect(first.grants.map(r => r.missionId)).toEqual(['M05']);
    expect(reconcileCoins(first.economy, game, 'mission-completion').grants).toEqual([]);
  });

  test('every observation and the guide are reachable on the walking network', () => {
    let previous = rimbaSpawn;
    for (const id of ['damar', 'albumMoss', 'albumSpider', 'albumFern', 'albumFlower', 'albumFrog',
      'albumDragonfly', 'forestResearch', 'damar'] as const) {
      const point = rimbaPlace(id);
      const target = { x: point.x, z: point.z + 1.4 };
      expect(findPath(previous, target, rimbaNavigation()).length, id).toBeGreaterThan(0);
      previous = target;
    }
  });

  test('migrates a v23 album in progress without requiring repeated observation', () => {
    const raw = v23Fixture('partial');
    const { game } = importBackup(raw, initialGame());
    expect(game.M05).toMatchObject({ accepted: true, observations: { albumMoss: 'legacy' }, reward: 0 });
    let continued = recordAll(game.M05);
    expect(continued.observations.albumMoss).toBe('legacy');
    continued = albumTransition(continued, { type: 'read' });
    continued = albumTransition(continued, { type: 'classify', answers: choices });
    continued = albumTransition(continued, { type: 'finish', conclusion: 'leg-count' });
    expect(parseAlbum(continued).completed).toBe(true);
  });

  test('retains the old completion, wallet and unrelated progress through v23 import and v24 round-trip', () => {
    const raw = v23Fixture('complete');
    const { game } = importBackup(raw, initialGame());
    expect(game.M05.completed).toBe(true);
    expect(Object.keys(game.M05.observations)).toEqual(legacyAlbumIds);
    expect(game.economy).toEqual(raw.economy);
    expect(game.Rimba).toEqual(raw.missions['W03-LOG01']);
    expect(game.M04).toEqual(raw.missions.M04);
    expect(reconcileCoins(game.economy!, game, 'legacy-reconciliation').grants).toEqual([]);
    const backup = makeBackup(game);
    expect(importBackup(backup, initialGame()).game).toEqual(game);
    const { M05: omitted, ...missions } = backup.missions;
    expect(importBackup({ ...backup, missions, version:22, economy:null }, game).game.M05).toEqual(game.M05);
  });
});
