import {bossXP,parseRecord,mergeRecord,type BossRecord} from './regionalBoss';
import {caveXP,parseCave,mergeCave,type CaveProgress} from './crystalCave';
import {parseWild,wildXP,type WildId} from './wildProgress';
import {mergeVault,parseVault,vaultXP,type VaultProgress} from './tideVault';
import type {PatrolRegion} from './patrol';
import { mergeOrbit, orbitComplete, orbitIds, parseOrbit, type OrbitProgress } from './orbit';
import { ridgeComplete, ridgeIds, mergeRidge, parseRidge, type RidgeProgress } from './resonance';
import { estuaryComplete, estuaryIds, mergeEstuary, parseEstuary, type EstuaryProgress } from './estuary';
import { chapterComplete, chapterOneIds, mergeChapterOne, parseChapterOne, type ChapterProgress } from './chapterOne';
import { mergeCanopy, parseCanopyHistory, type CanopyHistory } from './canopyMission';
// A checkpoint is the next encounter available to this adventure profile.
export type Checkpoint = 'new' | 'drone' | 'sulur' | 'complete';
export type Opponent = 'drone' | 'sulur';
export type Expedition = { version: 1; checkpoint: Checkpoint; bosses?:BossRecord; wild?:WildId[]; cave?:CaveProgress; canopy?: CanopyHistory; chapterOne?: ChapterProgress; estuary?: EstuaryProgress; ridge?: RidgeProgress; orbit?: OrbitProgress; vault?: VaultProgress };
const order: Checkpoint[] = ['new', 'drone', 'sulur', 'complete'];
export const initialExpedition = (): Expedition => ({ version: 1, checkpoint: 'new' });

export function parseExpedition(raw: unknown): Expedition {
  const value = raw as Expedition | null;
  if (value?.version !== 1 || !order.includes(value.checkpoint)) throw Error('Checkpoint ekspedisi tidak valid.');
  const result:Expedition={version:1,checkpoint:value.checkpoint};
  if(value.bosses!==undefined)result.bosses=parseRecord(value.bosses);
  if(value.cave!==undefined)result.cave=parseCave(value.cave);
  if(value.wild!==undefined)result.wild=parseWild(value.wild);
  if(value.vault!==undefined) result.vault=parseVault(value.vault);
  if(value.estuary!==undefined) result.estuary=parseEstuary(value.estuary);
  if(value.orbit!==undefined) result.orbit=parseOrbit(value.orbit);
  if(value.ridge!==undefined) result.ridge=parseRidge(value.ridge);
  if(value.canopy!==undefined) result.canopy=parseCanopyHistory(value.canopy);
  if(value.chapterOne!==undefined) result.chapterOne=parseChapterOne(value.chapterOne);
  return result;
}
export function advanceExpedition(current: Expedition, next: Checkpoint): Expedition {
  return order.indexOf(next) > order.indexOf(current.checkpoint) ? { ...current, checkpoint: next } : current;
}
export function mergeExpedition(current: Expedition, incoming: Expedition): Expedition {
  const merged = advanceExpedition(current,incoming.checkpoint);
  return {
    ...merged,
    ...(incoming.bosses?{bosses:mergeRecord(current.bosses,incoming.bosses)}:{}),
    ...(incoming.cave?{cave:mergeCave(current.cave,incoming.cave)}:{}),
    ...(incoming.wild?{wild:[...new Set([...(current.wild??[]),...incoming.wild])]}:{}),
    ...(incoming.vault ? {vault:mergeVault(current.vault,incoming.vault)} : {}),
    ...(incoming.orbit ? {orbit:mergeOrbit(current.orbit,incoming.orbit)} : {}),
    ...(incoming.ridge ? {ridge:mergeRidge(current.ridge,incoming.ridge)} : {}),
    ...(incoming.estuary ? {estuary:mergeEstuary(current.estuary,incoming.estuary)} : {}),
    ...(incoming.canopy ? {canopy:mergeCanopy(current.canopy,incoming.canopy)} : {}),
    ...(incoming.chapterOne ? {chapterOne:mergeChapterOne(current.chapterOne,incoming.chapterOne)} : {}),
  };
}
// The A00 practice receipt and its first-clear XP are represented by one durable value.
export const levelThresholds=[0,100,250,400,550,750,950,1150,1350,1550] as const;
export const patrolXP=100;
export function explorerStats(progress: Expedition, wins:readonly PatrolRegion[]=[]) {
  const chapterXP=100*chapterOneIds.filter(id=>chapterComplete(progress.chapterOne,id)).length;
  const estuaryXP=100*estuaryIds.filter(id=>estuaryComplete(progress.estuary,id)).length;
  const ridgeXP=100*ridgeIds.filter(id=>ridgeComplete(progress.ridge,id)).length;
  const orbitXP=100*orbitIds.filter(id=>orbitComplete(progress.orbit,id)).length;
  const xp = bossXP(progress.bosses) + caveXP(progress.cave) + wildXP(progress.wild) + vaultXP(progress.vault) + new Set(wins).size*patrolXP + orbitXP + ridgeXP + (progress.estuary?.buoy ? 25 : 0) + estuaryXP + chapterXP + (progress.checkpoint === 'complete' ? 100 : 0) + (progress.canopy?.campaign?.step === 'complete' ? 100 : 0);
  return { xp, level: levelThresholds.filter(threshold=>xp>=threshold).length };
}

