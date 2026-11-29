import {
  comparatorIds, fermentationInterval, genotypes, seedsEpisodes, seedsPerRound, seedsSampleSeed, seedsSteps,
  type Comparator, type Genotype, type SeedsEpisode,
} from '../data/seedsContent';

type Parents = [Genotype | null, Genotype | null];
type Cross = [Genotype, Genotype];

export function punnett([a, b]: Cross): Genotype[] {
  return Array.from(a).flatMap(left => Array.from(b, right => (left + right === 'pP' ? 'Pp' : left + right) as Genotype));
}

export function purpleChance(parents: Cross) {
  return punnett(parents).filter(child => child !== 'pp').length * 25;
}

export function sampleOffspring(parents: Cross, rounds: number): Genotype[][] {
  const grid = punnett(parents);
  let seed = seedsSampleSeed;
  return Array.from({ length: rounds }, () => Array.from({ length: seedsPerRound }, () => {
    // Use the high two bits of a reproducible, unsigned 32-bit sequence.
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return grid[seed >>> 30];
  }));
}

export function doughReading(step: number) {
  return {
    minutes: step * fermentationInterval,
    yeast: { doughMl: [100, 108, 118, 133][step], gasMl: [0, 16, 36, 66][step] },
    control: { doughMl: 100, gasMl: 0 },
  };
}

interface Trial { id: number; step: number }
interface Episode { revision: number; trial: Trial | null; done: boolean }
export interface SeedsProgress {
  accepted: boolean;
  read: boolean;
  seed: Episode & { parents: Parents; prediction: number | null };
  ferment: Episode & { comparator: Comparator | null };
  completed: boolean;
  reward: 0 | 100;
}

export const initialSeeds = (): SeedsProgress => ({
  accepted: false, read: false,
  seed: { parents: [null, null], prediction: null, revision: 0, trial: null, done: false },
  ferment: { comparator: null, revision: 0, trial: null, done: false },
  completed: false, reward: 0,
});

export type SeedsEvent =
  | { type: 'accept' } | { type: 'read' }
  | { type: 'parent'; slot: 0 | 1; genotype: Genotype }
  | { type: 'predict'; value: number }
  | { type: 'comparator'; comparator: Comparator }
  | { type: 'start'; episode: SeedsEpisode; revision: number }
  | { type: 'step'; episode: SeedsEpisode; id: number; step: number }
  | { type: 'reset'; episode: SeedsEpisode; id: number }
  | { type: 'finish'; episode: SeedsEpisode; id: number; reasoning: string };

export function hasParents(parents: Parents): parents is Cross { return parents[0] !== null && parents[1] !== null; }

export function setupHint(p: SeedsProgress, episode: SeedsEpisode) {
  if (episode === 'seed') {
    if (!hasParents(p.seed.parents)) return 'Pilih alel untuk kedua induk.';
    return p.seed.prediction === null ? 'Gunakan kotak Punnett untuk mencatat prediksi terlebih dahulu.' : '';
  }
  if (!p.ferment.comparator) return 'Pilih pembanding untuk adonan yang diberi ragi.';
  return p.ferment.comparator === 'noYeast' ? '' : 'Samakan porsi dan suhu. Ubah hanya pemberian ragi.';
}

function episodeFor(event: Exclude<SeedsEvent, { type: 'accept' | 'read' }>): SeedsEpisode {
  if (event.type === 'parent' || event.type === 'predict') return 'seed';
  if (event.type === 'comparator') return 'ferment';
  return event.episode;
}

const mixedCross = (prediction: number | null) => prediction !== null && prediction > 0 && prediction < 100;

