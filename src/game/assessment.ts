import { assessmentBank, assessmentBankVersion, assessmentIds, isAssessmentId, type AssessmentId } from '../data/assessmentBank';
import type { ClassConfig } from './classroom';
import type { AssessmentProgress } from './assessmentEvidence';
import { newProfileId as newLocalId } from './coinEconomy';

export const rubricAreas = { concept:'Pemahaman konsep', data:'Pengamatan dan data', problem:'Pemecahan masalah', reflection:'Penjelasan dan refleksi' } as const;
export type RubricArea = keyof typeof rubricAreas;
export type Rubric = Record<RubricArea,number>;
export const defaultRubric: Rubric = { concept:30,data:25,problem:25,reflection:20 };
export const rubricLevels = [
  'Belum menghubungkan klaim dengan bukti',
  'Menyebut ide atau data tanpa menghubungkannya',
  'Menghubungkan klaim dan satu bukti dengan bagian yang masih kurang',
  'Menjelaskan klaim dengan bukti yang tepat dan menyebutkan batasnya',
] as const;

export interface AssessmentResponse {
  concept: number;
  data: number;
  problem: number[];
  reason: string;
  reflection: string;
  hints: ('concept' | 'data' | 'problem')[];
}
export interface AssessmentReview { level: number; note: string; at: string }
export interface AssessmentAttempt {
  id: string;
  number: number;
  mission: AssessmentId;
  bankVersion: number;
  submittedAt: string;
  response: AssessmentResponse;
  answerLabels: { concept: string; data: string; problem: string[] };
  hintLabels: string[];
  evidence: string[];
  levels: Record<'concept' | 'data' | 'problem',number>;
  reinforcement: string[];
  review: AssessmentReview | null;
}

export function validateRubric(rubric: Rubric): Rubric {
  const weights = Object.keys(rubricAreas).map(key=>rubric[key as RubricArea]);
  if (weights.some(weight=>!Number.isInteger(weight)||weight<0||weight>100)
    || weights.reduce((sum,weight)=>sum+weight,0)!==100) throw Error('Bobot harus berupa bilangan bulat 0–100 dengan jumlah tepat 100%.');
  return { concept:rubric.concept,data:rubric.data,problem:rubric.problem,reflection:rubric.reflection };
}

export function assessmentScore(attempt: AssessmentAttempt, rubric: Rubric) {
  const { concept,data,problem } = attempt.levels;
  const earned = concept*rubric.concept+data*rubric.data+problem*rubric.problem+(attempt.review?.level ?? 0)*rubric.reflection;
  return Math.round(earned/3*10)/10;
}

export function relatedAssessments(id: string): AssessmentId[] {
  const chapter = id.split('-')[0];
  return assessmentIds.filter(target=>target.split('-')[0]===chapter);
}
export function classroomAssessments(config: ClassConfig): AssessmentId[] {
  return config.target.includes('-') ? (isAssessmentId(config.target) ? [config.target] : []) : relatedAssessments(config.target);
}

const textLimit = 800;
function requiredText(text: string, label: string) {
  if (typeof text !== 'string' || !text.trim() || text.length>textLimit) throw Error(`Isi ${label} dengan 1–${textLimit} karakter.`);
  return text.replace(/\r\n?/g,'\n');
}

export function makeAssessmentAttempt(mission: AssessmentId, progress: AssessmentProgress, response: AssessmentResponse, number: number,
  id = newLocalId(), submittedAt = new Date().toISOString()): AssessmentAttempt {
  if (!progress.complete) throw Error('Selesaikan misi ini sebelum mengirim evaluasi.');
  const spec = assessmentBank[mission];
  const validIndex = (value:number,length:number)=>Number.isInteger(value)&&value>=0&&value<length;
  if (!validIndex(response.concept,spec.concept.options.length)||!validIndex(response.data,spec.data.options.length)
    || response.problem.length!==spec.problem.answer.length
    || response.problem.some(value=>!validIndex(value,spec.problem.options.length))
    || new Set(response.problem).size!==response.problem.length) throw Error('Lengkapi semua pilihan dan gunakan setiap opsi pengurutan atau pasangan satu kali.');
  const reason = requiredText(response.reason,'alasan'), reflection = requiredText(response.reflection,'refleksi');
  const levels = {
    concept:response.concept===spec.concept.answer ? 3 : 0,
    data:response.data===spec.data.answer ? 3 : 0,
    problem:response.problem.filter((value,index)=>value===spec.problem.answer[index]).length,
  };
  const reinforcement = (Object.keys(levels) as (keyof typeof levels)[]).filter(key=>levels[key]<3).map(key=>spec[key].focus);
  const hints = (['concept','data','problem'] as const).filter(key=>response.hints.includes(key));
  const answerLabels = {
    concept:spec.concept.options[response.concept], data:spec.data.options[response.data],
    problem:response.problem.map((value,index)=>spec.problem.kind==='order' ? spec.problem.options[value]
      : `${spec.problem.labels[index]} → ${spec.problem.options[value]}`),
  };
  return {
    id, number, mission, bankVersion:assessmentBankVersion, submittedAt,
    response:{ concept:response.concept,data:response.data,problem:[...response.problem],reason,reflection,hints },
    answerLabels, hintLabels:hints.map(key=>spec[key].focus),
    evidence:[...progress.evidence], levels, reinforcement, review:null,
  };
}

export function makeAssessmentReview(level: number, note: string, at = new Date().toISOString()): AssessmentReview {
  if (!Number.isInteger(level)||level<0||level>3) throw Error('Pilih tingkat telaah 0–3.');
  if (typeof note!=='string'||note.length>textLimit) throw Error('Catatan guru maksimal 800 karakter.');
  return { level,note:note.replace(/\r\n?/g,'\n'),at };
}

export type AssessmentStatus = 'Misi belum selesai' | 'Belum dikirim' | 'Menunggu telaah' | 'Ditelaah';
export function assessmentStatus(progress: AssessmentProgress, latest?: AssessmentAttempt): AssessmentStatus {
  if (latest) return latest.review ? 'Ditelaah' : 'Menunggu telaah';
  return progress.complete ? 'Belum dikirim' : 'Misi belum selesai';
}
