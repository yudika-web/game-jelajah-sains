import { cellPartIds, cellParts, cellSlides, slideIds, type CellPartId, type SlideId } from '../data/cellLab';

export type CellObservation = { slide: SlideId; magnification: number; focus: number; feature: string };
export type CellEvent =
  | { type: 'accept' | 'read' }
  | ({ type: 'observe' } & CellObservation)
  | { type: 'inspect'; part: CellPartId }
  | { type: 'match'; part: CellPartId; answer: string }
  | { type: 'finish'; shared: string; difference: string };

type Evidence = Exclude<CellEvent, {type:'finish'}> | { type: 'finish'; shared: string; difference: string; at: string };

export interface CellProgress {
  version: 1;
  accepted: boolean;
  notes: boolean;
  observations: Partial<Record<SlideId, CellObservation>>;
  inspected: CellPartId[];
  matched: CellPartId[];
  history: Evidence[];
  completed: boolean;
  reward: 0 | 100;
  firstCompletedAt: string | null;
}

export const initialCell = (): CellProgress => ({
  version: 1, accepted: false, notes: false, observations: {}, inspected: [], matched: [], history: [],
  completed: false, reward: 0, firstCompletedAt: null,
});
export const cellSlidesReady = (p: CellProgress) => slideIds.every(id => p.observations[id]);

function apply(p: CellProgress, evidence: Evidence): CellProgress {
  if (p.completed) return p;
  if (evidence.type === 'accept') return p.accepted ? p : { ...p, accepted: true };
  if (!p.accepted) return p;
  switch (evidence.type) {
    case 'read': return p.notes ? p : { ...p, notes: true };
    case 'observe': {
      const { slide, magnification, focus, feature } = evidence;
      if (!p.notes || !slideIds.includes(slide) || p.observations[slide] || magnification !== 400 ||
          focus !== cellSlides[slide].focus || feature !== cellSlides[slide].feature) return p;
      return { ...p, observations: { ...p.observations, [slide]: { slide, magnification, focus, feature } } };
    }
    case 'inspect':
      return !cellPartIds.includes(evidence.part) || p.inspected.includes(evidence.part)
        ? p : { ...p, inspected: [...p.inspected, evidence.part] };
    case 'match':
      return !cellSlidesReady(p) || !p.inspected.includes(evidence.part) || p.matched.includes(evidence.part) ||
        cellParts[evidence.part].answer !== evidence.answer ? p : { ...p, matched: [...p.matched, evidence.part] };
    case 'finish':
      if (p.matched.length !== cellPartIds.length || evidence.shared !== 'membrane-nucleus' || evidence.difference !== 'plant-wall' ||
          typeof evidence.at !== 'string' || !Number.isFinite(Date.parse(evidence.at)) ||
          new Date(evidence.at).toISOString() !== evidence.at) return p;
      return { ...p, completed: true, reward: 100, firstCompletedAt: evidence.at };
    default:
      return p;
  }
}

function record(p: CellProgress, evidence: Evidence) {
  const next = apply(p, evidence);
  return next === p ? p : { ...next, history: [...p.history, evidence] };
}

export function cellTransition(p: CellProgress, event: CellEvent, at = new Date().toISOString()) {
  return record(p, event.type === 'finish' ? { ...event, at } : event);
}

export function parseCell(raw: unknown): CellProgress {
  const fail = (): never => { throw Error('Data M08 tidak valid.'); };
  const saved = raw as CellProgress;
  if (!saved || saved.version !== 1 || !Array.isArray(saved.history) || saved.history.length > 13) return fail();
  let p = initialCell();
  for (const entry of saved.history) {
    if (!entry || typeof entry !== 'object') return fail();
    const next = record(p, entry);
    if (next === p) return fail();
    p = next;
  }
  if (saved.completed !== p.completed || saved.reward !== p.reward || saved.firstCompletedAt !== p.firstCompletedAt) return fail();
  return structuredClone(p);
}

export function cellSteps(p: CellProgress) {
  return [
    { place: 'nara', title: 'Temui Bu Nara', detail: 'Terima tugas di Kota Sains.', done: p.accepted },
    { place: 'cellNotes', title: 'Baca catatan laboratorium', detail: 'Pelajari fokus, skala, dan perbedaan antara preparat dan model.', done: p.notes },
    { place: 'cellScope', title: 'Catat dua preparat', detail: 'Atur pembesaran dan fokus pada preparat tumbuhan dan hewan.', done: cellSlidesReady(p) },
    { place: 'cellModel', title: 'Cocokkan empat bagian', detail: 'Periksa setiap bagian model, lalu pilih fungsinya.', done: p.matched.length === cellPartIds.length },
    { place: 'cellModel', title: 'Bandingkan kedua sel', detail: 'Simpulkan persamaan dan perbedaan dari bukti.', done: p.completed },
  ] as const;
}
