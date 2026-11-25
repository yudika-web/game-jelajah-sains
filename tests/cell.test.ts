import { expect, test } from 'vitest';
import { cellLabPlaces, cellPartIds, cellParts, cellSlides, slideIds } from '../src/data/cellLab';
import { findPath } from '../src/engine/navigation';
import { newEconomy, reconcileCoins } from '../src/game/coinEconomy';
import { cellSlidesReady, cellTransition, initialCell, parseCell } from '../src/game/cellMission';
import { microscopeView } from '../src/game/cellViews';
import { importBackup, initialGame, makeBackup } from '../src/game/gameState';

const conclusion = { type:'finish', shared:'membrane-nucleus', difference:'plant-wall' } as const;

test('M08 gates matches on independently recorded, correctly focused specimens', () => {
  let p = cellTransition(initialCell(), { type:'accept' });
  for (const part of cellPartIds) p = cellTransition(p, { type:'inspect', part });
  expect(cellTransition(p, { type:'match', part:'wall', answer:'support' })).toBe(p);
  expect(cellTransition(p, conclusion)).toBe(p);
  p = cellTransition(p, { type:'read' });
  for (const slide of slideIds) {
    const { focus, feature } = cellSlides[slide];
    const event = { type:'observe', slide, magnification:400, focus, feature } as const;
    expect(cellTransition(p, { ...event, focus:0 })).toBe(p);
    expect(cellTransition(p, { ...event, magnification:100 })).toBe(p);
    expect(cellTransition(p, { ...event, feature:'green-discs' })).toBe(p);
    p = cellTransition(p, event);
    expect(cellTransition(p, event)).toBe(p);
  }
  expect(cellSlidesReady(p)).toBe(true);
  expect(p.observations.onion?.focus).toBe(1);
  expect(p.observations.cheek?.focus).toBe(-1);
  expect(cellTransition(p, { type:'match', part:'wall', answer:'exchange' })).toBe(p);
  for (const part of cellPartIds) p = cellTransition(p, { type:'match', part, answer:cellParts[part].answer });
  expect(cellTransition(p, { ...conclusion, difference:'animal-wall' })).toBe(p);
  p = cellTransition(p, conclusion);
  expect(parseCell(p)).toEqual(p);
  expect(() => parseCell({ ...p, history:p.history.filter(event => event.type !== 'observe') })).toThrow('M08');

  const game = { ...initialGame(), M08:p };
  const fresh = makeBackup(initialGame()), { M08: omitted, ...missions } = fresh.missions;
  const [grant] = reconcileCoins(newEconomy(), game, 'mission-completion').grants;
  expect(grant).toMatchObject({ missionId:'M08', amount:100 });
  game.economy = reconcileCoins(newEconomy(), game, 'mission-completion').economy;
  const restored = importBackup({ ...fresh, version:25, missions }, game).game;
  expect(restored.M08).toEqual(p);
  expect(reconcileCoins(restored.economy!, restored, 'mission-completion').grants).toEqual([]);
  expect(importBackup(makeBackup(restored), initialGame()).game).toEqual(restored);
});

test('M08 laboratory approaches are reachable and both zoom levels have a scale', () => {
  let from = { x:-1, z:6 };
  for (const place of cellLabPlaces) {
    const to = { x:place.x, z:place.z+1.4 };
    expect(findPath(from,to).length,place.id).toBeGreaterThan(0);
    from = to;
  }
  expect(microscopeView('onion',100,0)).toContain('400 µm');
  expect(microscopeView('onion',400,1)).toContain('100 µm');
  expect(microscopeView('cheek',400,-1)).toContain('Epitel pipi');
});
