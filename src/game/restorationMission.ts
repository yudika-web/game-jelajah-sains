import { energyConfig } from '../data/energyContent';
import {
  projectEssentialLoadW, restorationIds, restorationIndicators, restorationIntervalMinutes,
  restorationIntervals, restorationLimits, type RestorationId, type RestorationLimit,
} from '../data/restorationContent';
import { environmentReading, stationEnergyReading } from './environmentSimulation';

type AuditOrigin = 'field' | 'class';
interface AuditReading { initial: number; reference: number; origin: AuditOrigin }
type Values = Record<RestorationId, number>;
type Audits = Partial<Record<RestorationId, AuditReading>>;

export interface RestorationTick {
  minutes: number;
  values: Values;
  sortedG: number;
  energyUnmetMWh: number;
}
interface Report { priority: RestorationId; reason: RestorationId; limit: RestorationLimit }

export interface RestorationProgress {
  accepted: boolean;
  revision: number;
  audits: Audits;
  selected: RestorationId[];
  trial: { id: number; history: RestorationTick[] } | null;
  report: Report | null;
  completed: boolean;
  reward: 0 | 100;
}

export const initialRestoration = (): RestorationProgress => ({
  accepted: false, revision: 0, audits: {}, selected: [], trial: null, report: null, completed: false, reward: 0,
});

export type RestorationEvent =
  | { type: 'accept' | 'classPack' | 'start'; revision: number }
  | { type: 'audit' | 'select'; revision: number; id: RestorationId }
  | { type: 'step'; revision: number; id: number; index: number }
  | { type: 'retry'; revision: number; id: number }
  | { type: 'finish'; revision: number; id: number; priority: string; reason: string; limit: string };

export const auditCount = (p: RestorationProgress) => restorationIds.filter(id => p.audits[id]).length;

function auditReading(id: RestorationId, origin: AuditOrigin): AuditReading {
  const { initial, reference } = restorationIndicators[id];
  return { initial, reference, origin };
}

export function auditValues(p: RestorationProgress): Values | null {
  const { waste, water, energy } = p.audits;
  return waste && water && energy ? { waste: waste.initial, water: water.initial, energy: energy.initial } : null;
}

export function restorationReading(values: Values, selected: readonly RestorationId[], minutes: number): RestorationTick {
  const waste = values.waste + 100;
  const sortedG = selected.includes('waste') ? Math.min(waste, 400) : 0;
  const water = environmentReading('gardenWater', values.water, selected.includes('water') ? 'intervene' : 'baseline');
  const energy = stationEnergyReading(values.energy, selected.includes('energy') ? projectEssentialLoadW : energyConfig.loadW);
  return { minutes, values: { waste: waste - sortedG, water: water.stored, energy: energy.stored }, sortedG, energyUnmetMWh: energy.unmet };
}

export function withoutInterventions(initial: Values) {
  let values = initial;
  for (let i = 1; i <= restorationIntervals; i++) values = restorationReading(values, [], i * restorationIntervalMinutes).values;
  return values;
}

function projectTick(initial: Values, plan: readonly RestorationId[], history: readonly RestorationTick[]) {
  return restorationReading(history.at(-1)?.values ?? initial, plan, (history.length + 1) * restorationIntervalMinutes);
}

export function restorationImproved(id: RestorationId, before: number, after: number) {
  return id === 'waste' ? after < before : after > before;
}

const isIndicator = (value: unknown): value is RestorationId => restorationIds.includes(value as RestorationId);
const isLimit = (value: string): value is RestorationLimit => Object.hasOwn(restorationLimits, value);

function reportError(p: RestorationProgress, values: Values, final: Values, input: { priority: string; reason: string; limit: string }): string {
  if (!isIndicator(input.priority) || !p.selected.includes(input.priority)) return 'Pilih satu indikator yang kamu tangani sebagai prioritas.';
  if (input.reason !== input.priority || !restorationImproved(input.priority, values[input.priority], final[input.priority])) {
    return 'Cocokkan alasan dengan pembanding dan perubahan pada indikator prioritas.';
  }
  if (!isLimit(input.limit)) return 'Pilih keterbatasan durasi atau asumsi model.';
  return '';
}