export function seedsTransition(p: SeedsProgress, event: SeedsEvent) {
  const result = (message: string, update?: Partial<SeedsProgress>) => ({
    message, progress: update ? { ...p, ...update } : p,
  });
  if (p.completed) return result('M19 selesai. Bukti tersedia di Jurnal.');
  if (event.type === 'accept') {
    return p.accepted ? result('Tugas sudah diterima.') : result('Tugas diterima. Baca buku sebelum menggunakan model.', { accepted: true });
  }
  if (!p.accepted) return result('Terima tugas dari Bu Sari dahulu.');
  if (event.type === 'read') {
    return p.read ? result('Bacaan sudah tercatat.') : result('Bacaan tercatat. Kedua percobaan dapat dimulai.', { read: true });
  }
  if (!p.read) return result('Catat bacaan terlebih dahulu.');
  const episode = episodeFor(event);
  if (!seedsEpisodes.includes(episode)) return result('Pilih stasiun model yang sesuai.');
  const state = p[episode];
  if (state.done) return result('Bukti bagian ini sudah tercatat.');
  const canRevise = state.revision < Number.MAX_SAFE_INTEGER;
  switch (event.type) {
    case 'parent': {
      const { parents } = p.seed;
      if ((event.slot !== 0 && event.slot !== 1) || !genotypes.includes(event.genotype) ||
          parents[event.slot] === event.genotype || !canRevise) return result('Periksa pilihan induk.');
      const next: Parents = [...parents];
      next[event.slot] = event.genotype;
      return result('Pilihan alel induk diperbarui.', { seed: { ...p.seed, parents: next, prediction: null, trial: null, revision: state.revision + 1 } });
    }
    case 'predict': {
      const { parents } = p.seed;
      if (!hasParents(parents)) return result('Pilih alel untuk kedua induk.');
      if (p.seed.prediction !== null || !canRevise) return result('Prediksi sudah tercatat untuk pasangan ini.');
      if (event.value !== purpleChance(parents)) return result('Hitung kotak yang memuat P. Setiap kotak mewakili 25 poin persentase.');
      return result('Prediksi peluang tercatat. Jalankan sampel untuk membandingkannya.', {
        seed: { ...p.seed, prediction: event.value, revision: state.revision + 1 },
      });
    }
    case 'comparator':
      if (!comparatorIds.includes(event.comparator) || p.ferment.comparator === event.comparator || !canRevise) return result('Periksa pilihan pembanding.');
      return result('Pembanding dipilih. Tinjau faktor yang dibuat sama.', {
        ferment: { ...p.ferment, comparator: event.comparator, revision: state.revision + 1, trial: null },
      });
    case 'start': {
      if (state.revision !== event.revision || state.trial || !canRevise) return result('Gunakan konfigurasi yang aktif.');
      const hint = setupHint(p, episode);
      if (hint) return result(hint);
      const id = state.revision + 1;
      return result('Kondisi awal tercatat.', { [episode]: { ...state, revision: id, trial: { id, step: 0 } } });
    }
    case 'step':
      if (!state.trial || state.trial.id !== event.id || state.trial.step !== event.step || state.trial.step === seedsSteps) return result('Gunakan langkah terakhir dari uji aktif.');
      return result('Pembacaan model diperbarui.', { [episode]: { ...state, trial: { id: event.id, step: event.step + 1 } } });
    case 'reset':
      if (state.trial?.id !== event.id) return result('Pilih uji aktif yang akan diulang.');
      return result('Uji siap dimulai lagi dengan pilihan yang sama.', { [episode]: { ...state, trial: null } });
    case 'finish': {
      if (!state.trial || state.trial.id !== event.id || state.trial.step !== seedsSteps) return result('Lengkapi tiga langkah dan baca tabel hasil.');
      if (episode === 'seed' && !mixedCross(p.seed.prediction)) return result('Pilih induk yang memungkinkan kedua warna untuk menguji peluang dan hasil sampel.');
      const correct = episode === 'seed' ? 'sampling' : 'yeastGas';
      if (event.reasoning !== correct) return result(episode === 'seed'
        ? 'Bandingkan prediksi dengan bagian ungu pada setiap putaran. Peluang berlaku untuk setiap pengambilan acak dalam model.'
        : 'Bandingkan perubahan volume dan gas pada dua adonan. Pemberian ragi adalah satu faktor yang berbeda.');
      const completed = p.seed.done || p.ferment.done;
      return result(completed ? 'Kedua bukti tercatat. Bab M19 tuntas.' : 'Bukti bagian ini tercatat di Jurnal.', {
        [episode]: { ...state, done: true }, completed, reward: completed ? 100 : 0,
      });
    }
  }
}

function invalid(): never { throw new Error('Data M19 tidak valid.'); }

function parseEpisode(raw: Episode, eligible: boolean, read: boolean): Episode {
  if (!raw || !Number.isSafeInteger(raw.revision) || raw.revision < 0 || (!read && raw.revision !== 0) ||
      typeof raw.done !== 'boolean') return invalid();
  const { trial } = raw;
  if (trial !== null && (!trial || !eligible || trial.id !== raw.revision || trial.id < 1 ||
      !Number.isInteger(trial.step) || trial.step < 0 || trial.step > seedsSteps)) return invalid();
  if (raw.done && trial?.step !== seedsSteps) return invalid();
  return { revision: raw.revision, done: raw.done, trial: trial ? { id: trial.id, step: trial.step } : null };
}

export function parseSeeds(raw: unknown): SeedsProgress {
  const p = raw as SeedsProgress;
  if (!p || typeof p.accepted !== 'boolean' || typeof p.read !== 'boolean' || (p.read && !p.accepted) ||
      !p.seed || !p.ferment || !Array.isArray(p.seed.parents) || p.seed.parents.length !== 2 ||
      p.seed.parents.some(g => g !== null && !genotypes.includes(g))) return invalid();
  const parents: Parents = [...p.seed.parents];
  const { prediction } = p.seed;
  const { comparator } = p.ferment;
  if ((prediction !== null && (!hasParents(parents) || purpleChance(parents) !== prediction)) ||
      (parents.some(g => g !== null) && p.seed.revision < 1) ||
      (comparator !== null && (!comparatorIds.includes(comparator) || p.ferment.revision < 1))) return invalid();
  const seed = parseEpisode(p.seed, prediction !== null, p.read);
  const ferment = parseEpisode(p.ferment, comparator === 'noYeast', p.read);
  if (seed.done && !mixedCross(prediction)) return invalid();
  const completed = seed.done && ferment.done;
  if (p.completed !== completed || p.reward !== (completed ? 100 : 0)) return invalid();
  return { accepted: p.accepted, read: p.read, seed: { ...seed, parents, prediction },
    ferment: { ...ferment, comparator }, completed, reward: completed ? 100 : 0 };
}

export function seedMissionSteps(p: SeedsProgress) {
  return [
    { place: 'sari', title: 'Temui Bu Sari', detail: 'Terima tugas penyelidikan di Kebun.', done: p.accepted },
    { place: 'seedsBook', title: 'Catat bacaan', detail: 'Pelajari alel dan peran ragi.', done: p.read },
    { place: 'inheritanceBench', title: 'Bandingkan peluang dan sampel', detail: 'Pilih induk dan uji tiga putaran persilangan.', done: p.seed.done },
    { place: 'fermentationBench', title: 'Bandingkan adonan', detail: 'Uji pembanding dan jelaskan peran ragi.', done: p.ferment.done },
  ];
}
