import {
  anatomy, anatomyIds, bodyControlIds, bodyLessons, nerveParts, nervePath, thermalConditions, thermalIds,
  type AnatomyId, type BodyControlId, type NervePart, type ThermalId,
} from '../data/bodyControlContent';

type Phase = 0 | 1 | 2;
export interface ThermalTrial { id: number; condition: ThermalId; phase: Phase }
export const initialCoreTenths = 370;
export const thermalPhaseMinutes = 5;

export function thermalReading(condition: ThermalId, phase: Phase) {
  const { ambientC, disturbance, response } = thermalConditions[condition];
  const multiplier = [0, 1, 1 / 3][phase];
  return {
    ambientC,
    coreTenths: initialCoreTenths + disturbance * multiplier,
    minutes: phase * thermalPhaseMinutes,
    response: phase === 0 ? 'Kondisi awal' : response,
  };
}

export interface BodyControlProgress {
  accepted: boolean;
  read: BodyControlId[];
  explained: BodyControlId[];
  nerve: { lamp: boolean; steps: number };
  anatomy: AnatomyId[];
  thermal: { serial: number; trial: ThermalTrial | null; records: Partial<Record<ThermalId, number>> };
  completed: boolean;
  reward: 0 | 100;
}

export const initialBodyControl = (): BodyControlProgress => ({
  accepted: false, read: [], explained: [], nerve: { lamp: false, steps: 0 },
  anatomy: [], thermal: { serial: 0, trial: null, records: {} }, completed: false, reward: 0,
});

export type BodyControlEvent =
  | { type: 'accept' }
  | { type: 'read'; episode: BodyControlId }
  | { type: 'stimulate' }
  | { type: 'neuron'; step: number; part: NervePart }
  | { type: 'anatomy'; part: AnatomyId; role: AnatomyId }
  | { type: 'thermalStart'; condition: ThermalId; serial: number }
  | { type: 'thermalStep'; id: number; phase: Phase }
  | { type: 'thermalRecord'; id: number }
  | { type: 'explain'; episode: BodyControlId; answer: string };

export function bodyEvidenceCount(p: BodyControlProgress, episode: BodyControlId) {
  if (episode === 'M15-E1') return p.nerve.steps;
  if (episode === 'M15-E2') return p.anatomy.length;
  return thermalIds.filter(id => p.thermal.records[id] !== undefined).length;
}

export const bodyEvidenceTotal = { 'M15-E1': nervePath.length, 'M15-E2': anatomyIds.length, 'M15-E3': thermalIds.length };
const ready = (p: BodyControlProgress, episode: BodyControlId) => bodyEvidenceCount(p, episode) === bodyEvidenceTotal[episode];

function eventEpisode(e: Exclude<BodyControlEvent, { type: 'accept' }>): BodyControlId {
  switch (e.type) {
    case 'read':
    case 'explain': return e.episode;
    case 'stimulate':
    case 'neuron': return 'M15-E1';
    case 'anatomy': return 'M15-E2';
    default: return 'M15-E3';
  }
}

export function bodyControlTransition(p: BodyControlProgress, event: BodyControlEvent) {
  const result = (message: string, update?: Partial<BodyControlProgress>) => ({
    progress: update ? { ...p, ...update } : p, message,
  });
  if (event.type === 'accept') {
    return p.accepted ? result('Pengantar guru sudah tercatat.') : result('Pengantar guru tercatat. Pilih salah satu episode.', { accepted: true });
  }
  if (!p.accepted) return result('Mulai dari pengantar Bu Ratri.');
  const episode = eventEpisode(event);
  if (!bodyControlIds.includes(episode)) return result('Pilih salah satu episode M15.');
  if (p.explained.includes(episode)) return result('Episode ini sudah selesai. Bukti tersedia di Jurnal.');
  if (event.type === 'read') {
    return p.read.includes(episode) ? result('Catatan model sudah dibaca.')
      : result('Catatan model tercatat. Gunakan alat untuk mengumpulkan bukti.', { read: [...p.read, episode] });
  }
  if (!p.read.includes(episode)) return result('Catat bacaan episode sebelum menggunakan model.');
  const { nerve, thermal } = p;
  switch (event.type) {
    case 'stimulate':
      return nerve.lamp ? result('Lampu virtual sudah menyala.')
        : result('Lampu menyala. Tentukan bagian yang menerima rangsang cahaya.', { nerve: { ...nerve, lamp: true } });
    case 'neuron':
      if (!nerve.lamp || nerve.steps >= nervePath.length || nerve.steps !== event.step) return result('Periksa posisi penanda pada jalur.');
      if (event.part !== nervePath[nerve.steps]) return result('Gunakan arah sinyal. Mulai dari penerima rangsang, lanjutkan ke otak, lalu ke efektor.');
      return result(nerveParts[event.part].role, { nerve: { lamp: true, steps: nerve.steps + 1 } });
    case 'anatomy':
      if (!anatomyIds.includes(event.part) || p.anatomy.includes(event.part)) return result('Pilih struktur yang belum dicatat.');
      if (event.part !== event.role) return result(anatomy[event.part].hint);
      return result('Pasangan struktur dan fungsi tercatat.', { anatomy: [...p.anatomy, event.part] });
    case 'thermalStart':
      if (!thermalIds.includes(event.condition) || thermal.serial !== event.serial ||
          thermal.records[event.condition] !== undefined || thermal.serial >= Number.MAX_SAFE_INTEGER) return result('Pilih kondisi yang belum dicatat.');
      return result('Kondisi awal diatur. Majukan waktu untuk melihat respons.', {
        thermal: { ...thermal, serial: thermal.serial + 1, trial: { id: thermal.serial + 1, condition: event.condition, phase: 0 } },
      });
    case 'thermalStep': {
      const trial = thermal.trial;
      if (!trial || trial.id !== event.id || trial.phase !== event.phase || trial.phase === 2) return result('Gunakan pembacaan dari uji aktif.');
      const phase: Phase = trial.phase === 0 ? 1 : 2;
      return result('Suhu inti dan respons diperbarui.', { thermal: { ...thermal, trial: { ...trial, phase } } });
    }
    case 'thermalRecord': {
      const trial = thermal.trial;
      if (!trial || trial.id !== event.id || trial.phase !== 2) return result('Majukan uji aktif sampai menit ke-10.');
      if (thermal.records[trial.condition] !== undefined) return result('Kondisi ini sudah tercatat.');
      return result('Data suhu dan respons tercatat di Jurnal.', {
        thermal: { ...thermal, trial: null, records: { ...thermal.records, [trial.condition]: trial.id } },
      });
    }
    case 'explain': {
      if (!ready(p, episode)) return result('Lengkapi bukti episode dahulu.');
      const lesson = bodyLessons[episode];
      if (lesson.answer !== event.answer) return result(lesson.hint);
      const explained = [...p.explained, episode];
      const completed = explained.length === bodyControlIds.length;
      return result(completed ? 'Tiga episode selesai. Bab M15 tuntas.' : 'Episode selesai. Bukti tersimpan di Jurnal.',
        { explained, completed, reward: completed ? 100 : 0 });
    }
  }
}

