import { albumIds, albumSpecimens, isAlbumId, legacyAlbumIds, type AlbumGroup, type AlbumId, type AlbumTrait } from '../data/albumContent';

type Classification = Partial<Record<AlbumId, { group: AlbumGroup; reason: AlbumTrait }>>;
type Observation = AlbumTrait | 'legacy';

export interface AlbumProgress {
  version: 2;
  accepted: boolean;
  scope: boolean;
  guide: boolean;
  observations: Partial<Record<AlbumId, Observation>>;
  classification: Classification | null;
  conclusion: 'leg-count' | null;
  completed: boolean;
  reward: 0 | 100;
  firstCompletedAt: string | null;
}

export const initialAlbum = (): AlbumProgress => ({
  version: 2, accepted: false, scope: false, guide: false, observations: {},
  classification: null, conclusion: null, completed: false, reward: 0, firstCompletedAt: null,
});

export function hasAlbumClassification(answers: unknown, ids: readonly AlbumId[]): answers is Classification {
  if (!answers || typeof answers !== 'object' || Array.isArray(answers) || Object.keys(answers).length !== ids.length) return false;
  const choices = answers as Classification;
  return ids.every(id => choices[id]?.group === albumSpecimens[id].group && choices[id].reason === albumSpecimens[id].reason);
}

export type AlbumEvent =
  | { type: 'accept' | 'borrow' | 'read' }
  | { type: 'record'; id: AlbumId; trait: string }
  | { type: 'classify'; answers: unknown }
  | { type: 'finish'; conclusion: string };

export function albumTransition(p: AlbumProgress, event: AlbumEvent, at = new Date().toISOString()): AlbumProgress {
  if (p.completed) return p;
  if (event.type === 'accept') return p.accepted ? p : { ...p, accepted: true };
  if (!p.accepted) return p;
  switch (event.type) {
    case 'borrow': return p.scope ? p : { ...p, scope: true };
    case 'read': return p.guide ? p : { ...p, guide: true };
    case 'record':
      if (!p.scope || !isAlbumId(event.id) || p.observations[event.id] || event.trait !== albumSpecimens[event.id].reason) return p;
      return { ...p, observations: { ...p.observations, [event.id]: event.trait } };
    case 'classify':
      if (!p.guide || hasAlbumClassification(p.classification, albumIds) || albumIds.some(id => !p.observations[id]) ||
          !hasAlbumClassification(event.answers, albumIds)) return p;
      return { ...p, classification: structuredClone(event.answers) };
    case 'finish':
      if (event.conclusion !== 'leg-count' || !hasAlbumClassification(p.classification, albumIds)) return p;
      return { ...p, conclusion: event.conclusion, completed: true, reward: 100, firstCompletedAt: at };
  }
}

function validReceipt(completed: boolean, reward: unknown, at: unknown) {
  if (!completed) return reward === 0 && at === null;
  return reward === 100 && typeof at === 'string' && Number.isFinite(Date.parse(at)) && new Date(at).toISOString() === at;
}

export function parseAlbum(raw: unknown): AlbumProgress {
  const fail = (): never => { throw Error('Data M05 tidak valid.'); };
  if (!raw || typeof raw !== 'object') return fail();
  const record = raw as Omit<AlbumProgress, 'version' | 'observations'> & { version: number; observations: unknown };
  const { accepted, classification, completed, reward, firstCompletedAt } = record;
  if (typeof accepted !== 'boolean' || typeof completed !== 'boolean' || !validReceipt(completed, reward, firstCompletedAt)) return fail();

  if (record.version === 1) {
    // Read v23 evidence and coin receipts as written by the released game.
    const ids = record.observations as AlbumId[];
    if (!Array.isArray(ids) || Array.from(ids).some(id => !legacyAlbumIds.includes(id)) || new Set(ids).size !== ids.length ||
        (!accepted && ids.length > 0) || (classification !== null &&
          (ids.length !== legacyAlbumIds.length || !hasAlbumClassification(classification, legacyAlbumIds))) ||
        (completed && classification === null)) return fail();
    return { ...initialAlbum(), accepted, observations: Object.fromEntries(ids.map(id => [id, 'legacy'])),
      classification: structuredClone(classification), completed, reward, firstCompletedAt };
  }

  if (record.version !== 2 || typeof record.scope !== 'boolean' || typeof record.guide !== 'boolean' ||
      !record.observations || typeof record.observations !== 'object' || Array.isArray(record.observations)) return fail();
  const observations = record.observations as AlbumProgress['observations'];
  const entries = Object.entries(observations);
  if (!accepted && (entries.length || record.scope || record.guide) ||
      entries.some(([id, trait]) => !isAlbumId(id) ||
        (trait === 'legacy' ? !legacyAlbumIds.includes(id) : !record.scope || trait !== albumSpecimens[id].reason))) return fail();
  const oldClassification = legacyAlbumIds.every(id => observations[id]) && hasAlbumClassification(classification, legacyAlbumIds);
  const classified = record.guide && albumIds.every(id => observations[id]) && hasAlbumClassification(classification, albumIds);
  const legacyCompletion = oldClassification && entries.length === legacyAlbumIds.length && entries.every(([, trait]) => trait === 'legacy');
  if (classification !== null && !oldClassification && !classified ||
      (completed ? !(classified && record.conclusion === 'leg-count' || legacyCompletion && record.conclusion === null) : record.conclusion !== null)) return fail();
  return { version: 2, accepted, scope: record.scope, guide: record.guide, observations: { ...observations },
    classification: structuredClone(classification), conclusion: record.conclusion, completed, reward, firstCompletedAt };
}

export function mergeAlbum(current: AlbumProgress, incoming: AlbumProgress): AlbumProgress {
  if (current.completed) return current;
  if (incoming.completed) return incoming;
  return {
    ...incoming, accepted: current.accepted || incoming.accepted, scope: current.scope || incoming.scope,
    guide: current.guide || incoming.guide, observations: { ...incoming.observations, ...current.observations },
    classification: hasAlbumClassification(current.classification, albumIds)
      ? current.classification : incoming.classification ?? current.classification,
  };
}

export function albumSteps(p: AlbumProgress) {
  const classified = p.completed || hasAlbumClassification(p.classification, albumIds);
  return [
    { place: 'damar', title: 'Temui Pak Damar', detail: 'Terima album dan pinjam teropong di Pos Penjaga.', done: p.completed || p.scope },
    ...albumIds.map(id => ({ place: id, title: albumSpecimens[id].label,
      detail: `Pakai teropong di ${albumSpecimens[id].location}, pilih ciri, lalu catat.`,
      done: p.completed || !!p.observations[id] })),
    { place: 'forestResearch', title: 'Kelompokkan di Pondok Riset', detail: 'Gunakan kunci dan bukti dari album.', done: classified },
    { place: 'damar', title: 'Serahkan kesimpulan', detail: 'Jelaskan bagaimana ciri mendukung tiap kelompok.', done: p.completed },
  ] as const;
}
