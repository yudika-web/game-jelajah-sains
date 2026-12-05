import { beginLANDelivery, completeLANDelivery, prepareLANJoin, type Classroom } from './classroomStorage';
import { checkLANEnrollment, checkLANReceipt, checkLANSession, makeLANPayload, validGroup, validInvite, type LANReceipt, type LANResult, type LANSession, type LANState } from './lanTypes';

class LANError extends Error {
  constructor(readonly status:number,message:string) { super(message); }
}

async function request<T>(path:string, options:{token?:string; data?:unknown}={}): Promise<T> {
  const response=await fetch('./api/kelas'+path,{
    cache:'no-store', method:options.data===undefined?'GET':'POST', signal:AbortSignal.timeout(8500), redirect:'error',
    headers:{
      ...(options.token ? {Authorization:'Bearer '+options.token} : {}),
      ...(options.data!==undefined ? {'Content-Type':'application/json'} : {}),
    },
    body:options.data===undefined?undefined:JSON.stringify(options.data),
  });
  const json=await response.json().catch(()=>null);
  if (json?.version!==1) throw Error('Layanan LAN belum dapat dijangkau. Buka permainan dari peluncur kelas.');
  if (!response.ok) throw new LANError(response.status,
    typeof json.error==='string'?json.error:'Permintaan ke peluncur gagal.');
  return json as T;
}

export const lanAvailability = ()=>request<{enabled:boolean;teacher:boolean}>('/status');
const teacherRoot='/teacher/sessions';
export const lanTeacherSessions = (token:string)=>request<{addresses:string[];sessions:(LANSession&{received:number})[]}>(teacherRoot,{token});
export const createLANSession = async (token:string,grade:string,target:string)=>
  checkLANSession((await request<{session:unknown}>(teacherRoot,{token,data:{grade,target}})).session);
export const lanTeacherResults = (token:string,sessionId:string)=>
  request<{session:LANSession;results:LANResult[]}>(teacherRoot+'/'+sessionId,{token});
export const saveLANReview = (token:string,sessionId:string,attemptId:string,data:{level:number;note:string;previousAt:string|null})=>
  request<{result:LANResult}>(teacherRoot+'/'+sessionId+'/reviews/'+attemptId,{token,data});

export async function joinLAN(invite:string,code:string) {
  invite=invite.trim().toUpperCase(); code=code.trim().toUpperCase();
  if (!validInvite(invite)||!validGroup(code)) throw Error('Isi 12 karakter kode sesi dan 1–20 karakter kode kelompok.');
  const token=await prepareLANJoin(invite,code);
  const joined=await request<{session:unknown;code:string}>('/join',{data:{invite,code,token}});
  const enrollment=checkLANEnrollment({...joined,token});
  if (enrollment.session.invite!==invite||enrollment.code!==code) throw Error('Sesi balasan tidak cocok dengan kode yang dipilih.');
  return enrollment;
}

export async function deliverLAN(local:Classroom,attemptId:string,checkOnly:boolean) {
  const enrollment=local.lan;
  if (!enrollment) throw Error('Gabung ke sesi LAN dahulu.');
  const operation=await beginLANDelivery(local,attemptId);
  if (!operation) return;
  const {job,attempt}=operation, sessionId=enrollment.session.id, token=enrollment.token;
  const route='/sessions/'+sessionId;
  let status:LANState, message='', receipt:LANReceipt|null=null;
  try {
    const response=checkOnly
      ? await request<{receipt:unknown}>(route+'/receipts/'+attemptId,{token})
      : await request<{receipt:unknown}>(route+'/attempts',{token,data:makeLANPayload(attempt)});
    receipt=checkLANReceipt(response.receipt,sessionId,attemptId);
    status='confirmed';
  } catch (error) {
    if (checkOnly && error instanceof LANError && error.status===404) {
      status='uncertain';
      message='Bukti belum ditemukan. Kirim ulang dengan ID percobaan yang sama.';
    } else if (error instanceof LANError && error.status>=400 && error.status<500) {
      status='failed';
      message=error.message;
    } else {
      status='uncertain';
      message='Server mungkin sudah menerima jawaban. Periksa bukti atau kirim ulang dengan ID yang sama.';
    }
  }
  await completeLANDelivery(local,attemptId,job,{status,message,receipt});
}
