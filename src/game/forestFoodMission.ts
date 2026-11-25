import {
  forestFoodNodes, forestObservationIds, requiredForestLinks,
  type ForestLink, type ForestObservationId,
} from '../data/forestFood';

type ForestSource = 'log' | 'plot';
export type ForestTrial = 'initial' | 'changed' | 'recorded';
export type ForestFoodEvent =
  | { type: 'accept' | 'start' | 'advance' | 'record' }
  | { type: 'read'; source: ForestSource }
  | { type: 'observe'; id: ForestObservationId; role: string }
  | ({ type: 'link' } & ForestLink)
  | { type: 'finish'; effect: string; evidence: string; action: string };

type Entry = Exclude<ForestFoodEvent, { type: 'finish' }> |
  { type: 'finish'; effect: string; evidence: string; action: string; at: string };

export interface ForestFoodProgress {
  version: 1;
  accepted: boolean;
  sources: Record<ForestSource, boolean>;
  observations: ForestObservationId[];
  links: ForestLink[];
  trial: ForestTrial | null;
  results: { before: ForestFoodSnapshot; after: ForestFoodSnapshot } | null;
  history: Entry[];
  completed: boolean;
  reward: 0 | 100;
  firstCompletedAt: string | null;
}

export const initialForestFood = (): ForestFoodProgress => ({
  version: 1, accepted: false, sources: { log: false, plot: false }, observations: [],
  links: [], trial: null, results: null, history: [], completed: false, reward: 0, firstCompletedAt: null,
});

const sameLink = (a: ForestLink, b: ForestLink) => a.from === b.from && a.to === b.to;

interface ForestFoodSnapshot { hopper: number; larva: number; preyIndex: number; }

export function forestFoodSnapshot(changed: boolean): ForestFoodSnapshot {
  const hopper = changed ? 4 : 12;
  const larva = 8;
  return { hopper, larva, preyIndex: hopper + larva };
}

export const forestLinksReady = (p: ForestFoodProgress) => p.sources.log && p.sources.plot &&
  p.observations.length === forestObservationIds.length;

function apply(p: ForestFoodProgress, event: Entry): ForestFoodProgress {
  if (p.completed) return p;
  if (event.type === 'accept') return p.accepted ? p : { ...p, accepted: true };
  if (!p.accepted) return p;
  switch (event.type) {
    case 'read':
      return (event.source !== 'log' && event.source !== 'plot') || p.sources[event.source]
        ? p : { ...p, sources: { ...p.sources, [event.source]: true } };
    case 'observe': {
      if (!forestObservationIds.includes(event.id) || p.observations.includes(event.id)) return p;
      const specimen = forestFoodNodes[event.id];
      if (!p.sources.log || (specimen.site === 'foodPlot' && !p.sources.plot) || event.role !== specimen.role) return p;
      return { ...p, observations: [...p.observations, event.id] };
    }
    case 'link':
      if (!forestLinksReady(p) || !requiredForestLinks.some(link => sameLink(link, event)) || p.links.some(link => sameLink(link, event))) return p;
      return { ...p, links: [...p.links, { from: event.from, to: event.to }] };
    case 'start':
      return !p.trial && p.links.length === requiredForestLinks.length ? { ...p, trial: 'initial' } : p;
    case 'advance':
      return p.trial === 'initial' ? { ...p, trial: 'changed' } : p;
    case 'record':
      return p.trial === 'changed'
        ? { ...p, trial: 'recorded', results: { before: forestFoodSnapshot(false), after: forestFoodSnapshot(true) } } : p;
    case 'finish':
      if (p.trial !== 'recorded' || event.effect !== 'index-lower' || event.evidence !== 'larva-stays' ||
          event.action !== 'keep-diversity' || typeof event.at !== 'string' || !Number.isFinite(Date.parse(event.at)) ||
          new Date(event.at).toISOString() !== event.at) return p;
      return { ...p, completed: true, reward: 100, firstCompletedAt: event.at };
    default:
      return p;
  }
}

function applyEvidence(p: ForestFoodProgress, event: Entry) {
  const next = apply(p, event);
  return next === p ? p : { ...next, history: [...p.history, event] };
}

export function forestFoodTransition(p: ForestFoodProgress, event: ForestFoodEvent, at = new Date().toISOString()) {
  return applyEvidence(p, event.type === 'finish' ? { ...event, at } : event);
}

export function parseForestFood(raw: unknown): ForestFoodProgress {
  const fail = (): never => { throw Error('Data M06 tidak valid.'); };
  const saved = raw as ForestFoodProgress;
  if (!saved || saved.version !== 1 || !Array.isArray(saved.history) || saved.history.length > 17) return fail();
  let p = initialForestFood();
  for (const entry of saved.history) {
    if (!entry || typeof entry !== 'object') return fail();
    const next = applyEvidence(p, entry);
    if (next === p) return fail();
    p = next;
  }
  if (saved.completed !== p.completed || saved.reward !== p.reward || saved.firstCompletedAt !== p.firstCompletedAt) return fail();
  return structuredClone(p);
}

export function forestFoodSteps(p: ForestFoodProgress) {
  return [
    { place: 'damar', title: 'Terima tugas dari Pak Damar', detail: 'Selidiki perubahan di Lahan Restorasi.', done: p.accepted },
    { place: 'foodLog', title: 'Baca log lapangan', detail: 'Kenali peran organisme dan arah panah.', done: p.sources.log },
    { place: 'foodWatch', title: 'Amati dari Jalur Papan', detail: 'Catat tumbuhan, belalang, dan ulat.', done: p.observations.filter(id => forestFoodNodes[id].site === 'foodWatch').length === 3 },
    { place: 'foodPlot', title: 'Periksa Lahan Restorasi', detail: 'Baca data petak dan catat katak serta jamur.', done: forestLinksReady(p) },
    { place: 'forestResearch', title: 'Susun dan uji jaring', detail: 'Hubungkan makanan ke pemakan, lalu catat dampak perubahan.', done: p.trial === 'recorded' },
    { place: 'forestResearch', title: 'Pilih tindakan restorasi', detail: 'Gunakan angka dan jalur yang masih tersedia sebagai alasan.', done: p.completed },
  ] as const;
}
