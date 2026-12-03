import { randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { digest } from './common.mjs';
import { lanDataDirectory, openLANStore, writeTransaction } from './lan-storage.mjs';

export const LAN_API = '/api/kelas';
const protocol = 1;
const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
const participantKey = /^[a-f0-9]{64}$/;
const inviteCode = /^[A-F0-9]{12}$/;
const groupCode = /^[A-Z0-9_-]{1,20}$/;
const loopback = new Set(['127.0.0.1','::1','::ffff:127.0.0.1']);
const maxBody = 40 * 1024;
const areas = ['concept','data','problem'];
const validDate = date=>typeof date==='string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(date)
  && Number.isFinite(Date.parse(date)) && new Date(date).toISOString()===date;
const integer = (value,min,max)=>Number.isSafeInteger(value) && value>=min && value<=max;
const keys = (value,...allowed)=>value && typeof value==='object' && !Array.isArray(value)
  && Object.keys(value).length===allowed.length && allowed.every(key=>Object.hasOwn(value,key));
const text = (value,max)=>typeof value==='string' && value.length<=max && !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(value);
const safeEqual = (a,b)=>timingSafeEqual(Buffer.from(digest(a)),Buffer.from(digest(b)));

class RequestError extends Error {
  constructor(status,message) { super(message); this.status=status; }
}
const invalid = message=>{ throw new RequestError(400,message); };
const denied = ()=>{ throw new RequestError(403,'Akses ini memerlukan izin yang sesuai.'); };
const conflict = message=>{ throw new RequestError(409,message); };
const missing = message=>{ throw new RequestError(404,message); };
const bearer = req=>/^Bearer ([A-Za-z0-9_-]{1,80})$/.exec(req.headers.authorization??'')?.[1]??'';

function jsonBody(req) {
  if (req.headers['content-type']?.split(';')[0].trim().toLowerCase()!=='application/json') {
    req.resume();
    throw new RequestError(415,'Gunakan format JSON.');
  }
  return new Promise((resolve,reject)=>{
    const chunks=[];
    let length=0;
    req.on('data',chunk=>{
      length+=chunk.length;
      if (length<=maxBody) chunks.push(chunk);
      else if (length-chunk.length<=maxBody) reject(new RequestError(413,'Berkas jawaban terlalu besar.'));
    });
    req.on('end',()=>{
      if (length>maxBody) return;
      try { resolve(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(chunks)))); }
      catch { reject(new RequestError(400,'Data JSON tidak dapat dibaca.')); }
    });
    req.on('error',reject);
  });
}

function exportSession(row) {
  return { id:row.id,invite:row.invite,grade:row.grade,target:row.target,createdAt:row.created_at };
}
function receipt(row) {
  return { sessionId:row.session_id,attemptId:row.attempt_id,receiptId:row.receipt_id,receivedAt:row.received_at };
}

function readAttempt(body,catalog,target) {
  if (!keys(body,'id','number','mission','bankVersion','submittedAt','response','evidence') ||
      typeof body.id!=='string'||!uuid.test(body.id)||!integer(body.number,1,10_000)||
      body.bankVersion!==catalog.version||typeof body.mission!=='string'||!Object.hasOwn(catalog.items,body.mission)||
      !validDate(body.submittedAt)||!Array.isArray(body.evidence)||!body.evidence.length||
      body.evidence.length>80||body.evidence.some(line=>!text(line,700)||!line.trim())) invalid('Bukti atau versi evaluasi tidak valid.');
  if (body.mission!==target && body.mission.split('-')[0]!==target) {
    invalid('Evaluasi di luar bab atau episode sesi guru.');
  }
  const spec=catalog.items[body.mission], answer=body.response;
  if (!keys(answer,'concept','data','problem','reason','reflection','hints')||
      !integer(answer.concept,0,spec.concept.options.length-1)||!integer(answer.data,0,spec.data.options.length-1)||
      !Array.isArray(answer.problem)||answer.problem.length!==spec.problem.answer.length||
      answer.problem.some(option=>!integer(option,0,spec.problem.options.length-1))||new Set(answer.problem).size!==answer.problem.length||
      !text(answer.reason,800)||!answer.reason.trim()||!text(answer.reflection,800)||!answer.reflection.trim()||
      !Array.isArray(answer.hints)||answer.hints.length>areas.length||
      new Set(answer.hints).size!==answer.hints.length||answer.hints.some(hint=>!areas.includes(hint))) invalid('Jawaban terstruktur atau refleksi tidak valid.');
  const hints=areas.filter(area=>answer.hints.includes(area));
  const cleanAnswer={ concept:answer.concept,data:answer.data,problem:answer.problem,
    reason:answer.reason.replace(/\r\n?/g,'\n'),reflection:answer.reflection.replace(/\r\n?/g,'\n'),hints };
  const payload={ id:body.id,number:body.number,mission:body.mission,bankVersion:body.bankVersion,
    submittedAt:body.submittedAt,response:cleanAnswer,evidence:body.evidence };
  const levels={ concept:answer.concept===spec.concept.answer?3:0, data:answer.data===spec.data.answer?3:0,
    problem:answer.problem.filter((option,index)=>option===spec.problem.answer[index]).length };
  const answerLabels={ concept:spec.concept.options[answer.concept],data:spec.data.options[answer.data],
    problem:answer.problem.map((option,index)=>spec.problem.kind==='order' ? spec.problem.options[option]
      : spec.problem.labels[index]+' → '+spec.problem.options[option]) };
  return { hash:digest(JSON.stringify(payload)), attempt:{ ...payload,levels,answerLabels,
    hintLabels:hints.map(area=>spec[area].focus),reinforcement:areas.filter(area=>levels[area]<3).map(area=>spec[area].focus) } };
}

