import {vaultXP} from './tideVault';
import type {PatrolRegion} from './patrol';
import type {FieldNotes} from './fieldNotes';
import {explorerStats,levelThresholds,type Expedition} from './trainingArena';

export const skills={
  alert:{name:'Waspada',level:2,effect:'Waktu peringatan bertambah 0,8 detik.'},
  mend:{name:'Pulih',level:3,effect:'Menghindar saat terluka memulihkan 1 energi, sekali per patroli.'},
  echo:{name:'Resonansi',level:4,effect:'Pulsa pertama setelah menahan serangan dengan Perisai memecahkan 2 inti.'},
} as const;
export const materials={
  town:{name:'Kaca prisma',place:'Kota Sains'},
  garden:{name:'Serat sulur',place:'Kebun Kehidupan'},
  workshop:{name:'Kristal',place:'Bengkel dan Energi'},
} as const;
export const modules={
  lens:{name:'Lensa Prisma',source:'town',cost:1,effect:'Jangkauan Pulsa bertambah 2 satuan.'},
  bloom:{name:'Kelopak Waktu',source:'garden',cost:1,effect:'Inti lawan terbuka 1,2 detik lebih lama.'},
  crystal:{name:'Inti Kristal',source:'workshop',cost:1,effect:'Mulai patroli dengan 4 energi.'},
  aurora:{name:'Penjaga Aurora',source:null,cost:3,effect:'Menahan satu serangan yang lolos dari Perisai secara otomatis.'},
} as const;
export type ModuleId=keyof typeof modules;
export type SkillId=keyof typeof skills;
export const moduleIds=Object.keys(modules) as ModuleId[];
export const skillIds=Object.keys(skills) as SkillId[];
export const sites=Object.keys(materials) as PatrolRegion[];
export type Kit={crafted:ModuleId[];gear:ModuleId|null;skill:SkillId|null};
export type PatrolBonuses=Pick<Kit,'gear'|'skill'>&{extraTime:number};
export const emptyKit=():Kit=>({crafted:[],gear:null,skill:null});

// The wallet is derived from permanent first clears and unique builds. No balance
// or XP field from a backup can mint currency, even after repeated imports.
export function profile(expedition:Expedition,notes:FieldNotes){
  const wins=[...new Set(notes.patrols)],kit=notes.kit??emptyKit();
  const {level,xp}=explorerStats(expedition,wins);
  const start=levelThresholds[level-1],next=levelThresholds[level] as number|undefined;
  const alloy=2*wins.length-kit.crafted.reduce((spent,id)=>spent+modules[id].cost,0);
  const unused=wins.filter(site=>!kit.crafted.some(id=>modules[id].source===site));
  const bonuses:PatrolBonuses={gear:kit.gear,skill:kit.skill,extraTime:Math.max(0,level-4)/10};
  return {level,xp,start,next,alloy,wins,unused,kit,bonuses,vault:vaultXP(expedition.vault)};
}
export type Profile=ReturnType<typeof profile>;
export function missingSite(id:ModuleId,wins:readonly PatrolRegion[]){
  const origin=modules[id].source;
  return origin?(wins.includes(origin)?undefined:origin):sites.find(site=>!wins.includes(site));
}
export function canBuild(p:Profile,id:ModuleId){
  return !p.kit.crafted.includes(id)&&!missingSite(id,p.wins)&&p.alloy>=modules[id].cost;
}
export type KitAction={kind:'build'|'gear';id:ModuleId}|{kind:'skill';id:SkillId};
export function changeKit(p:Profile,action:KitAction):Kit|null{
  const {kit}=p;
  if(action.kind==='skill'){
    if(p.level<skills[action.id].level)return null;
    return {...kit,skill:kit.skill===action.id?null:action.id};
  }
  if(action.kind==='build'){
    if(!canBuild(p,action.id))return null;
    return {...kit,crafted:[...kit.crafted,action.id],gear:action.id};
  }
  if(!kit.crafted.includes(action.id))return null;
  return {...kit,gear:kit.gear===action.id?null:action.id};
}

export function parseKit(raw:unknown,wins:PatrolRegion[],expedition:Expedition):Kit{
  const kit=raw as Kit;
  if(!kit||!Array.isArray(kit.crafted)||kit.crafted.length>moduleIds.length||
    new Set(kit.crafted).size!==kit.crafted.length||
    kit.crafted.some(id=>!moduleIds.includes(id)||missingSite(id,wins)!==undefined)||
    (kit.gear!==null&&!kit.crafted.includes(kit.gear))||
    (kit.skill!==null&&(!skillIds.includes(kit.skill)||explorerStats(expedition,wins).level<skills[kit.skill].level)))
    throw Error('Perlengkapan atau kemampuan penjelajah tidak valid.');
  return {crafted:[...kit.crafted],gear:kit.gear,skill:kit.skill};
}

// Same-profile imports preserve first clears and recipes even if the backup
// predates the workshop. Profile switches already reset the current game.
export function mergeKit(current:FieldNotes,incoming:FieldNotes):FieldNotes{
  const wins=[...new Set([...(current.patrols??[]),...(incoming.patrols??[])])];
  const selection=incoming.kit??current.kit;
  const crafted=[...new Set([...(current.kit?.crafted??[]),...(incoming.kit?.crafted??[])])];
  return {...incoming,...(wins.length?{patrols:wins}:{}),...(selection?{kit:{...selection,crafted}}:{})};
}
