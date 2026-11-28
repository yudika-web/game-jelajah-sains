import {
  particleIds, particleSamples, separationMethodIds, separationSampleIds, separationSamples,
  type ParticleId, type ParticleKind, type SeparationMethod, type SeparationSample,
} from '../data/separationContent';

export interface SeparationReading {
  waterG: number;
  suspendedSandG: number;
  dissolvedSaltG: number;
  collectedSandG: number;
  solidSaltG: number;
  vaporG: number;
}

export const turbidityIndex = (sandG: number) => Math.min(100, sandG * 10);

export function simulateSeparation(sampleId: SeparationSample, method: SeparationMethod): SeparationReading {
  const { waterG, sandG, saltG } = separationSamples[sampleId];
  const evaporated = method === 'evaporate';
  return {
    waterG: evaporated ? 0 : waterG,
    suspendedSandG: 0,
    dissolvedSaltG: evaporated ? 0 : saltG,
    collectedSandG: sandG,
    solidSaltG: evaporated ? saltG : 0,
    vaporG: evaporated ? waterG : 0,
  };
}

export function reachesSeparationGoal(sample: SeparationSample, reading: SeparationReading) {
  return sample === 'sandAndSalt'
    ? reading.waterG > 0 && reading.suspendedSandG === 0 && reading.collectedSandG === separationSamples.sandAndSalt.sandG
    : reading.solidSaltG === separationSamples.saltwater.saltG && reading.collectedSandG === 0;
}

export interface SeparationRun {
  id: number;
  sample: SeparationSample;
  method: SeparationMethod;
  reading: SeparationReading;
}
interface Conclusion { clarify: string; recover: string; indicator: string; }
const correctConclusion: Conclusion = { clarify: 'dissolved', recover: 'vapor', indicator: 'model' };

export interface SeparationProgress {
  accepted: boolean;
  read: boolean;
  classified: ParticleId[];
  sample: SeparationSample | null;
  method: SeparationMethod | null;
  serial: number;
  trial: SeparationRun | null;
  records: Partial<Record<SeparationSample, SeparationRun>>;
  conclusion: Conclusion | null;
  completed: boolean;
  reward: 0 | 100;
}

export const initialSeparation = (): SeparationProgress => ({
  accepted: false, read: false, classified: [], sample: null, method: null, serial: 0, trial: null,
  records: {}, conclusion: null, completed: false, reward: 0,
});

export type SeparationEvent =
  | { type: 'accept' | 'read' }
  | { type: 'classify'; particle: ParticleId; kind: ParticleKind }
  | { type: 'sample'; sample: SeparationSample }
  | { type: 'method'; method: SeparationMethod }
  | { type: 'run'; serial: number; sample: SeparationSample; method: SeparationMethod }
  | { type: 'reset' | 'record'; id: number }
  | { type: 'finish'; answer: Conclusion };

export const particlesReady = (p: SeparationProgress) => particleIds.every(id => p.classified.includes(id));
export const separationCount = (p: SeparationProgress) => separationSampleIds.filter(id => p.records[id]).length;

function conclusionHint(answer: Conclusion) {
  if (answer.clarify !== correctConclusion.clarify) return 'Bandingkan massa pasir dan massa garam terlarut pada cairan hasil uji pertama.';
  if (answer.recover !== correctConclusion.recover) return 'Periksa massa garam padat dan uap air sesudah penguapan.';
  if (answer.indicator !== correctConclusion.indicator) return 'Indeks model mengikuti pasir tersuspensi. Bandingkan dengan massa garam saat indeks 0.';
  return '';
}

export function separationTransition(p: SeparationProgress, event: SeparationEvent) {
  const result = (message: string, update?: Partial<SeparationProgress>) => ({
    progress: update ? { ...p, ...update } : p, message,
  });
  if (p.completed) return result('M12 sudah selesai. Bukti tersedia di Jurnal.');
  if (event.type === 'accept') {
    return p.accepted ? result('Tugas sudah diterima.') : result('Baca Buku Materi dan Campuran.', { accepted: true });
  }
  if (!p.accepted) return result('Terima tugas dari Kak Bima dahulu.');
  if (event.type === 'read') {
    return p.read ? result('Bacaan sudah tercatat.') : result('Bacaan tercatat. Kelompokkan contoh pada meja model partikel.', { read: true });
  }
  if (!p.read) return result('Catat bacaan sebelum menggunakan alat.');
  if (event.type === 'classify') {
    if (!particleIds.includes(event.particle) || p.classified.includes(event.particle)) return result('Periksa daftar model partikel.');
    const sample = particleSamples[event.particle];
    if (event.kind !== sample.kind) return result(sample.clue);
    return result('Pengelompokan tercatat.', { classified: [...p.classified, event.particle] });
  }
  if (!particlesReady(p)) return result('Selesaikan pengelompokan keempat model partikel.');
  switch (event.type) {
    case 'sample':
      if (!separationSampleIds.includes(event.sample) || event.sample === p.sample) return result('Gunakan satu sampel baru untuk tiap uji.');
      return result('Sampel diganti. Pilih metode untuk tujuan baru.', { sample: event.sample, method: null, trial: null });
    case 'method':
      if (!p.sample || !separationMethodIds.includes(event.method) || event.method === p.method) return result('Pilih sampel dan periksa tujuan.');
      return result('Metode dipilih. Jalankan sampel baru.', { method: event.method, trial: null });
    case 'run': {
      if (!p.sample || !p.method || p.trial || event.serial !== p.serial || event.sample !== p.sample || event.method !== p.method ||
          p.serial >= Number.MAX_SAFE_INTEGER) return result('Siapkan uji dengan sampel dan metode yang aktif.');
      const trial = { id: p.serial + 1, sample: p.sample, method: p.method, reading: simulateSeparation(p.sample, p.method) };
      return result('Pengukuran tersedia. Bandingkan hasil dengan tujuan sampel.', { serial: trial.id, trial });
    }
    case 'reset':
      return p.trial?.id === event.id
        ? result('Sampel baru siap. Hasil yang sudah dicatat tetap di Jurnal.', { trial: null })
        : result('Pilih metode untuk menjalankan percobaan baru.');
    case 'record': {
      const trial = p.trial;
      if (!trial || trial.id !== event.id) return result('Jalankan metode aktif untuk mendapatkan hasil baru.');
      if (!reachesSeparationGoal(trial.sample, trial.reading)) {
        return result(trial.sample === 'sandAndSalt'
          ? 'Tujuan ini memerlukan cairan. Coba tahan pasir dengan saringan atau endapkan pasir lalu tuang cairan di atasnya.'
          : 'Garam masih terlarut. Coba metode yang memindahkan air dari wadah dan meninggalkan garam padat.');
      }
      if (p.records[trial.sample]?.id === trial.id) return result('Hasil uji ini sudah tercatat.');
      return result('Pengukuran tercatat di Jurnal.', { records: { ...p.records, [trial.sample]: trial } });
    }
    case 'finish': {
      if (separationCount(p) !== separationSampleIds.length) return result('Catat hasil yang memenuhi tujuan kedua sampel.');
      const hint = conclusionHint(event.answer);
      if (hint) return result(hint);
      return result('Kesimpulan M12 tercatat.', { conclusion: { ...correctConclusion }, completed: true, reward: 100 });
    }
  }
}

