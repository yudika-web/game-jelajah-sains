import {
  corrosionDays, corrosionFactors, factorLabels, referenceCoupon, type CorrosionFactor, type CouponSetup,
} from '../data/corrosionContent';

export interface CorrosionPlan { factor: CorrosionFactor | null; coupon: CouponSetup }
export interface CorrosionTrial { id: number; day: number }

const initialPlan = (): CorrosionPlan => ({ factor: null, coupon: { ...referenceCoupon } });

export function comparisonCoupon(factor: CorrosionFactor): CouponSetup {
  return { ...referenceCoupon, [factor]: !referenceCoupon[factor] };
}

export function designIssue({ factor, coupon }: CorrosionPlan): string {
  if (!factor) return 'Tentukan variabel yang akan dibandingkan.';
  const changed = corrosionFactors.filter(key => coupon[key] !== referenceCoupon[key]);
  if (!changed.length) return 'Ubah kondisi B untuk variabel yang kamu pilih.';
  if (changed.length > 1) return 'Lebih dari satu faktor berubah. Samakan faktor lain pada A dan B.';
  if (changed[0] !== factor) return `Periksa variabel yang dipilih. Saat ini yang berubah adalah ${factorLabels[changed[0]].name.toLowerCase()}.`;
  return '';
}

export function rustCoverage(coupon: Readonly<CouponSetup>, day: number) {
  const rate = !coupon.water || coupon.coating ? 0 : coupon.salt ? 9 : 4;
  return Math.min(100, rate * day);
}

export const rustRate = (coupon: Readonly<CouponSetup>) =>
  (rustCoverage(coupon, corrosionDays) - rustCoverage(coupon, 0)) / corrosionDays;

export function fasterCoupon(coupon: Readonly<CouponSetup>) {
  return rustRate(coupon) > rustRate(referenceCoupon) ? 'B' : 'A';
}

export interface CorrosionProgress {
  accepted: boolean;
  read: boolean;
  demo: 'ready' | 'observed' | 'recorded';
  plan: CorrosionPlan;
  revision: number;
  trial: CorrosionTrial | null;
  comparisons: Partial<Record<CorrosionFactor, number>>;
  completed: boolean;
  reward: 0 | 100;
}

export const initialCorrosion = (): CorrosionProgress => ({
  accepted: false, read: false, demo: 'ready', plan: initialPlan(), revision: 0,
  trial: null, comparisons: {}, completed: false, reward: 0,
});

export type CorrosionEvent =
  | { type: 'accept' | 'read' | 'demo' }
  | { type: 'demoRecord'; observation: string }
  | { type: 'factor'; factor: CorrosionFactor }
  | { type: 'adjust'; factor: CorrosionFactor; value: boolean }
  | { type: 'start'; revision: number }
  | { type: 'step'; id: number; day: number }
  | { type: 'reset'; id: number }
  | { type: 'record'; id: number; observation: string; faster: string }
  | { type: 'finish'; rust: string; bubbles: string };

export const corrosionCount = (p: CorrosionProgress) => corrosionFactors.filter(f => p.comparisons[f] !== undefined).length;

export function corrosionTransition(p: CorrosionProgress, event: CorrosionEvent) {
  const result = (message: string, update?: Partial<CorrosionProgress>) => ({
    message, progress: update ? { ...p, ...update } : p,
  });
  if (p.completed) return result('M18 selesai. Bukti dapat dibaca di Jurnal.');
  if (event.type === 'accept') {
    return p.accepted ? result('Tugas sudah diterima.') : result('Tugas diterima. Baca Buku Reaksi dan Korosi.', { accepted: true });
  }
  if (!p.accepted) return result('Temui Kak Bima untuk menerima tugas.');
  if (event.type === 'read') {
    return p.read ? result('Bacaan sudah dicatat.') : result('Bacaan tercatat. Pilih meja indikator atau stasiun uji.', { read: true });
  }
  if (!p.read) return result('Catat bacaan model dahulu.');
  switch (event.type) {
    case 'demo':
      return p.demo === 'ready'
        ? result('Dua wadah sudah diuji. Bandingkan yang terlihat.', { demo: 'observed' })
        : result('Periksa kedua wadah pada model.');
    case 'demoRecord':
      if (p.demo !== 'observed') return result('Jalankan demonstrasi untuk mendapatkan pengamatan.');
      if (event.observation !== 'bubbles') return result('Bandingkan gelembung pada kedua wadah.');
      return result('Pengamatan gelembung tercatat.', { demo: 'recorded' });
    case 'factor':
      if (!corrosionFactors.includes(event.factor) || p.plan.factor === event.factor || p.revision >= Number.MAX_SAFE_INTEGER) return result('Periksa variabel yang dipilih.');
      return result('Variabel dipilih. Atur hanya satu perbedaan pada kupon B.', {
        plan: { ...p.plan, factor: event.factor }, trial: null, revision: p.revision + 1,
      });
    case 'adjust':
      if (!corrosionFactors.includes(event.factor) || typeof event.value !== 'boolean' ||
          p.plan.coupon[event.factor] === event.value || p.revision >= Number.MAX_SAFE_INTEGER) return result('Periksa pengaturan kupon.');
      return result('Kondisi kupon B diperbarui.', {
        plan: { ...p.plan, coupon: { ...p.plan.coupon, [event.factor]: event.value } },
        trial: null, revision: p.revision + 1,
      });
    case 'start': {
      if (event.revision !== p.revision || p.trial || p.revision >= Number.MAX_SAFE_INTEGER) return result('Gunakan rancangan dan uji aktif.');
      const issue = designIssue(p.plan);
      if (issue) return result(issue);
      return result('Kondisi hari ke-0 tercatat. Majukan waktu simulasi.', { revision: p.revision + 1, trial: { id: p.revision + 1, day: 0 } });
    }
    case 'step':
      if (!p.trial || p.trial.id !== event.id || p.trial.day !== event.day || p.trial.day === corrosionDays) return result('Gunakan hari terakhir pada uji aktif.');
      return result('Permukaan kupon diperbarui.', { trial: { id: p.trial.id, day: p.trial.day + 1 } });
    case 'reset':
      return p.trial?.id === event.id
        ? result('Uji aktif diulang dari rancangan terakhir. Catatan di Jurnal tetap tersedia.', { trial: null })
        : result('Pilih uji aktif yang akan diulang.');
    case 'record': {
      const { trial, plan } = p;
      if (!trial || trial.id !== event.id || trial.day !== corrosionDays || !plan.factor) return result('Lengkapi pembacaan sampai hari terakhir.');
      if (p.comparisons[plan.factor] === trial.id) return result('Uji ini sudah tercatat.');
      if (event.observation !== 'spots') return result('Bandingkan bercak jingga-cokelat yang terlihat pada hari ke-0 dan hari terakhir.');
      if (event.faster !== fasterCoupon(plan.coupon)) return result('Bandingkan kedua angka laju rata-rata pada tabel.');
      return result('Pengamatan dan perbandingan laju tercatat di Jurnal.', {
        comparisons: { ...p.comparisons, [plan.factor]: trial.id },
      });
    }
    case 'finish':
      if (p.demo !== 'recorded' || !corrosionCount(p)) return result('Catat satu perbandingan korosi dan pengamatan indikator reaksi.');
      if (event.rust !== 'new') return result('Gunakan bacaan tentang besi, air, dan oksigen untuk menjelaskan bercak karat.');
      if (event.bubbles !== 'gas') return result('Tinjau perbedaan antara melihat gelembung dan mengetahui identitas gas.');
      return result('Kesimpulan reaksi tercatat.', { completed: true, reward: 100 });
  }
}

