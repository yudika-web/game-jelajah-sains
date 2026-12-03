import { assessmentProgress } from './assessmentEvidence';
import { classConfig, checkClassRun, classGameScope, classLaunch, initialClassRun, type ClassConfig, type ClassRun } from './classroom';
import { importBackup, initialGame, makeBackup, type Backup, type GameState } from './gameState';
import { newEconomy, parseEconomy, reconcileCoins, type Economy } from './coinEconomy';
import { SaveConflict } from './storage';
import type { AssessmentId } from '../data/assessmentBank';
import { classroomAssessments, defaultRubric, makeAssessmentAttempt, makeAssessmentReview, validateRubric, type AssessmentAttempt, type AssessmentResponse, type Rubric } from './assessment';

export interface Classroom {
  id: string;
  revision: number;
  createdAt: string;
  config: ClassConfig;
  run: ClassRun;
  game: GameState;
  economy: Economy;
}
interface StoredClassroom extends Omit<Classroom, 'game'> { version: 1; game: Backup }
type ClassroomInfo = Pick<Classroom, 'id' | 'createdAt' | 'config'>;

const database = 'jelajah-sains-kelas';
const activeKey = 'active';
const sessionKey = (id: string) => `session:${id}`;
function openClassDB() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(database, 1);
    request.onupgradeneeded = () => request.result.createObjectStore('sessions');
    let blocked = false;
    request.onblocked = () => { blocked = true; reject(Error('Tutup tab kelas lain lalu muat ulang.')); };
    request.onsuccess = () => {
      const db = request.result;
      if (blocked) { db.close(); return; }
      db.onversionchange = () => db.close();
      resolve(db);
    };
    request.onerror = () => reject(request.error);
  });
}

async function transact<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore, finish: (value:T)=>void, fail:(error:unknown)=>void)=>void) {
  const db = await openClassDB();
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction('sessions', mode);
      let result: T, error: unknown;
      const fail = (reason: unknown) => { error = reason; tx.abort(); };
      tx.oncomplete = () => resolve(result);
      tx.onabort = () => reject(error ?? tx.error ?? Error('Penyimpanan sesi kelas gagal.'));
      try { run(tx.objectStore('sessions'), value => { result = value; }, fail); } catch (reason) { fail(reason); }
    });
  } finally { db.close(); }
}