export function createLANCollection({ publicRoot, dataRoot=lanDataDirectory(), addresses=()=>[] }) {
  let catalog, DatabaseSync, database;
  try {
    catalog=JSON.parse(readFileSync(path.join(publicRoot,'.lan-catalog.json'),'utf8'));
    ({DatabaseSync}=process.getBuiltinModule('node:sqlite')??{});
  } catch { /* A plain static build can still run offline. */ }
  const available=!!(catalog?.items && Number.isSafeInteger(catalog.version) && DatabaseSync);
  const teacherKey=available ? 'GURU-'+randomBytes(18).toString('base64url') : null;
  const db=()=>database??=openLANStore(DatabaseSync,dataRoot,publicRoot);
  const session=id=>{
    const row=db().prepare('SELECT * FROM sessions WHERE id=?').get(id);
    if (!row) missing('Sesi LAN tidak ditemukan.');
    return row;
  };
  function participant(req,id) {
    const token=bearer(req);
    const row=participantKey.test(token) && db().prepare('SELECT code FROM participants WHERE session_id=? AND token_hash=?').get(id,digest(token));
    if (!row) denied();
    return row.code;
  }
  function attemptRow(id,attemptId) {
    return db().prepare('SELECT * FROM attempts WHERE session_id=? AND attempt_id=?').get(id,attemptId);
  }
  const present=row=>({ code:row.participant_code,receipt:receipt(row),attempt:{
    ...JSON.parse(row.payload),review:row.review_at ? {level:row.review_level,note:row.review_note,at:row.review_at} : null,
  } });

  async function teacher(req,parts,reply) {
    if (!safeEqual(bearer(req),teacherKey)) denied();
    if (parts.length===0 && req.method==='GET') {
      const sessions=db().prepare(`SELECT s.*,(SELECT COUNT(*) FROM attempts WHERE session_id=s.id) AS received
        FROM sessions s ORDER BY created_at DESC`).all();
      return reply(200,{ sessions:sessions.map(row=>({...exportSession(row),received:row.received})),addresses:addresses().map(ip=>'http://'+ip+':'+req.socket.localPort) });
    }
    if (parts.length===0 && req.method==='POST') {
      const body=await jsonBody(req);
      if (!keys(body,'grade','target')||!['VII','VIII','IX'].includes(body.grade)||
          typeof body.target!=='string'||!Object.hasOwn(catalog.items,body.target)) invalid('Pilih kelas dan bab atau episode yang tersedia.');
      const row={ id:randomUUID(),invite:randomBytes(6).toString('hex').toUpperCase(),grade:body.grade,target:body.target,created_at:new Date().toISOString() };
      db().prepare('INSERT INTO sessions VALUES (?,?,?,?,?)').run(row.id,row.invite,row.grade,row.target,row.created_at);
      return reply(201,{session:exportSession(row)});
    }
    const [id,route,attemptId]=parts;
    if (!uuid.test(id??'')) missing('Sesi LAN tidak ditemukan.');
    if (parts.length===1 && req.method==='GET') {
      const info=exportSession(session(id));
      const attempts=db().prepare('SELECT * FROM attempts WHERE session_id=? ORDER BY participant_code,received_at,attempt_id').all(id);
      return reply(200,{session:info,results:attempts.map(present)});
    }
    if (parts.length===3 && route==='reviews' && uuid.test(attemptId) && req.method==='POST') {
      const body=await jsonBody(req);
      if (!keys(body,'level','note','previousAt')||!integer(body.level,0,3)||!text(body.note,800)||
          (body.previousAt!==null&&!validDate(body.previousAt))) invalid('Telaah memerlukan tingkat 0–3 dan catatan hingga 800 karakter.');
      const updated=writeTransaction(db(),()=>{
        const old=attemptRow(id,attemptId);
        if (!old) missing('Hasil belum diterima.');
        if (old.review_at!==body.previousAt) conflict('Telaah berubah. Muat ulang rekap.');
        const at=new Date(Math.max(Date.now(),old.review_at?Date.parse(old.review_at)+1:0)).toISOString();
        db().prepare('UPDATE attempts SET review_level=?,review_note=?,review_at=? WHERE session_id=? AND attempt_id=?')
          .run(body.level,body.note.replace(/\r\n?/g,'\n'),at,id,attemptId);
        return present(attemptRow(id,attemptId));
      });
      return reply(200,{result:updated});
    }
    missing('Layanan guru tidak ditemukan.');
  }

  async function join(req,reply) {
    const body=await jsonBody(req);
    if (!keys(body,'invite','code','token')||typeof body.invite!=='string'||!inviteCode.test(body.invite)||
        typeof body.code!=='string'||!groupCode.test(body.code)||typeof body.token!=='string'||!participantKey.test(body.token)) {
      invalid('Masukkan kode sesi dan kode kelompok yang valid.');
    }
    const info=writeTransaction(db(),()=>{
      const room=db().prepare('SELECT * FROM sessions WHERE invite=?').get(body.invite);
      if (!room) missing('Kode sesi belum tersedia pada peluncur ini.');
      const old=db().prepare('SELECT token_hash FROM participants WHERE session_id=? AND code=?').get(room.id,body.code);
      const tokenHash=digest(body.token);
      if (old && !safeEqual(old.token_hash,tokenHash)) conflict('Kode kelompok sudah dipakai di sesi ini. Gunakan perangkat awal atau kode kelompok lain.');
      if (!old) db().prepare('INSERT INTO participants VALUES (?,?,?)').run(room.id,body.code,tokenHash);
      return exportSession(room);
    });
    return reply(200,{session:info,code:body.code});
  }

  async function student(req,parts,reply) {
    const [id,route,attemptId]=parts;
    if (!uuid.test(id??'')) missing('Sesi LAN tidak ditemukan.');
    const code=participant(req,id);
    if (route==='attempts' && parts.length===2 && req.method==='POST') {
      const body=await jsonBody(req);
      const {hash,attempt}=readAttempt(body,catalog,session(id).target);
      const result=writeTransaction(db(),()=>{
        const old=attemptRow(id,attempt.id);
        if (old) {
          if (old.participant_code!==code || old.payload_hash!==hash) conflict('ID percobaan sudah terdaftar dengan data berbeda.');
          return { new:false,receipt:receipt(old) };
        }
        const row={session_id:id,attempt_id:attempt.id,participant_code:code,payload_hash:hash,
          payload:JSON.stringify(attempt),receipt_id:randomUUID(),received_at:new Date().toISOString()};
        db().prepare(`INSERT INTO attempts (session_id,attempt_id,participant_code,payload_hash,payload,receipt_id,received_at)
          VALUES (?,?,?,?,?,?,?)`).run(row.session_id,row.attempt_id,row.participant_code,row.payload_hash,row.payload,row.receipt_id,row.received_at);
        return { new:true,receipt:receipt(row) };
      });
      return reply(result.new?201:200,{receipt:result.receipt});
    }
    if (route==='receipts' && parts.length===3 && uuid.test(attemptId) && req.method==='GET') {
      const saved=attemptRow(id,attemptId);
      if (saved?.participant_code!==code) missing('Bukti penerimaan belum ditemukan.');
      return reply(200,{receipt:receipt(saved)});
    }
    missing('Layanan pengumpulan tidak ditemukan.');
  }

  async function handle(req,res,pathname) {
    const reply=(status,body)=>{
      if (res.destroyed||res.writableEnded) return;
      res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',
        'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'});
      res.end(JSON.stringify({version:protocol,...body}));
    };
    try {
      const port=req.socket.localPort;
      const local=['localhost','127.0.0.1','[::1]'].map(host=>host+':'+port);
      const host=req.headers.host;
      if (![...local,...addresses().map(address=>address+':'+port)].includes(host) ||
          (req.headers.origin && req.headers.origin!=='http://'+host) ||
          req.headers['sec-fetch-site']==='cross-site') denied();
      const parts=pathname.slice(LAN_API.length+1).split('/');
      const teacherAvailable=local.includes(host) && loopback.has(req.socket.remoteAddress);
      if (parts.length===1 && parts[0]==='status' && req.method==='GET') return reply(200,{enabled:available,teacher:available&&teacherAvailable});
      if (!available) throw new RequestError(503,'Pengumpulan tersedia melalui peluncur paket terbaru.');
      if (parts[0]==='teacher' && parts[1]==='sessions') {
        if (!teacherAvailable) denied();
        return await teacher(req,parts.slice(2),reply);
      }
      if (parts[0]==='join' && parts.length===1 && req.method==='POST') return await join(req,reply);
      if (parts[0]==='sessions') return await student(req,parts.slice(1),reply);
      missing('Layanan LAN tidak ditemukan.');
    } catch (error) {
      // Never return paths, credentials or database internals.
      const status=error instanceof RequestError?error.status:503;
      reply(status,{error:error instanceof RequestError?error.message:'Penyimpanan server sedang tidak tersedia. Periksa peluncur lalu coba kembali.'});
    }
  }
  return { handle, teacherKey, close:()=>{database?.close();database=null;} };
}