export function restorationTransition(p: RestorationProgress, e: RestorationEvent) {
  const result = (message: string, update?: Partial<RestorationProgress>) => ({
    message, progress: update ? { ...p, ...update, revision: p.revision + 1 } : p,
  });
  if (e.revision !== p.revision || p.revision >= Number.MAX_SAFE_INTEGER) return result('Tinjau keadaan proyek yang aktif.');
  if (p.completed) return result('Proyek sudah tuntas. Laporan tersedia di Jurnal.');
  if (e.type === 'classPack') {
    if (auditCount(p) === restorationIds.length) return result('Ketiga data awal sudah tersedia.');
    const audits = { ...p.audits };
    for (const id of restorationIds) audits[id] ??= auditReading(id, 'class');
    return result('Paket mengisi data awal yang masih kosong. Tinjau ketiga sumber pembanding.', { accepted: true, audits });
  }
  if (e.type === 'accept') return p.accepted ? result('Proyek sudah dimulai.')
    : result('Proyek dimulai. Catat ketiga audit di wilayah atau muat paket awal kelas.', { accepted: true });
  if (!p.accepted) return result('Mulai proyek bersama Bu Nara atau gunakan paket awal kelas.');
  if (e.type === 'audit') {
    if (!isIndicator(e.id) || p.audits[e.id]) return result('Data awal indikator ini sudah tercatat.');
    return result('Pembacaan dan data pembanding tercatat.', { audits: { ...p.audits, [e.id]: auditReading(e.id, 'field') } });
  }
  const values = auditValues(p);
  if (!values) return result('Data awal belum lengkap. Catat sampah, air, dan energi sebelum menyusun rencana.');
  const { selected, trial } = p;
  switch (e.type) {
    case 'select': {
      if (trial || !isIndicator(e.id)) return result('Gunakan Ulangi rencana untuk mengganti tindakan setelah uji dimulai.');
      const next = selected.includes(e.id) ? selected.filter(id => id !== e.id) : [...selected, e.id];
      if (next.length > 2) return result('Pilih dua tindakan. Batalkan satu pilihan sebelum menggantinya.');
      return result('Pilihan tindakan diperbarui.', { selected: next });
    }
    case 'start':
      if (trial || selected.length !== 2) return result('Pilih tepat dua tindakan sebelum menjalankan simulasi.');
      return result('Rencana tercatat. Mulai dari menit ke-0.', { trial: { id: p.revision + 1, history: [] } });
    case 'step':
      if (!trial || trial.id !== e.id || trial.history.length !== e.index || e.index >= restorationIntervals) {
        return result('Gunakan interval berikutnya dari uji aktif.');
      }
      return result('Hasil ketiga indikator tercatat.', { trial: { ...trial, history: [...trial.history, projectTick(values, selected, trial.history)] } });
    case 'retry':
      return trial?.id === e.id ? result('Hasil uji aktif dikosongkan. Tinjau atau ubah kedua tindakan.', { trial: null })
        : result('Pilih uji aktif yang akan diulang.');
    case 'finish': {
      const final = trial?.history.at(-1);
      if (!trial || trial.id !== e.id || trial.history.length !== restorationIntervals || !final) return result('Jalankan kedua interval sebelum menyimpan laporan.');
      const hint = reportError(p, values, final.values, e);
      if (hint) return result(hint);
      const report: Report = { priority: e.priority as RestorationId, reason: e.reason as RestorationId, limit: e.limit as RestorationLimit };
      return result('Laporan proyek tersimpan. M20 tuntas.', { report, completed: true, reward: 100 });
    }
  }
}

function invalid(): never { throw new Error('Data proyek M20 tidak valid.'); }

export function parseRestoration(raw: unknown): RestorationProgress {
  const p = raw as RestorationProgress;
  if (!p || typeof p.accepted !== 'boolean' || !Number.isSafeInteger(p.revision) || p.revision < 0 ||
      p.accepted !== (p.revision > 0) || !p.audits || typeof p.audits !== 'object' || Array.isArray(p.audits) ||
      Object.keys(p.audits).some(id => !isIndicator(id)) || !Array.isArray(p.selected) || p.selected.length > 2 ||
      p.selected.some(id => !isIndicator(id)) || new Set(p.selected).size !== p.selected.length || typeof p.completed !== 'boolean') return invalid();

  const audits: Audits = {};
  for (const id of restorationIds) {
    if (!Object.hasOwn(p.audits, id)) continue;
    const a = p.audits[id];
    if (!p.accepted || !a || (a.origin !== 'field' && a.origin !== 'class')) return invalid();
    const expected = auditReading(id, a.origin);
    if (a.initial !== expected.initial || a.reference !== expected.reference) return invalid();
    audits[id] = expected;
  }
  const values = auditValues({ ...p, audits });
  if ((p.selected.length || p.trial) && !values) return invalid();

  let trial: RestorationProgress['trial'] = null;
  if (p.trial !== null) {
    const t = p.trial;
    if (!t || !values || p.selected.length !== 2 || !Number.isSafeInteger(t.id) || t.id < 1 ||
        !Array.isArray(t.history) || t.history.length > restorationIntervals || t.id + t.history.length > p.revision) return invalid();
    trial = { id: t.id, history: [] };
    for (const tick of t.history) {
      const expected = projectTick(values, p.selected, trial.history);
      if (!tick || tick.minutes !== expected.minutes || tick.sortedG !== expected.sortedG ||
          tick.energyUnmetMWh !== expected.energyUnmetMWh || !tick.values ||
          restorationIds.some(id => tick.values[id] !== expected.values[id])) return invalid();
      trial.history.push(expected);
    }
  }

  const final = trial?.history.at(-1);
  if (p.completed ? (!p.report || !values || !final || trial?.history.length !== restorationIntervals ||
      reportError(p, values, final.values, p.report) || p.reward !== 100) : (p.report !== null || p.reward !== 0)) return invalid();
  return { accepted: p.accepted, revision: p.revision, audits, selected: [...p.selected], trial,
    report: p.report ? { priority: p.report.priority, reason: p.report.reason, limit: p.report.limit } : null,
    completed: p.completed, reward: p.reward };
}

export function restorationSteps(p: RestorationProgress) {
  return [
    { place: 'nara', title: 'Temui Bu Nara', detail: 'Mulai proyek atau gunakan paket awal kelas.', done: p.accepted },
    ...restorationIds.map(id => ({
      place: restorationIndicators[id].place, title: 'Audit ' + restorationIndicators[id].title.toLowerCase(),
      detail: 'Catat kondisi awal dan baca pembanding.', done: !!p.audits[id],
    })),
    { place: 'nara', title: 'Jalankan dua tindakan', detail: 'Buka Jurnal untuk menyusun rencana dan menjalankan dua interval.', done: p.trial?.history.length === restorationIntervals },
    { place: 'nara', title: 'Sajikan laporan', detail: 'Sebutkan prioritas dengan bukti dan pilih satu keterbatasan.', done: p.completed },
  ];
}