function read<T>(request: IDBRequest<T>, next: (value:T)=>void, fail:(reason:unknown)=>void) {
  request.onsuccess = () => { try { next(request.result); } catch (reason) { fail(reason); } };
}
function decode(value: unknown): Classroom {
  const row = value as StoredClassroom;
  if (!row || row.version !== 1 || !Number.isSafeInteger(row.revision) || row.revision < 1
    || typeof row.createdAt !== 'string' || !Number.isFinite(Date.parse(row.createdAt))) throw Error('Sesi kelas tidak dapat dibaca.');
  const config = classConfig(row.config), economy = parseEconomy(row.economy);
  if (economy.profileId !== row.id) throw Error('Dompet sesi kelas tidak cocok.');
  return { id:row.id, revision:row.revision, createdAt:row.createdAt, config, economy,
    run:checkClassRun(row.run, config), game:classGameScope(importBackup(row.game, initialGame()).game, config) };
}
function encode(value: Classroom): StoredClassroom {
  return { ...value, version:1, game:makeBackup(classGameScope(value.game, value.config)) };
}
export function listClassrooms() {
  return transact<ClassroomInfo[]>('readonly', (store, finish, fail) => {
    read(store.getAll(IDBKeyRange.bound('session:', 'session:\uffff')), (rows: StoredClassroom[]) => {
      finish(rows.filter(row=>typeof row.id==='string'&&/^[a-f0-9-]{36}$/i.test(row.id)&&typeof row.createdAt==='string')
        .map(row=>({ id:row.id, createdAt:row.createdAt, config:classConfig(row.config) }))
        .sort((a,b)=>b.createdAt.localeCompare(a.createdAt)));
    }, fail);
  });
}
export function loadActiveClassroom() {
  return transact<Classroom | null>('readonly', (store, finish, fail) => {
    read(store.get(activeKey), (active: unknown) => {
      if (typeof active !== 'string') { finish(null); return; }
      read(store.get(sessionKey(active)), value=>finish(decode(value)), fail);
    }, fail);
  });
}
export function openClassroom(id: string | null, expected: string | null) {
  return transact<Classroom | null>('readwrite', (store, finish, fail) => {
    read(store.get(activeKey), current => {
      if ((current ?? null) !== expected) throw new SaveConflict();
      if (id === null) { store.delete(activeKey); finish(null); return; }
      read(store.get(sessionKey(id)), value => { const row = decode(value); store.put(id, activeKey); finish(row); }, fail);
    }, fail);
  });
}
export function createClassroom(value: ClassConfig, expected: string | null) {
  const config = classConfig(value), economy = newEconomy();
  const { region, activeMission } = classLaunch(config.target, config.start);
  const row: Classroom = { id:economy.profileId, revision:1, createdAt:new Date().toISOString(), config, run:initialClassRun(), economy,
    game:{ ...initialGame(), world:{region,activeMission} } };
  return transact<Classroom>('readwrite', (store, finish, fail) => {
    read(store.get(activeKey), current => {
      if ((current ?? null) !== expected) throw new SaveConflict();
      store.add(encode(row), sessionKey(row.id));
      store.put(row.id, activeKey);
      finish(row);
    }, fail);
  });
}
export function saveClassroom(current: Classroom, game: GameState, run: ClassRun) {
  return transact<{ session: Classroom; grants: ReturnType<typeof reconcileCoins>['grants'] }>('readwrite', (store, finish, fail) => {
    read(store.get(activeKey), active => {
      if (active !== current.id) throw new SaveConflict();
      read(store.get(sessionKey(current.id)), value => {
        const existing = decode(value);
        if (existing.revision !== current.revision || !Number.isSafeInteger(existing.revision + 1)) throw new SaveConflict();
        const allowed = classGameScope(game, existing.config);
        // Validate the current attempt independently of the session's first-award ledger.
        const snapshot = importBackup(makeBackup(allowed), initialGame()).game;
        const { economy, grants } = reconcileCoins(existing.economy, snapshot, 'mission-completion');
        const session = { ...existing, revision:existing.revision + 1, economy, game:snapshot, run:checkClassRun(run, existing.config) };
        store.put(encode(session), sessionKey(current.id));
        finish({session,grants});
      }, fail);
    }, fail);
  });
}

export interface AssessmentOwner { id: string; mode: 'classroom' | 'adventure' }
interface AssessmentRecord { owner: string; mission: AssessmentId; attempts: AssessmentAttempt[] }
interface ClassRubric { session: string; weights: Rubric }
const assessmentKey = (owner: AssessmentOwner, mission: AssessmentId) => `${owner.mode==='classroom'?'assessment':'practice'}:${owner.id}:${mission}`;
const rubricKey = (id:string) => `rubric:${id}`;
const classOwner = (id:string): AssessmentOwner => ({ id,mode:'classroom' });
const prefixRange = (prefix:string) => IDBKeyRange.bound(prefix,`${prefix}\uffff`);

export function loadAssessments(owner: AssessmentOwner, mission: AssessmentId) {
  return transact<{ attempts: AssessmentAttempt[]; rubric: Rubric }>('readonly',(store,finish,fail)=>{
    read(store.get(assessmentKey(owner,mission)),(record: AssessmentRecord | undefined)=>{
      const attempts = record?.attempts ?? [];
      if (owner.mode==='adventure') { finish({attempts,rubric:defaultRubric}); return; }
      read(store.get(rubricKey(owner.id)),(rubric: ClassRubric | undefined)=>finish({attempts,rubric:rubric?.weights??defaultRubric}),fail);
    },fail);
  });
}

