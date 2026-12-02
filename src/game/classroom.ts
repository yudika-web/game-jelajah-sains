import type { PlaceId } from '../data/content';
import { healthEpisodes, healthIds, type HealthId } from '../data/healthContent';
import { bodyLessons, bodyControlIds, type BodyControlId } from '../data/bodyControlContent';
import { regionOf, regions } from '../data/regions';
import { sideLessons } from '../data/sideLessons';
import { findPath } from '../engine/navigation';
import type { InputMode } from '../engine/world';
import { initialGame, type GameState, type MissionId } from './gameState';
import { missionRecords, type RecordId } from './missionRecords';

const starts = {
  M01:'nara', M02:'warga', M03:'sari', M04:'warga', M05:'damar', M06:'damar', M07:'spaceNara', M08:'nara',
  M09:'ratri', M10:'bima', M11:'coastLestari', M12:'bima', M13:'raka', M14:'sari', M15:'ratri',
  'M16-E1':'coastLestari', 'M16-E2':'bima', 'M16-E3':'damar', 'M16-E4':'lestari',
  'M17-E1':'bima', 'M17-E2':'bima', 'M17-E3':'bima', M18:'bima', M19:'sari', M20:'nara',
  'W03-LOG01':'damar', S13:'lestari', S14:'lestari', S15:'lestari', S16:'coastLestari',
} as const satisfies Partial<Record<RecordId, PlaceId>>;
export const classChapters = {
  M16: ['M16-E1', 'M16-E2', 'M16-E3', 'M16-E4'],
  M17: ['M17-E1', 'M17-E2', 'M17-E3'],
} as const satisfies Record<string, readonly RecordId[]>;
export type ClassTarget = MissionId | HealthId | BodyControlId | keyof typeof classChapters;
export const classGrades = ['VII', 'VIII', 'IX'] as const;
export const classAssistance = { guided:'Dibimbing', independent:'Mandiri', challenge:'Tantangan' } as const;
export const classStarts = { first:'Dekat objek pertama', post:'Pos masuk wilayah' } as const;
export const extraClassTargets: readonly (readonly [ClassTarget, string])[] = [
  ['M16','M16 · Tekanan · Semua episode'], ['M17','M17 · Bengkel dan Energi · Semua episode'],
  ...healthIds.map(id => [id, `${id} · ${healthEpisodes[id].title}`] as const),
  ...bodyControlIds.map(id => [id, `${id} · ${bodyLessons[id].title}`] as const),
];

export interface ClassConfig {
  grade: typeof classGrades[number];
  code: string;
  target: ClassTarget;
  start: keyof typeof classStarts;
  help: keyof typeof classAssistance;
  sideMissions: boolean;
  minutes: number | null;
}

export interface ClassRun {
  turn: number;
  paused: boolean;
  elapsedMs: number;
  controller: InputMode;
  attempts: Partial<Record<ClassTarget, number>>;
}

export function classConfig(value: unknown): ClassConfig {
  if (!value || typeof value !== 'object') throw Error('Pengaturan sesi kelas tidak valid.');
  const c = value as ClassConfig;
  if (typeof c.code !== 'string') throw Error('Isi kode kelompok dengan 1–20 huruf atau angka.');
  const code = c.code.trim().toUpperCase();
  if (!/^[A-Z0-9_\-]{1,20}$/.test(code)) throw Error('Gunakan 1–20 huruf, angka, tanda hubung, atau garis bawah pada kode kelompok.');
  if (!classGrades.includes(c.grade) || typeof c.target !== 'string'
    || !(Object.hasOwn(missionRecords,c.target) || extraClassTargets.some(([id])=>id===c.target))
    || !Object.hasOwn(classStarts,c.start) || !Object.hasOwn(classAssistance,c.help) || typeof c.sideMissions !== 'boolean'
    || c.minutes !== null && (!Number.isInteger(c.minutes) || c.minutes < 1 || c.minutes > 180))
    throw Error('Pilih pengaturan sesi yang valid. Durasi boleh kosong atau 1–180 menit.');
  return { grade:c.grade, code, target:c.target, start:c.start, help:c.help, sideMissions:c.sideMissions, minutes:c.minutes };
}

