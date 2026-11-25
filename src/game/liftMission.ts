import { isLiftTool, liftDesigns, liftLoad, liftTools, type LiftTool } from '../data/liftContent';

export const liftStepsPerTrial = 4;

export interface LiftMeasurement {
  tool:LiftTool;
  trialId:number;
  forceN:number;
  distanceM:number;
  heightM:number;
  workJ:number;
}

export function measureLift(tool:LiftTool, step:number) {
  const fraction=step/liftStepsPerTrial;
  const forceN=liftLoad.weightN*liftLoad.riseM/liftDesigns[tool].distanceM;
  const distanceM=liftDesigns[tool].distanceM*fraction;
  return {forceN,distanceM,heightM:liftLoad.riseM*fraction,workJ:forceN*distanceM};
}

interface LiftTrial { id:number; tool:LiftTool; step:number }
interface LiftConclusion { lower:string; work:string; reason:string }
export interface LiftProgress {
  version:1;
  accepted:boolean;
  read:boolean;
  tool:LiftTool|null;
  sequence:number;
  trial:LiftTrial|null;
  records:Partial<Record<LiftTool,LiftMeasurement>>;
  conclusion:LiftConclusion|null;
  completed:boolean;
  reward:0|100;
  firstCompletedAt:string|null;
}

export const initialLift=():LiftProgress=>({
  version:1,accepted:false,read:false,tool:null,sequence:0,trial:null,records:{},conclusion:null,
  completed:false,reward:0,firstCompletedAt:null,
});

export const liftReady=(p:LiftProgress)=>liftTools.every(tool=>p.records[tool]);
const goodConclusion=(answer:LiftConclusion|null)=>answer?.lower==='ramp'&&answer.work==='same'&&answer.reason==='longer';

export type LiftEvent=
  | { type:'accept'|'read'|'start' }
  | { type:'choose'; tool:LiftTool }
  | { type:'advance'; id:number; expectedStep:number }
  | { type:'record'|'discard'; id:number }
  | { type:'finish'; answer:LiftConclusion };

export function liftTransition(p:LiftProgress,event:LiftEvent,at=new Date().toISOString()):LiftProgress {
  if(p.completed) return p;
  if(event.type==='accept') return p.accepted?p:{...p,accepted:true};
  if(!p.accepted) return p;
  if(event.type==='read') return p.read?p:{...p,read:true};
  if(!p.read) return p;
  switch(event.type) {
    case 'choose':
      return isLiftTool(event.tool)&&p.tool!==event.tool?{...p,tool:event.tool,trial:null}:p;
    case 'start':
      if(!p.tool||p.trial||p.sequence===Number.MAX_SAFE_INTEGER) return p;
      return {...p,sequence:p.sequence+1,trial:{id:p.sequence+1,tool:p.tool,step:0}};
    case 'advance': {
      const trial=p.trial;
      if(!trial||trial.id!==event.id||trial.step!==event.expectedStep||trial.step>=liftStepsPerTrial) return p;
      return {...p,trial:{...trial,step:trial.step+1}};
    }
    case 'discard':
      return p.trial?.id===event.id?{...p,trial:null}:p;
    case 'record': {
      const trial=p.trial;
      if(!trial||trial.id!==event.id||trial.step!==liftStepsPerTrial) return p;
      const measurement={tool:trial.tool,trialId:trial.id,...measureLift(trial.tool,trial.step)};
      return {...p,trial:null,records:{...p.records,[trial.tool]:measurement}};
    }
    case 'finish':
      if(p.trial||!liftReady(p)||!goodConclusion(event.answer)) return p;
      return {...p,conclusion:event.answer,completed:true,reward:100,firstCompletedAt:at};
    default:
      return p;
  }
}

export function parseLift(raw:unknown):LiftProgress {
  const fail=():never=>{throw Error('Data M10 tidak valid.');};
  const p=raw as LiftProgress;
  if(!p||p.version!==1||typeof p.accepted!=='boolean'||typeof p.read!=='boolean'||(p.read&&!p.accepted)||
    (p.tool!==null&&(!p.read||!isLiftTool(p.tool)))||!Number.isSafeInteger(p.sequence)||p.sequence<0||
    (!p.read&&p.sequence!==0)||!p.records||typeof p.records!=='object'||Array.isArray(p.records)||
    Object.keys(p.records).some(key=>!isLiftTool(key))) return fail();

  const ids=new Set<number>();
  for(const tool of liftTools) {
    if(!Object.hasOwn(p.records,tool)) continue;
    const r=p.records[tool];
    if(!p.read||!r||r.tool!==tool||!Number.isSafeInteger(r.trialId)||r.trialId<1||r.trialId>p.sequence||ids.has(r.trialId)) return fail();
    const expected=measureLift(tool,liftStepsPerTrial);
    if(r.forceN!==expected.forceN||r.distanceM!==expected.distanceM||r.heightM!==expected.heightM||r.workJ!==expected.workJ) return fail();
    ids.add(r.trialId);
  }

  if(p.trial!==null&&(!p.trial||!p.tool||p.trial.tool!==p.tool||p.trial.id!==p.sequence||p.trial.id<1||
    ids.has(p.trial.id)||!Number.isInteger(p.trial.step)||p.trial.step<0||p.trial.step>liftStepsPerTrial)) return fail();
  if(typeof p.completed!=='boolean') return fail();
  if(p.completed) {
    if(p.trial||!liftReady(p)||!goodConclusion(p.conclusion)||p.reward!==100||typeof p.firstCompletedAt!=='string'||
      !Number.isFinite(Date.parse(p.firstCompletedAt))||new Date(p.firstCompletedAt).toISOString()!==p.firstCompletedAt) return fail();
  } else if(p.reward!==0||p.conclusion!==null||p.firstCompletedAt!==null) return fail();
  return structuredClone(p);
}

export function liftMissionSteps(p:LiftProgress) {
  return [
    {place:'bima',title:'Temui Kak Bima',detail:'Terima tugas mengangkat tandon di W06.',done:p.accepted},
    {place:'liftBook',title:'Baca buku usaha',detail:'Periksa gaya, jarak searah gaya, dan asumsi model.',done:p.read},
    {place:'liftBench',title:'Uji bidang miring dan katrol',detail:'Pilih alat dan catat hasil kedua rancangan.',done:liftReady(p)},
    {place:'liftBench',title:'Bandingkan usaha',detail:'Jelaskan pengaruh jarak terhadap gaya dengan bukti.',done:p.completed},
  ] as const;
}