export function submitAssessment(owner: AssessmentOwner, mission: AssessmentId, response: AssessmentResponse, previousCount: number, game: GameState) {
  return transact<AssessmentAttempt>('readwrite',(store,finish,fail)=>{
    const key = assessmentKey(owner,mission);
    function submit(progress: GameState) {
      read(store.get(key),(record: AssessmentRecord | undefined)=>{
        const attempts = record?.attempts??[];
        if (attempts.length!==previousCount) throw Error('Jawaban sudah berubah di tab lain. Buka kembali evaluasi.');
        const attempt = makeAssessmentAttempt(mission,assessmentProgress(progress,mission),response,attempts.length+1);
        store.put({ owner:owner.id,mission,attempts:[...attempts,attempt] } satisfies AssessmentRecord,key);
        finish(attempt);
      },fail);
    }
    read(store.get(activeKey),active=>{
      if (owner.mode==='adventure' && active===undefined) { submit(game); return; }
      if (owner.mode!=='classroom'||active!==owner.id) throw new SaveConflict();
      read(store.get(sessionKey(owner.id)),value=>{
        const session = decode(value);
        if (!classroomAssessments(session.config).includes(mission)) throw Error('Evaluasi ini berada di luar pilihan sesi kelas.');
        submit(session.game);
      },fail);
    },fail);
  });
}

export interface ClassroomAssessmentReport {
  session: Classroom;
  rubric: Rubric;
  records: Partial<Record<AssessmentId,AssessmentAttempt[]>>;
}

export function loadClassroomAssessmentReports() {
  return transact<ClassroomAssessmentReport[]>('readonly',(store,finish,fail)=>{
    read(store.getAll(prefixRange('session:')),(rows: StoredClassroom[])=>{
      read(store.getAll(prefixRange('rubric:')),(rubrics: ClassRubric[])=>{
        read(store.getAll(prefixRange('assessment:')),(assessments: AssessmentRecord[])=>{
          const bySession = new Map<string,ClassroomAssessmentReport>();
          const weights = new Map(rubrics.map(rubric=>[rubric.session,rubric.weights]));
          for (const value of rows) {
            const session = decode(value);
            bySession.set(session.id,{session,rubric:weights.get(session.id)??defaultRubric,records:{}});
          }
          for (const { owner,mission,attempts } of assessments) {
            const report = bySession.get(owner);
            if (report) report.records[mission] = attempts;
          }
          finish([...bySession.values()].sort((a,b)=>b.session.createdAt.localeCompare(a.session.createdAt)));
        },fail);
      },fail);
    },fail);
  });
}

export function saveClassRubric(id: string, weights: Rubric) {
  return transact<void>('readwrite',(store,finish,fail)=>{
    read(store.get(sessionKey(id)),value=>{
      const session = decode(value);
      store.put({ session:session.id,weights:validateRubric(weights) } satisfies ClassRubric,rubricKey(id));
      finish(undefined);
    },fail);
  });
}

export function reviewAssessment(session: string, mission: AssessmentId, id: string, previousReviewAt: string | null, level: number, note: string) {
  return transact<void>('readwrite',(store,finish,fail)=>{
    const key = assessmentKey(classOwner(session),mission);
    read(store.get(key),(record: AssessmentRecord | undefined)=>{
      const attempt = record?.attempts.find(item=>item.id===id);
      if (!record||!attempt) throw Error('Percobaan tidak ditemukan. Muat ulang rekap.');
      if ((attempt.review?.at??null)!==previousReviewAt) throw Error('Telaah sudah diubah. Buka kembali rekap sebelum menyimpan.');
      attempt.review = makeAssessmentReview(level,note);
      store.put(record,key);
      finish(undefined);
    },fail);
  });
}
