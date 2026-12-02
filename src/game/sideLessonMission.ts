import type { SideTask } from '../data/sideLessonDefinition';
import { sideLessonIds, sideLessons, type SideLessonId } from '../data/sideLessons';

export interface SideLessonProgress {
  version: 1;
  mission: SideLessonId;
  accepted: boolean;
  answers: (string | null)[];
  completed: boolean;
  reward: 0 | 50;
  firstCompletedAt: string | null;
  rewardProof: (string | null)[] | null;
}

export type SideLessonRecords = Record<SideLessonId, SideLessonProgress>;
export type SideLessonEvent = { type: 'accept' } | { type: 'reset' }
  | { type: 'record'; step: number; choice: string | null };

export const initialSideLesson = (mission: SideLessonId): SideLessonProgress => ({
  version: 1, mission, accepted: false, answers: [], completed: false, reward: 0, firstCompletedAt: null, rewardProof: null,
});

export function initialSideLessons(): SideLessonRecords {
  return Object.fromEntries(sideLessonIds.map(id => [id, initialSideLesson(id)])) as SideLessonRecords;
}

export function sideLessonRecords(game: SideLessonRecords): SideLessonRecords {
  return Object.fromEntries(sideLessonIds.map(id => [id, game[id]])) as SideLessonRecords;
}

export function sideTaskEvidence(task: SideTask, choice: unknown, prior: readonly (string | null)[]): string | null {
  if (task.kind === 'instrument') return typeof choice === 'string' ? task.record(choice, prior) : null;
  return choice === (task.kind === 'observe' ? null : task.answer) ? task.evidence : null;
}

export function sideLessonTransition(p: SideLessonProgress, event: SideLessonEvent, now = () => new Date().toISOString()) {
  const result = (progress: SideLessonProgress, message = '') => ({ progress, message, ok: progress !== p });
  const lesson = sideLessons[p.mission];
  if (event.type === 'accept') return p.accepted ? result(p) : result({ ...p, accepted: true });
  if (event.type === 'reset') return p.accepted
    ? result({ ...p, accepted: false, answers: [], completed: false }, 'Latihan dimulai ulang. Riwayat hadiah tersimpan.')
    : result(p);

  const task = lesson.tasks[p.answers.length];
  if (!p.accepted || !task || p.answers.length !== event.step) return result(p, 'Buka langkah yang aktif untuk mencatat bukti.');
  const evidence = sideTaskEvidence(task, event.choice, p.answers);
  if (evidence === null) return result(p, task.kind === 'observe' ? 'Gunakan alat pada langkah ini.' : task.hint);

  const answers = [...p.answers, event.choice];
  const completed = answers.length === lesson.tasks.length;
  const first = completed && p.reward === 0;
  return result({
    ...p, answers, completed, reward: first ? 50 : p.reward,
    firstCompletedAt: first ? now() : p.firstCompletedAt,
    rewardProof: first ? [...answers] : p.rewardProof,
  }, evidence);
}

export function parseSideLesson(raw: unknown, id: SideLessonId): SideLessonProgress {
  const invalid = (): never => { throw new Error(`Progres ${id} tidak valid.`); };
  if (!raw || typeof raw !== 'object') return invalid();
  const p = raw as SideLessonProgress;
  const { tasks } = sideLessons[id];
  const matches = (answers: unknown): answers is (string | null)[] => Array.isArray(answers)
    && answers.length <= tasks.length && tasks.slice(0, answers.length).every((task, index) =>
      sideTaskEvidence(task, answers[index], answers.slice(0, index)) !== null);

  if (p.version !== 1 || p.mission !== id || typeof p.accepted !== 'boolean' || !matches(p.answers)) return invalid();
  if ((!p.accepted && p.answers.length) || p.completed !== (p.answers.length === tasks.length)) return invalid();
  if (p.reward === 50) {
    if (typeof p.firstCompletedAt !== 'string' || !Number.isFinite(Date.parse(p.firstCompletedAt))
      || !matches(p.rewardProof) || p.rewardProof.length !== tasks.length) return invalid();
  } else if (p.reward !== 0 || p.completed || p.firstCompletedAt !== null || p.rewardProof !== null) return invalid();

  return {
    version: 1, mission: id, accepted: p.accepted, answers: [...p.answers], completed: p.completed, reward: p.reward,
    firstCompletedAt: p.firstCompletedAt, rewardProof: p.rewardProof && [...p.rewardProof],
  };
}

export function mergeSideLesson(raw: unknown, current: SideLessonProgress) {
  const next = parseSideLesson(raw, current.mission);
  if (current.reward === 0 || next.reward === 50) return next;
  return { ...next, reward: current.reward, firstCompletedAt: current.firstCompletedAt, rewardProof: current.rewardProof };
}

export function sideLessonSteps(p: SideLessonProgress) {
  const { start, objective, tasks } = sideLessons[p.mission];
  return [
    { title: 'Terima latihan', detail: objective, place: start, done: p.accepted },
    ...tasks.map((task, index) => ({
      title: task.title, detail: task.kind === 'choice' ? task.prompt : task.action, place: task.place, done: index < p.answers.length,
    })),
  ];
}