export function classPrimary(target: ClassTarget): MissionId {
  if (target === 'M16' || target === 'M17') return classChapters[target][0];
  if (healthIds.some(id=>id===target)) return 'M09';
  if (bodyControlIds.some(id=>id===target)) return 'M15';
  return target as MissionId;
}
export function classAllows(c: ClassConfig, id: MissionId): boolean {
  return id === classPrimary(c.target) || (c.target === 'M16' || c.target === 'M17') && classChapters[c.target].some(episode=>episode===id)
    || c.sideMissions && /^S\d\d$/.test(id);
}
export const classSelectedAttempt = (c: ClassConfig, mission: MissionId): ClassTarget =>
  classPrimary(c.target) === mission && c.target !== 'M16' && c.target !== 'M17' ? c.target : mission;
export function classFirstPlace(target: ClassTarget): PlaceId {
  if (healthIds.some(id=>id===target)) return 'healthBench';
  if (bodyControlIds.some(id=>id===target)) return 'ratri';
  const mission = classPrimary(target);
  return Object.hasOwn(sideLessons, mission) ? sideLessons[mission as keyof typeof sideLessons].start : starts[mission as keyof typeof starts];
}
export function classLaunch(target: ClassTarget, start: ClassConfig['start']) {
  const placeId = classFirstPlace(target);
  const region = regionOf(placeId);
  const { spawn, places, navigation } = regions[region];
  const place = places.find(candidate=>candidate.id===placeId);
  if (!place) throw Error('Objek awal sesi kelas tidak tersedia.');
  const candidates = [{x:place.x,z:place.z+1.4},{x:place.x,z:place.z-1.4},{x:place.x+1.4,z:place.z},{x:place.x-1.4,z:place.z}];
  const point = start === 'first' ? candidates.find(point=>findPath(spawn,point,navigation).length) ?? spawn : spawn;
  return { region, point, place:placeId, activeMission:classPrimary(target) };
}

export const initialClassRun = (): ClassRun => ({ turn:1, paused:false, elapsedMs:0, controller:'ifp', attempts:{} });
export function checkClassRun(value: ClassRun, c: ClassConfig): ClassRun {
  if (!value || !Number.isSafeInteger(value.turn) || value.turn < 1 || typeof value.paused !== 'boolean'
    || !Number.isSafeInteger(value.elapsedMs) || value.elapsedMs < 0 || !['ifp','hp','laptop'].includes(value.controller)
    || !value.attempts || typeof value.attempts !== 'object' || Array.isArray(value.attempts)) throw Error('Progres sesi kelas tidak valid.');
  for (const [target,attempt] of Object.entries(value.attempts)) {
    if (!(Object.hasOwn(missionRecords,target) || extraClassTargets.some(([id])=>id===target))
      || !classAllows(c,classPrimary(target as ClassTarget)) || !Number.isSafeInteger(attempt) || attempt < 2)
      throw Error('Percobaan kelas tidak valid.');
  }
  return { turn:value.turn, paused:value.paused, elapsedMs:value.elapsedMs, controller:value.controller, attempts:{...value.attempts} };
}
export function classGameScope(game: GameState, c: ClassConfig): GameState {
  const fresh = initialGame();
  const selected = {} as Record<string, unknown>;
  for (const [id,record] of Object.entries(missionRecords))
    if (classAllows(c,id as MissionId)) selected[record.property] = game[record.property];
  return { ...fresh, ...selected, environment:game.environment, world: {
    ...game.world, activeMission:classAllows(c, game.world.activeMission) ? game.world.activeMission : classPrimary(c.target),
  }};
}

export function resetClassAttempt(game: GameState, target: ClassTarget): GameState {
  const key = missionRecords[classPrimary(target)].property;
  return { ...game, [key]:initialGame()[key] };
}
