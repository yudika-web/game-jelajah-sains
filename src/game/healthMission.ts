import { breathSeconds, breathingData, healthConclusion, healthEpisodes, healthIds, ratePerMinute, type HealthId } from '../data/healthContent';

export interface HealthEpisodeProgress {
  read: boolean;
  observations: { task: string; choice: string; reading?: { cycles:number; seconds:number; perMinute:number } }[];
  explanation: string | null;
}

export type HealthEvent =
  | { type:'read'; episode:HealthId }
  | { type:'observe'; episode:HealthId; task:string; choice:string }
  | { type:'explain'; episode:HealthId; answer:string }
  | { type:'finish'; answer:string };

type Evidence = Exclude<HealthEvent,{type:'finish'}> | {type:'finish'; answer:string; at:string};
export interface HealthProgress {
  version: 1;
  episodes: Record<HealthId,HealthEpisodeProgress>;
  history: Evidence[];
  completed: boolean;
  reward: 0 | 100;
  firstCompletedAt: string | null;
}

const initialEpisode = (): HealthEpisodeProgress => ({read:false,observations:[],explanation:null});
export const initialHealth = (): HealthProgress => ({
  version:1,
  episodes:{'M09-E1':initialEpisode(),'M09-E2':initialEpisode(),'M09-E3':initialEpisode(),'M09-E4':initialEpisode()},
  history:[],completed:false,reward:0,firstCompletedAt:null,
});

export const healthCount = (p:HealthProgress) => healthIds.filter(id=>p.episodes[id].explanation).length;

function apply(p:HealthProgress,event:Evidence):HealthProgress {
  if(p.completed) return p;
  if(event.type==='finish') {
    if(healthCount(p)!==healthIds.length||event.answer!==healthConclusion.answer||typeof event.at!=='string'||
      !Number.isFinite(Date.parse(event.at))||new Date(event.at).toISOString()!==event.at) return p;
    return {...p,completed:true,reward:100,firstCompletedAt:event.at};
  }
  if(!healthIds.includes(event.episode)) return p;
  const episode=p.episodes[event.episode], content=healthEpisodes[event.episode];
  const update=(next:HealthEpisodeProgress):HealthProgress=>({...p,episodes:{...p.episodes,[event.episode]:next}});
  if(event.type==='read') return episode.read?p:update({...episode,read:true});
  if(!episode.read||episode.explanation) return p;
  if(event.type==='observe') {
    const next=content.tasks[episode.observations.length];
    if(!next||event.task!==next.id||event.choice!==next.answer) return p;
    const observation:HealthEpisodeProgress['observations'][number]={task:event.task,choice:event.choice};
    if(event.episode==='M09-E2') {
      const {cycles}=breathingData[next.id as keyof typeof breathingData];
      observation.reading={cycles,seconds:breathSeconds,perMinute:ratePerMinute(cycles)};
    }
    return update({...episode,observations:[...episode.observations,observation]});
  }
  if(event.type==='explain'&&episode.observations.length===content.tasks.length&&event.answer===content.explanation.answer)
    return update({...episode,explanation:event.answer});
  return p;
}

function record(p:HealthProgress,event:Evidence) {
  const next=apply(p,event);
  return next===p?p:{...next,history:[...p.history,event]};
}

export function healthTransition(p:HealthProgress,event:HealthEvent,at=new Date().toISOString()) {
  return record(p,event.type==='finish'?{...event,at}:event);
}

const maxEvidence=1+healthIds.reduce((total,id)=>total+2+healthEpisodes[id].tasks.length,0);

export function parseHealth(raw:unknown):HealthProgress {
  const fail=():never=>{throw Error('Data M09 tidak valid.');};
  const saved=raw as HealthProgress;
  if(!saved||saved.version!==1||!Array.isArray(saved.history)||saved.history.length>maxEvidence) return fail();
  let p=initialHealth();
  for(const event of saved.history) {
    if(!event||typeof event!=='object') return fail();
    const next=record(p,event);
    if(next===p) return fail();
    p=next;
  }
  if(saved.completed!==p.completed||saved.reward!==p.reward||saved.firstCompletedAt!==p.firstCompletedAt) return fail();
  return structuredClone(p);
}

export function healthSteps(p:HealthProgress) {
  return [
    {place:'ratri',title:'Temui Bu Ratri',detail:'Pilih episode di Pos Warga Sehat.',done:healthIds.some(id=>p.episodes[id].read)},
    ...healthIds.map(id=>({place:'healthBench',title:healthEpisodes[id].title,detail:'Uji model, simpan bukti, dan jelaskan fungsinya.',done:!!p.episodes[id].explanation})),
    {place:'healthBench',title:'Simpulkan bab',detail:'Gunakan bukti dari keempat episode.',done:p.completed},
  ] as const;
}