function invalid(): never { throw new Error('Data M18 tidak valid.'); }

export function parseCorrosion(raw: unknown): CorrosionProgress {
  const p = raw as CorrosionProgress;
  if (!p || typeof p.accepted !== 'boolean' || typeof p.read !== 'boolean' || (p.read && !p.accepted) ||
      !['ready', 'observed', 'recorded'].includes(p.demo) || !p.plan || !p.plan.coupon ||
      (p.plan.factor !== null && !corrosionFactors.includes(p.plan.factor)) ||
      corrosionFactors.some(factor => typeof p.plan.coupon[factor] !== 'boolean') ||
      !Number.isSafeInteger(p.revision) || p.revision < 0 || !p.comparisons || typeof p.comparisons !== 'object' ||
      Array.isArray(p.comparisons) || Object.keys(p.comparisons).some(id => !corrosionFactors.includes(id as CorrosionFactor)) ||
      (!p.read && (p.demo !== 'ready' || p.revision !== 0)) ||
      (p.revision === 0 && (p.plan.factor !== null || corrosionFactors.some(f => p.plan.coupon[f] !== referenceCoupon[f])))) return invalid();
  const trial = p.trial;
  if (trial !== null && (!trial || p.revision < 1 || trial.id !== p.revision ||
      !Number.isInteger(trial.day) || trial.day < 0 || trial.day > corrosionDays || designIssue(p.plan))) return invalid();

  const comparisons: CorrosionProgress['comparisons'] = {};
  const ids = new Set<number>();
  for (const factor of corrosionFactors) {
    if (!Object.hasOwn(p.comparisons, factor)) continue;
    const id = p.comparisons[factor]!;
    if (!Number.isSafeInteger(id) || id < 1 || id > p.revision || ids.has(id) ||
        (id === trial?.id && (p.plan.factor !== factor || trial.day !== corrosionDays))) return invalid();
    ids.add(id);
    comparisons[factor] = id;
  }
  if (typeof p.completed !== 'boolean' || p.reward !== (p.completed ? 100 : 0) ||
      (p.completed && (p.demo !== 'recorded' || !ids.size))) return invalid();

  const { water, salt, coating } = p.plan.coupon;
  return { accepted: p.accepted, read: p.read, demo: p.demo, revision: p.revision,
    plan: { factor: p.plan.factor, coupon: { water, salt, coating } },
    trial: trial ? { id: trial.id, day: trial.day } : null, comparisons, completed: p.completed, reward: p.reward };
}

export function corrosionSteps(p: CorrosionProgress) {
  return [
    { place: 'bima', title: 'Temui Kak Bima', detail: 'Terima tugas di Bengkel.', done: p.accepted },
    { place: 'corrosionBook', title: 'Catat bacaan', detail: 'Pelajari korosi dan tanda reaksi.', done: p.read },
    { place: 'reactionBench', title: 'Amati indikator reaksi', detail: 'Bandingkan dua wadah model.', done: p.demo === 'recorded' },
    { place: 'corrosionBench', title: 'Bandingkan laju korosi', detail: 'Ubah satu faktor dan catat dua kupon dari hari ke-0.', done: corrosionCount(p) > 0 },
    { place: 'corrosionBench', title: 'Jelaskan hasil', detail: 'Tulis kesimpulan dari kedua bukti di Jurnal.', done: p.completed },
  ];
}
