import {
  initialMirrorAngle, mirrorLimits, mirrorStep, optics, pendulumCycles, pendulumHalfStepMs,
  soundCycles, soundIds, soundWindowMs, type SoundId,
} from '../data/lighthouseContent';

export const pendulumHalfSteps = pendulumCycles * 2;

export function pendulumReading(halfSteps: number) {
  const elapsedMs = halfSteps * pendulumHalfStepMs;
  return { elapsedMs, cycles: Math.floor(halfSteps / 2) };
}

export function soundReading(source: SoundId) {
  const cycles = soundCycles[source];
  return { cycles, windowMs: soundWindowMs, frequencyHz: cycles * 1000 / soundWindowMs };
}

function validMirrorAngle(angle: number) {
  return Number.isInteger(angle) && angle >= mirrorLimits.min && angle <= mirrorLimits.max && angle % mirrorStep === 0;
}

export function traceLighthouseBeam(angle: number) {
  const { source, mirror, receiver, width, height } = optics;
  const radians = angle * Math.PI / 180;
  const surface = { x: Math.cos(radians), y: Math.sin(radians) };
  const normal = { x: surface.y, y: -surface.x };
  const incomingLength = Math.hypot(mirror.x - source.x, mirror.y - source.y);
  const incoming = { x: (mirror.x - source.x) / incomingLength, y: (mirror.y - source.y) / incomingLength };
  const dot = incoming.x * normal.x + incoming.y * normal.y;
  const ray = { x: incoming.x - 2 * dot * normal.x, y: incoming.y - 2 * dot * normal.y };
  const length = Math.min(
    Math.abs(ray.x) < 1e-9 ? Infinity : ((ray.x > 0 ? width : 0) - mirror.x) / ray.x,
    Math.abs(ray.y) < 1e-9 ? Infinity : ((ray.y > 0 ? height : 0) - mirror.y) / ray.y,
  );
  const toReceiver = (receiver.y - mirror.y) / ray.y;
  const receiverX = mirror.x + toReceiver * ray.x;
  const hit = toReceiver > 0 && toReceiver <= length && Math.abs(receiverX - receiver.x) <= receiver.widthM / 2;
  const distance = hit ? toReceiver : length;
  const end = { x: mirror.x + distance * ray.x, y: mirror.y + distance * ray.y };
  const incidenceDeg = Math.round(Math.acos(Math.min(1, Math.abs(dot))) * 180 / Math.PI);
  return { normal, end, hit, incidenceDeg };
}

const correct = { period: '1.5', sound: 'B', light: 'reflection' };

export interface LighthouseProgress {
  accepted: boolean;
  read: boolean;
  halfSteps: number;
  periodSeconds: number | null;
  sounds: Record<SoundId, boolean>;
  mirrorAngle: number;
  recordedAngle: number | null;
  restored: boolean;
  conclusion: typeof correct | null;
  completed: boolean;
  reward: 0 | 100;
}

export const initialLighthouse = (): LighthouseProgress => ({
  accepted: false, read: false, halfSteps: 0, periodSeconds: null, sounds: { A: false, B: false },
  mirrorAngle: initialMirrorAngle, recordedAngle: null, restored: false, conclusion: null, completed: false, reward: 0,
});

export type LighthouseEvent =
  | { type: 'accept' | 'read' | 'restore' }
  | { type: 'tick'; from: number }
  | { type: 'period'; seconds: number }
  | { type: 'sound'; source: SoundId }
  | { type: 'turn'; from: number; direction: -1 | 1 }
  | { type: 'beam'; angle: number }
  | { type: 'finish'; answer: typeof correct };

export function lighthouseEvidenceCount(p: LighthouseProgress) {
  return Number(p.periodSeconds !== null) + soundIds.filter(id => p.sounds[id]).length + Number(p.recordedAngle !== null);
}

const correctConclusion = (answer: typeof correct) =>
  answer.period === correct.period && answer.sound === correct.sound && answer.light === correct.light;
const expectedPeriod = pendulumReading(pendulumHalfSteps).elapsedMs / 1000 / pendulumCycles;

