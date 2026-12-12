export const orbitIds=['A10','A11','A12'] as const;
export type OrbitId=typeof orbitIds[number];
export const orbit={
  A10:{title:'Jejak di Luar Stasiun',region:'town',keywords:'observatorium antariksa EVA relai orbit antena',end:2},
  A11:{title:'Energi di Balik Bumi',region:'space',keywords:'panel surya energi baterai fase bayangan',end:2},
  A12:{title:'Orbita-0',region:'space',keywords:'boss inti kendali peta suar modul orbit kota',end:3},
} as const;
export type OrbitProgress=Partial<Record<OrbitId,number>>;
export const isOrbitId=(id:string):id is OrbitId=>orbitIds.some(key=>key===id);
export const orbitComplete=(progress:OrbitProgress|undefined,id:OrbitId)=>progress?.[id]===orbit[id].end;
export function parseOrbit(raw:unknown):OrbitProgress {
  if(!raw||typeof raw!=='object'||Array.isArray(raw)) throw Error('Progres Bab IV tidak valid.');
  const result:OrbitProgress={};
  for(const [id,value] of Object.entries(raw)) {
    if(!isOrbitId(id)||!Number.isInteger(value)||value<0||value>orbit[id].end)
      throw Error('Checkpoint Bab IV tidak valid.');
    result[id]=value;
  }
  return result;
}
export function mergeOrbit(current:OrbitProgress={},update:OrbitProgress={}):OrbitProgress {
  const result={...current};
  for(const id of orbitIds) if(update[id]!==undefined) result[id]=Math.max(current[id]??0,update[id]);
  return result;
}

// Four columns of tether anchors. The array entries refer to positions on the same deck.
export const evaRoutes=[
  {from:8,to:3,blocked:[1,5,11],target:'Antena'},
  {from:3,to:11,blocked:[1,7,9],target:'Relai'},
];
export function reachable(from:number,to:number,blocked:number[]) {
  const steps=Math.abs(from%4-to%4)+Math.abs(Math.floor(from/4)-Math.floor(to/4));
  return steps===1 && to>=0 && to<12 && !blocked.includes(to);
}
export const loads=[
  {name:'Udara',power:4},{name:'Radio',power:2},{name:'Relai',power:3},{name:'Kamera',power:5},
];
export const eclipses=[
  {minutes:30,capacity:3,required:1},
  {minutes:15,capacity:2,required:2},
];
export function energyCost(step:number,enabled:Set<number>) {
  const watts=loads.reduce((sum,load,i)=>sum+(enabled.has(i)?load.power:0),0);
  return watts*eclipses[step].minutes/60;
}

export const modules=['Panel','Antena','Inti'];
export function newOrbitFight(step:number,slow:boolean) {
  return {step,slow,position:1,turn:0,hearts:3,elapsed:0,phase:'scan' as 'scan'|'pulse'|'link',sheltered:false};
}
export type OrbitFight=ReturnType<typeof newOrbitFight>;
export const shelter=(f:OrbitFight)=>[0,2,1][(f.step+f.turn)%3];
export const linkTarget=(f:OrbitFight)=>(shelter(f)+1+f.step%2)%3;
export function orbitDuration(f:OrbitFight) {
  if(f.phase==='pulse') return .55;
  return (f.slow?5:3.4)-f.step*.35;
}
export function canLink(f:OrbitFight) {
  return f.hearts>0 && f.phase==='link' && f.sheltered && f.position===linkTarget(f);
}
export function tickOrbit(f:OrbitFight,dt:number) {
  if(!f.hearts) return;
  f.elapsed+=Math.min(.1,Math.max(0,dt));
  if(f.elapsed<orbitDuration(f)) return;
  f.elapsed=0;
  if(f.phase==='scan') {
    f.sheltered=f.position===shelter(f);
    if(!f.sheltered) f.hearts--;
    f.phase='pulse';
  } else if(f.phase==='pulse' && f.sheltered) f.phase='link';
  else {f.phase='scan';f.turn++;f.sheltered=false;}
}