export type Point = { x: number; y: number };
export const opponentNames = { drone: 'Drone Patroli', sulur: 'Sulur Pelontar' };
type Attack = 'warning' | 'flight' | 'recover';
export interface Encounter {
  opponent: Opponent;
  player: Point;
  enemy: Point;
  aim: Point;
  cells: number;
  stability: number;
  phase: Attack;
  elapsed: number;
  warning: number;
  shield: number;
  shieldCooldown: number;
  pulseCooldown: number;
  immunity: number;
  hit: boolean;
}
export function newEncounter(opponent: Opponent, extended: boolean): Encounter {
  return {
    opponent, player: {x: 32, y: 44}, enemy: {x: 67, y: 20}, aim: {x: 32, y: 44},
    cells: 3, stability: 3, phase: 'warning', elapsed: 0, warning: extended ? 3.4 : 1.8,
    shield: 0, shieldCooldown: 0, pulseCooldown: 0, immunity: 0, hit: false,
  };
}
export function pulse(e: Encounter, locked: boolean) {
  if (!locked || e.pulseCooldown > 0 || e.cells === 0 || e.stability === 0) return false;
  e.pulseCooldown = .42;
  if (e.phase === 'recover') e.stability--;
  return true;
}
export function shield(e: Encounter) {
  if (e.shieldCooldown > 0 || e.cells === 0 || e.stability === 0) return;
  e.shield = 1.1;
  e.shieldCooldown = 2.1;
}
export function projectile(e: Encounter): Point {
  const t = Math.min(1, e.elapsed / .7);
  return { x: e.enemy.x + (e.aim.x - e.enemy.x)*t, y: e.enemy.y + (e.aim.y - e.enemy.y)*t };
}
function damage(e: Encounter) {
  if (!e.hit && e.shield <= 0 && e.immunity <= 0) {
    e.cells--;
    e.immunity = 1;
  }
  e.hit = true;
}
// Arena coordinates are 100 by 60. Each step consumes at most 50 ms of active time.
export function stepEncounter(e: Encounter, dt: number, direction: Point) {
  if (e.cells === 0 || e.stability === 0) return;
  dt = Math.max(0, Math.min(.05, dt));
  const length = Math.max(1, Math.hypot(direction.x, direction.y));
  e.player.x = Math.max(6, Math.min(94, e.player.x + direction.x / length * 30 * dt));
  e.player.y = Math.max(12, Math.min(55, e.player.y + direction.y / length * 30 * dt));
  e.shield = Math.max(0, e.shield - dt);
  e.shieldCooldown = Math.max(0, e.shieldCooldown - dt);
  e.pulseCooldown = Math.max(0, e.pulseCooldown - dt);
  e.immunity = Math.max(0, e.immunity - dt);
  e.elapsed += dt;
  if (e.phase === 'warning' && e.elapsed >= e.warning) {
    e.phase = 'flight';
    e.elapsed = 0;
    e.hit = false;
  } else if (e.phase === 'flight') {
    const p = projectile(e);
    if (e.opponent === 'drone' && Math.hypot(p.x-e.player.x, p.y-e.player.y) <= 4) damage(e);
    if (e.elapsed >= .7) {
      if (e.opponent === 'sulur' && Math.hypot(e.aim.x-e.player.x, e.aim.y-e.player.y) <= 10) damage(e);
      e.phase = 'recover';
      e.elapsed = 0;
    }
  } else if (e.phase === 'recover' && e.elapsed >= 2.3) {
    e.phase = 'warning';
    e.elapsed = 0;
    e.aim = {...e.player};
  }
}