function validList<T>(list: unknown, choices: readonly T[]): list is T[] {
  return Array.isArray(list) && list.length <= choices.length && new Set(list).size === list.length && list.every(id => choices.includes(id));
}

function invalid(): never { throw new Error('Data M15 tidak valid.'); }

export function parseBodyControl(raw: unknown): BodyControlProgress {
  const p = raw as BodyControlProgress;
  if (!p || typeof p.accepted !== 'boolean' || !validList(p.read, bodyControlIds) ||
      !validList(p.explained, bodyControlIds) || !validList(p.anatomy, anatomyIds) ||
      (!p.accepted && p.read.length > 0) || !p.nerve || typeof p.nerve.lamp !== 'boolean' ||
      !Number.isInteger(p.nerve.steps) || p.nerve.steps < 0 || p.nerve.steps > nervePath.length ||
      (p.nerve.lamp && !p.read.includes('M15-E1')) || (p.nerve.steps > 0 && !p.nerve.lamp) ||
      (p.anatomy.length > 0 && !p.read.includes('M15-E2')) || !p.thermal) return invalid();
  const { serial, trial, records } = p.thermal;
  if (!Number.isSafeInteger(serial) || serial < 0 || (serial > 0 && !p.read.includes('M15-E3')) ||
      !records || typeof records !== 'object' || Array.isArray(records) ||
      Object.keys(records).some(id => !thermalIds.includes(id as ThermalId))) return invalid();
  const ids = new Set<number>();
  const parsedRecords: BodyControlProgress['thermal']['records'] = {};
  for (const condition of thermalIds) {
    if (!Object.hasOwn(records, condition)) continue;
    const id = records[condition]!;
    if (!Number.isSafeInteger(id) || id < 1 || id > serial || ids.has(id)) return invalid();
    ids.add(id);
    parsedRecords[condition] = id;
  }
  if (trial !== null && (!trial || trial.id < 1 || trial.id !== serial || ids.has(trial.id) ||
      !thermalIds.includes(trial.condition) || parsedRecords[trial.condition] !== undefined ||
      ![0, 1, 2].includes(trial.phase))) return invalid();
  if (p.explained.some(id => !p.read.includes(id) || !ready(p, id))) return invalid();
  const completed = p.explained.length === bodyControlIds.length;
  if (p.completed !== completed || p.reward !== (completed ? 100 : 0)) return invalid();
  return {
    accepted: p.accepted, read: [...p.read], explained: [...p.explained], nerve: { lamp: p.nerve.lamp, steps: p.nerve.steps },
    anatomy: [...p.anatomy], thermal: { serial, trial: trial ? { id: trial.id, condition: trial.condition, phase: trial.phase } : null, records: parsedRecords },
    completed, reward: completed ? 100 : 0,
  };
}

export function bodyControlSteps(p: BodyControlProgress) {
  return [
    { place: 'ratri', title: 'Temui Bu Ratri', detail: 'Baca pengantar guru di Pos Warga Sehat.', done: p.accepted },
    ...bodyControlIds.map(id => ({
      place: 'bodyControlBench', title: bodyLessons[id].title, detail: 'Gunakan model, catat bukti, dan simpan penjelasan.',
      done: p.explained.includes(id),
    })),
  ];
}
