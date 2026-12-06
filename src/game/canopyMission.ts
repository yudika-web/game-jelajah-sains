export const canopySteps = ['trail','drone','ranger','wind','sweep','fans','storm','console','complete'] as const;
export type CanopyStep = typeof canopySteps[number];
export type Route = 'kanopi' | 'tanah';
export type Direction = 'barat' | 'timur';
export type StoryMode = 'campaign' | 'solo';
export interface WindRecord { prediction: Direction; observed: Direction; revised: boolean }
export interface CanopyRun { route: Route; step: CanopyStep; wind: WindRecord | null }
export type CanopyHistory = Partial<Record<StoryMode,CanopyRun>>;
export const stepNames: Record<CanopyStep,string> = {
  trail:'Ikuti jejak', drone:'Drone di jalur', ranger:'Temukan penjaga', wind:'Amankan lintasan',
  sweep:'Fase 1 · Lengan penyapu', fans:'Fase 2 · Sulur dan kipas', storm:'Fase 3 · Inti kanopi',
  console:'Pulihkan kendali', complete:'Suar kembali menyala',
};
export function safeWind(route: Route): Direction { return route === 'kanopi' ? 'barat' : 'timur'; }
export function startCanopy(route: Route): CanopyRun { return {route,step:'trail',wind:null}; }
export function validateCanopy(raw: unknown): CanopyRun {
  const r = raw as CanopyRun;
  if (!r || !['kanopi','tanah'].includes(r.route) || !canopySteps.includes(r.step)) throw Error('Checkpoint A03 tidak valid.');
  if (canopySteps.indexOf(r.step) < canopySteps.indexOf('sweep')) {
    if (r.wind !== null) throw Error('Catatan angin A03 terlalu awal.');
    return {route:r.route,step:r.step,wind:null};
  }
  const w = r.wind;
  if (!w || !['barat','timur'].includes(w.prediction) || w.observed !== safeWind(r.route) || typeof w.revised !== 'boolean')
    throw Error('Bukti penyelamatan A03 tidak valid.');
  return {route:r.route,step:r.step,wind:{...w}};
}
export function parseCanopyHistory(raw: unknown): CanopyHistory {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw Error('Riwayat A03 tidak valid.');
  const result: CanopyHistory = {};
  for (const [key,value] of Object.entries(raw)) {
    if (key !== 'campaign' && key !== 'solo') throw Error('Mode A03 tidak dikenal.');
    result[key] = validateCanopy(value);
  }
  return result;
}
export function mergeCanopy(current: CanopyHistory = {}, incoming: CanopyHistory = {}): CanopyHistory {
  const result = {...current};
  for (const mode of ['campaign','solo'] as const) {
    const next = incoming[mode], old = current[mode];
    if (next && (!old || canopySteps.indexOf(next.step) > canopySteps.indexOf(old.step))) result[mode] = next;
  }
  return result;
}
export function nextCanopy(run: CanopyRun, wind = run.wind) {
  const index = Math.min(canopySteps.indexOf(run.step)+1,canopySteps.length-1);
  return validateCanopy({...run,step:canopySteps[index],wind});
}

export type FightStep = 'drone' | 'sweep' | 'fans' | 'storm';
export type Lane = 0 | 1 | 2;
export const lanes = ['barat','tengah','timur'] as const;
export interface CanopyFight {
  step: FightStep; lane: Lane; target: Lane; turn: number; cells: number; counters: number;
  time: number; phase: 'warning' | 'strike' | 'opening'; countered: boolean;
  shield: number; cooldown: number; slow: boolean;
}
export const goal = (s: FightStep) => s === 'drone' ? 1 : 2;
export function newFight(step: FightStep, slow: boolean): CanopyFight {
  return {step,lane:1,target:1,turn:0,cells:3,counters:0,time:0,phase:'warning',countered:false,shield:0,cooldown:0,slow};
}
export function pattern(f: CanopyFight) {
  if (f.step === 'fans') return 'sulur';
  if (f.step === 'drone') return 'bidik';
  return f.step === 'storm' && f.turn % 2 === 1 ? 'kapsul' : 'sapuan';
}
export function fanLane(f: CanopyFight): Lane { return f.turn % 2 === 0 ? 0 : 2; }
export function danger(f: CanopyFight, lane: Lane) {
  if (pattern(f) === 'sulur') return lane !== fanLane(f);
  if (pattern(f) === 'sapuan') return lane === 1 || lane === (f.target === 2 ? 2 : 0);
  return lane === f.target;
}
export function defend(f: CanopyFight) {
  if (f.cooldown > 0) return;
  f.shield = 1; f.cooldown = 2;
}
export function counter(f: CanopyFight, action: 'pulse' | 'fan'): boolean {
  if (!f.cells || f.phase !== 'opening' || f.countered) return false;
  if (f.step === 'fans' ? action !== 'fan' || f.lane !== fanLane(f) : action !== 'pulse') return false;
  f.countered = true; f.counters++;
  return true;
}
export function tickFight(f: CanopyFight, delta: number) {
  if (!f.cells || f.counters === goal(f.step)) return;
  const dt = Math.min(.1,Math.max(0,delta));
  f.shield = Math.max(0,f.shield-dt); f.cooldown = Math.max(0,f.cooldown-dt); f.time += dt;
  const duration = f.phase === 'opening' ? 2.8 : f.phase === 'strike' ? .55 : f.slow ? 4 : 2.2;
  if (f.time < duration) return;
  f.time = 0;
  if (f.phase === 'warning') {
    f.phase = 'strike';
    if (danger(f,f.lane) && f.shield <= 0) f.cells--;
  } else if (f.phase === 'strike') f.phase = 'opening';
  else {
    f.phase = 'warning'; f.turn++; f.target = f.lane; f.countered = false;
  }
}
