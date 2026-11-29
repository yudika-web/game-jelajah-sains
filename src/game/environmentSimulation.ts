import { energyConfig } from '../data/energyContent';
import { flowBalance } from '../data/irrigationContent';
import { doses } from './gardenMission';
import { energyBalance, energyFromPower, sourcePower } from './energyModel';
import {
  environmentIds, environmentLimit, environmentScenarios, type EnvironmentAction, type EnvironmentId, type EnvironmentOrigin,
} from '../data/environmentScenarios';

interface EnvironmentReading {
  stored: number;
  input: number;
  released: number;
  unmet: number;
  excess: number;
}

export interface EnvironmentTick extends EnvironmentReading {
  action: EnvironmentAction;
  minutes: number;
}

export interface EnvironmentRun {
  origin: EnvironmentOrigin;
  startedRevision: number;
  initial: number;
  history: EnvironmentTick[];
}

export interface EnvironmentProgress {
  revision: number;
  runs: Partial<Record<EnvironmentId, EnvironmentRun>>;
}

export const initialEnvironment = (): EnvironmentProgress => ({ revision: 0, runs: {} });

/** A bounded water stock with inflow, allowed draw and spill. Quantities are mL per tick. */
function waterBalance(stored: number, input: number, draw: number, capacity: number): EnvironmentReading {
  const available = stored + input;
  const released = Math.min(draw, available);
  const afterUse = available - released;
  return { stored: Math.min(capacity, afterUse), input, released, unmet: draw - released, excess: Math.max(0, afterUse - capacity) };
}

export function environmentReading(id: EnvironmentId, stored: number, action: EnvironmentAction): EnvironmentReading {
  const change = action === 'intervene';
  const { interval, capacity } = environmentScenarios[id];
  switch (id) {
    case 'gardenWater':
      return waterBalance(stored, change ? doses.A : 0, 150, capacity);
    case 'runoff':
      return waterBalance(stored, 8000 * interval, flowBalance(change ? 'clear' : 'blocked').irrigation * interval, capacity);
    case 'energySupply':
      return stationEnergyReading(stored, change ? 2 : energyConfig.loadW);
  }
}

export function stationEnergyReading(stored: number, loadW: number): EnvironmentReading {
  const { interval, capacity } = environmentScenarios.energySupply;
  const source = energyFromPower(sourcePower('solar', 'cloudy'), interval);
  const demand = energyFromPower(loadW, interval);
  const balance = energyBalance(source, stored, demand, true, capacity);
  return {
    stored: balance.finalMWh, input: balance.sourceMWh, released: balance.servedMWh,
    unmet: balance.unmetMWh, excess: balance.surplusMWh,
  };
}

export const storedValue = (id: EnvironmentId, run?: EnvironmentRun) =>
  run?.history.at(-1)?.stored ?? run?.initial ?? environmentScenarios[id].initial;

export function previewEnvironment(id: EnvironmentId, run: EnvironmentRun, action: EnvironmentAction): EnvironmentTick {
  const { interval } = environmentScenarios[id];
  return { action, minutes: (run.history.length + 1) * interval, ...environmentReading(id, storedValue(id, run), action) };
}

export type EnvironmentEvent =
  | { type: 'start'; id: EnvironmentId; revision: number; origin: EnvironmentOrigin }
  | { type: 'tick'; id: EnvironmentId; revision: number; action: EnvironmentAction }
  | { type: 'reset'; id: EnvironmentId; revision: number };

const validOrigin = (value: unknown): value is EnvironmentOrigin => value === 'mission' || value === 'class';
const validAction = (value: unknown): value is EnvironmentAction => value === 'baseline' || value === 'intervene';

export function environmentTransition(p: EnvironmentProgress, event: EnvironmentEvent) {
  const { id } = event;
  const result = (message: string, progress = p) => ({ progress, message });
  if (!environmentIds.includes(id) || p.revision !== event.revision || p.revision >= Number.MAX_SAFE_INTEGER) {
    return result('Tinjau kembali keadaan skenario yang aktif.');
  }
  const revision = p.revision + 1;
  const withRun = (run: EnvironmentRun): EnvironmentProgress => ({ revision, runs: { ...p.runs, [id]: run } });
  const run = p.runs[id];
  if (event.type === 'start') {
    if (run || !validOrigin(event.origin)) return result('Skenario sudah memiliki catatan.');
    return result('Keadaan awal tercatat. Bandingkan pratinjau satu interval.',
      withRun({ origin: event.origin, startedRevision: revision, initial: environmentScenarios[id].initial, history: [] }));
  }
  if (!run) return result('Mulai skenario untuk mencatat keadaan awal.');
  if (event.type === 'reset') {
    return result('Skenario ini kembali ke keadaan awal.', withRun({ ...run, startedRevision: revision, history: [] }));
  }
  if (!validAction(event.action) || run.history.length >= environmentLimit) return result('Batas interval tercapai. Atur ulang skenario untuk uji baru.');
  return result('Tindakan, waktu, dan hasil interval tercatat.',
    withRun({ ...run, history: [...run.history, previewEnvironment(id, run, event.action)] }));
}

function invalid(): never { throw new Error('Catatan simulasi lingkungan tidak valid.'); }

export function parseEnvironment(raw: unknown): EnvironmentProgress {
  const p = raw as EnvironmentProgress;
  if (!p || !Number.isSafeInteger(p.revision) || p.revision < 0 || !p.runs || typeof p.runs !== 'object' ||
      Array.isArray(p.runs) || Object.keys(p.runs).some(id => !environmentIds.includes(id as EnvironmentId))) return invalid();
  const runs: EnvironmentProgress['runs'] = {};
  const revisions = new Set<number>();
  for (const id of environmentIds) {
    if (!Object.hasOwn(p.runs, id)) continue;
    const r = p.runs[id]!;
    if (!r || !validOrigin(r.origin) || !Number.isSafeInteger(r.startedRevision) || r.startedRevision < 1 ||
        revisions.has(r.startedRevision) || r.initial !== environmentScenarios[id].initial ||
        !Array.isArray(r.history) || r.history.length > environmentLimit || r.startedRevision + r.history.length > p.revision) return invalid();
    const run: EnvironmentRun = { origin: r.origin, startedRevision: r.startedRevision, initial: r.initial, history: [] };
    for (const item of r.history) {
      if (!item || !validAction(item.action)) return invalid();
      const expected = previewEnvironment(id, run, item.action);
      if ((Object.keys(expected) as (keyof EnvironmentTick)[]).some(key => item[key] !== expected[key])) return invalid();
      run.history.push(expected);
    }
    runs[id] = run;
    revisions.add(r.startedRevision);
  }
  if (p.revision > 0 && !revisions.size) return invalid();
  return { revision: p.revision, runs };
}