function invalid(): never { throw new Error('Data M12 tidak valid.'); }

function parseRun(run: SeparationRun, serial: number): SeparationRun {
  if (!run || !Number.isSafeInteger(run.id) || run.id < 1 || run.id > serial ||
      !separationSampleIds.includes(run.sample) || !separationMethodIds.includes(run.method) || !run.reading) return invalid();
  const reading = simulateSeparation(run.sample, run.method);
  if ((Object.keys(reading) as (keyof SeparationReading)[]).some(key => run.reading[key] !== reading[key])) return invalid();
  return { id: run.id, sample: run.sample, method: run.method, reading };
}

export function parseSeparation(raw: unknown): SeparationProgress {
  const p = raw as SeparationProgress;
  if (!p || typeof p !== 'object' || typeof p.accepted !== 'boolean' || typeof p.read !== 'boolean' ||
      (p.read && !p.accepted) || !Array.isArray(p.classified) || p.classified.some(id => !particleIds.includes(id)) ||
      new Set(p.classified).size !== p.classified.length || (!p.read && p.classified.length > 0) ||
      (p.sample !== null && !separationSampleIds.includes(p.sample)) ||
      (p.method !== null && (!p.sample || !separationMethodIds.includes(p.method))) ||
      !Number.isSafeInteger(p.serial) || p.serial < 0 || !p.records || typeof p.records !== 'object' ||
      Object.keys(p.records).some(id => !separationSampleIds.includes(id as SeparationSample)) ||
      typeof p.completed !== 'boolean') return invalid();
  if (!particlesReady(p) && (p.sample !== null || p.serial !== 0 || p.trial !== null || Object.keys(p.records).length)) return invalid();
  const trial = p.trial === null ? null : parseRun(p.trial, p.serial);
  if (trial && (trial.id !== p.serial || trial.sample !== p.sample || trial.method !== p.method)) return invalid();

  const records: SeparationProgress['records'] = {};
  const recordIds = new Set<number>();
  for (const sample of separationSampleIds) {
    if (!(sample in p.records)) continue;
    const run = parseRun(p.records[sample]!, p.serial);
    if (run.sample !== sample || !reachesSeparationGoal(sample, run.reading) || recordIds.has(run.id) ||
        (trial?.id === run.id && (trial.sample !== run.sample || trial.method !== run.method))) return invalid();
    records[sample] = run;
    recordIds.add(run.id);
  }
  if (p.completed
    ? recordIds.size !== separationSampleIds.length || !p.conclusion || !!conclusionHint(p.conclusion) || p.reward !== 100
    : p.conclusion !== null || p.reward !== 0) return invalid();

  return { accepted: p.accepted, read: p.read, classified: [...p.classified], sample: p.sample, method: p.method,
    serial: p.serial, trial, records, completed: p.completed, reward: p.reward, conclusion: p.completed ? { ...correctConclusion } : null };
}

export const separationSteps = (p: SeparationProgress) => [
  { title: 'Temui Kak Bima', detail: 'Terima tugas penyelidikan di Bengkel.', place: 'bima', done: p.accepted },
  { title: 'Catat bacaan', detail: 'Baca petunjuk model partikel dan alat pemisahan.', place: 'separationBook', done: p.read },
  { title: 'Kelompokkan partikel', detail: 'Tentukan unsur, senyawa, atau campuran.', place: 'particleBench', done: particlesReady(p) },
  { title: 'Pisahkan pasir', detail: 'Kumpulkan cairan dan catat kondisi garam.', place: 'separationBench', done: !!p.records.sandAndSalt },
  { title: 'Peroleh garam', detail: 'Catat apa yang tertinggal dan ke mana pelarut berpindah.', place: 'separationBench', done: !!p.records.saltwater },
  { title: 'Jelaskan pilihan', detail: 'Gunakan dua hasil pengukuran di Jurnal.', place: 'separationBench', done: p.completed },
];