export function lighthouseTransition(p: LighthouseProgress, event: LighthouseEvent): { progress: LighthouseProgress; message: string } {
  const result = (message: string, update?: Partial<LighthouseProgress>) => ({
    progress: update ? { ...p, ...update } : p, message,
  });
  if (p.completed) return result('Catatan M11 sudah selesai.');
  if (event.type === 'accept') {
    return p.accepted ? result('Tugas sudah diterima.') : result('Baca panduan sebelum menguji alat.', { accepted: true });
  }
  if (!p.accepted) return result('Minta tugas dari Kak Lestari di Pos Pesisir.');
  if (event.type === 'read') {
    return p.read ? result('Bacaan sudah tercatat.') : result('Panduan tercatat. Datangi stasiun uji di dermaga.', { read: true });
  }
  if (!p.read) return result('Catat bacaan tentang getaran, bunyi, dan cahaya.');
  switch (event.type) {
    case 'tick':
      if (p.halfSteps !== event.from || p.halfSteps === pendulumHalfSteps) return result('Lihat hitungan dan waktu pada alat.');
      return result('Posisi bandul dan stopwatch diperbarui.', { halfSteps: p.halfSteps + 1 });
    case 'period':
      if (p.halfSteps !== pendulumHalfSteps) return result('Ukur empat ayunan lengkap dahulu.');
      if (p.periodSeconds !== null) return result('Periode sudah tercatat.');
      if (event.seconds !== expectedPeriod) return result('Bagi waktu total pada stopwatch dengan jumlah ayunan lengkap.');
      return result('Periode bandul tercatat dalam detik.', { periodSeconds: expectedPeriod });
    case 'sound':
      if (!soundIds.includes(event.source) || p.sounds[event.source]) return result('Baca kedua pengukuran pada grafik.');
      return result(`Sumber ${event.source} tercatat.`, { sounds: { ...p.sounds, [event.source]: true } });
    case 'turn': {
      const angle = event.from + event.direction * mirrorStep;
      if (p.restored || event.from !== p.mirrorAngle || Math.abs(event.direction) !== 1 || !validMirrorAngle(angle)) return result('Lihat posisi cermin pada alat.');
      return result('Sudut cermin dan lintasan berkas diperbarui.', { mirrorAngle: angle, recordedAngle: null });
    }
    case 'beam':
      if (p.restored || p.recordedAngle !== null) return result('Jalur ini sudah tercatat.');
      if (event.angle !== p.mirrorAngle || !traceLighthouseBeam(p.mirrorAngle).hit) return result('Berkas belum mengenai penerima. Putar cermin satu langkah, lalu periksa garis pantul.');
      return result('Penerima menangkap cahaya. Jalur tercatat.', { recordedAngle: p.mirrorAngle });
    case 'restore':
      if (p.restored) return result('Penanda sudah menyala. Jelaskan hasilnya di Jurnal.');
      if (lighthouseEvidenceCount(p) !== 4) return result('Catat periode, kedua frekuensi, dan jalur berkas yang mencapai penerima.');
      return result('Penanda mercusuar menyala. Jelaskan ketiga hasil di Jurnal.', { restored: true });
    case 'finish': {
      if (!p.restored) return result('Pulihkan penanda mercusuar dahulu.');
      const { answer } = event;
      if (answer.period !== correct.period) return result('Gunakan waktu total dibagi jumlah ayunan pada catatan bandul.');
      if (answer.sound !== correct.sound) return result('Bandingkan jumlah getaran pada rentang waktu yang sama.');
      if (answer.light !== correct.light) return result('Lihat sudut datang dan sudut pantul yang diukur dari garis normal.');
      return result('Kesimpulan M11 tercatat.', { conclusion: { ...correct }, completed: true, reward: 100 });
    }
  }
}

export function parseLighthouse(raw: unknown): LighthouseProgress {
  const p = raw as LighthouseProgress;
  const invalid = () => { throw new Error('Data M11 tidak valid.'); };
  if (!p || typeof p !== 'object' || typeof p.accepted !== 'boolean' || typeof p.read !== 'boolean' ||
      !Number.isInteger(p.halfSteps) || p.halfSteps < 0 || p.halfSteps > pendulumHalfSteps ||
      !p.sounds || soundIds.some(id => typeof p.sounds[id] !== 'boolean') ||
      !validMirrorAngle(p.mirrorAngle) || typeof p.restored !== 'boolean' || typeof p.completed !== 'boolean') return invalid();
  if (
    (!p.accepted && p.read) ||
    (!p.read && (p.halfSteps !== 0 || p.sounds.A || p.sounds.B || p.mirrorAngle !== initialMirrorAngle || p.recordedAngle !== null)) ||
    (p.periodSeconds !== null && (p.halfSteps !== pendulumHalfSteps || p.periodSeconds !== expectedPeriod)) ||
    (p.recordedAngle !== null && (p.recordedAngle !== p.mirrorAngle || !traceLighthouseBeam(p.mirrorAngle).hit)) ||
    (p.restored && lighthouseEvidenceCount(p) !== 4) ||
    (p.completed ? !p.restored || !p.conclusion || !correctConclusion(p.conclusion) || p.reward !== 100
      : p.conclusion !== null || p.reward !== 0)
  ) return invalid();
  return {
    accepted: p.accepted, read: p.read, halfSteps: p.halfSteps, periodSeconds: p.periodSeconds,
    sounds: { A: p.sounds.A, B: p.sounds.B }, mirrorAngle: p.mirrorAngle, recordedAngle: p.recordedAngle,
    restored: p.restored, conclusion: p.completed ? { ...correct } : null, completed: p.completed, reward: p.reward,
  };
}

export const lighthouseSteps = (p: LighthouseProgress) => [
  { title: 'Temui Kak Lestari', detail: 'Terima tugas di Pos Pesisir.', place: 'coastLestari', done: p.accepted },
  { title: 'Catat bacaan', detail: 'Temukan cara mengukur getaran dan memantulkan cahaya.', place: 'lighthouseBook', done: p.read },
  { title: 'Ukur bandul', detail: 'Hitung periode dari beberapa ayunan lengkap.', place: 'lighthouseStation', done: p.periodSeconds !== null },
  { title: 'Bandingkan bunyi', detail: 'Ukur dua sumber pada waktu yang sama.', place: 'lighthouseStation', done: p.sounds.A && p.sounds.B },
  { title: 'Pulihkan penanda', detail: 'Catat jalur pantul yang mencapai penerima.', place: 'lighthouseStation', done: p.restored },
  { title: 'Jelaskan hasil', detail: 'Buka Jurnal dan gunakan ketiga hasil pengukuran.', place: 'lighthouseStation', done: p.completed },
];
