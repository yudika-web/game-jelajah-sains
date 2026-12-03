import { isAssessmentId, type AssessmentId } from '../data/assessmentBank';
import type { AssessmentAttempt } from './assessment';
import { classGrades, type ClassConfig } from './classroom';

export interface LANSession {
  id: string;
  invite: string;
  grade: ClassConfig['grade'];
  target: AssessmentId;
  createdAt: string;
}
export interface LANEnrollment { session: LANSession; code: string; token: string }
export interface LANReceipt { sessionId: string; attemptId: string; receiptId: string; receivedAt: string }
export interface LANResult { code: string; receipt: LANReceipt; attempt: AssessmentAttempt }
export type LANPayload = Pick<AssessmentAttempt,'id'|'number'|'mission'|'bankVersion'|'submittedAt'|'response'|'evidence'>;
export const lanStates = {
  unsent:'Belum Dikirim', sending:'Mengirim', confirmed:'Terkonfirmasi',
  failed:'Gagal', uncertain:'Belum Dapat Dipastikan',
} as const;
export type LANState = keyof typeof lanStates;
export const deliveryLeaseMs = 12_000;
export interface LANDelivery {
  attemptId: string;
  number: number;
  mission: AssessmentId;
  status: LANState;
  updatedAt: number;
  request: string | null;
  receipt: LANReceipt | null;
  message: string;
}

const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
export const validLANId = (id:unknown): id is string => typeof id==='string' && uuid.test(id);
export const validInvite = (code: unknown): code is string => typeof code==='string' && /^[A-F0-9]{12}$/.test(code);
export const validGroup = (code: unknown): code is string => typeof code==='string' && /^[A-Z0-9_-]{1,20}$/.test(code);
const validDate = (date:unknown): date is string => typeof date==='string' && Number.isFinite(Date.parse(date));

export function checkLANSession(value:unknown): LANSession {
  const session=value as LANSession|null;
  if (!session||!validLANId(session.id)||!validInvite(session.invite)||!classGrades.includes(session.grade)
      ||typeof session.target!=='string'||!isAssessmentId(session.target)||!validDate(session.createdAt)) throw Error('Data sesi dari server belum dapat digunakan.');
  return { id:session.id,invite:session.invite,grade:session.grade,target:session.target,createdAt:session.createdAt };
}
export function checkLANEnrollment(value:unknown): LANEnrollment {
  const enrollment=value as LANEnrollment|null;
  if (!enrollment||!validGroup(enrollment.code)||typeof enrollment.token!=='string'||!/^[a-f0-9]{64}$/.test(enrollment.token))
    throw Error('Izin kelompok pada perangkat ini tidak valid.');
  return { session:checkLANSession(enrollment.session),code:enrollment.code,token:enrollment.token };
}

export function checkLANReceipt(value:unknown,sessionId:string,attemptId:string): LANReceipt {
  const receipt=value as LANReceipt|null;
  if (!receipt||receipt.sessionId!==sessionId||receipt.attemptId!==attemptId||!validLANId(receipt.receiptId)||!validDate(receipt.receivedAt))
    throw Error('Bukti penerimaan belum dapat diperiksa.');
  return { sessionId,attemptId,receiptId:receipt.receiptId,receivedAt:receipt.receivedAt };
}

export const upcomingLANState = (row:LANDelivery, now=Date.now()):LANState =>
  row.status==='sending' && now-row.updatedAt>=deliveryLeaseMs ? 'uncertain' : row.status;

export function makeLANPayload(attempt:AssessmentAttempt): LANPayload {
  const {id,number,mission,bankVersion,submittedAt,response,evidence}=attempt;
  return {id,number,mission,bankVersion,submittedAt,response,evidence};
}
