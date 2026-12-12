export const ridgeIds = ['A07','A08','A09'] as const;
export type RidgeId = typeof ridgeIds[number];
export const ridge = {
  A07:{title:'Relai di Bawah Batu',region:'workshop',keywords:'frekuensi sensor getaran bengkel relai',end:2},
  A08:{title:'Titian Bergeser',region:'geopark',keywords:'amplitudo simpangan platform getaran pijakan',end:3},
  A09:{title:'Golem Resonansi',region:'geopark',keywords:'gema boss mineral lift tebing',end:3},
} as const;
export const isRidgeId=(id:string):id is RidgeId=>ridgeIds.some(key=>key===id);
export type RidgeProgress=Partial<Record<RidgeId,number>>;
export function parseRidge(raw:unknown):RidgeProgress {
  if(!raw || typeof raw!=='object' || Array.isArray(raw)) throw Error('Progres Bab III tidak valid.');
  const result:RidgeProgress={};
  for(const [id,value] of Object.entries(raw)) {
    if(!isRidgeId(id) || !Number.isInteger(value) || value<0 || value>ridge[id].end)
      throw Error('Checkpoint Bab III tidak valid.');
    result[id]=value;
  }
  return result;
}
export function mergeRidge(current:RidgeProgress={},update:RidgeProgress={}):RidgeProgress {
  const result={...current};
  for(const id of ridgeIds) if(update[id]!==undefined) result[id]=Math.max(current[id]??0,update[id]);
  return result;
}
export const ridgeComplete=(progress:RidgeProgress|undefined,id:RidgeId)=>progress?.[id]===ridge[id].end;
export const relays=[{cycles:3,seconds:1},{cycles:4,seconds:2}];
export const crossings=[[6,2],[1,5],[4,2]];
export const chamberNames=['Basalt','Kuarsa','Inti'];
export const ledges=['Kiri','Tengah','Kanan'];
export function startEcho(room:number,slow:boolean) {
  return {room,slow,lane:1,hearts:3,turn:0,elapsed:0,phase:'warning' as 'warning'|'impact'|'open'};
}
export type Echo=ReturnType<typeof startEcho>;
export function exposed(e:Echo,lane:number) {
  if(e.room===0) return lane===1;
  if(e.room===1) return lane!==(e.turn%2===0?0:2);
  return lane!==[2,1,0][e.turn%3];
}
export function phaseSeconds(e:Echo) {
  if(e.phase==='impact') return .45;
  if(e.phase==='open') return e.slow?4:2.6;
  return (e.slow?5:3.2)-e.room*.4;
}
export function tickEcho(e:Echo,seconds:number) {
  if(e.hearts===0) return;
  e.elapsed+=Math.min(.1,Math.max(0,seconds));
  if(e.elapsed<phaseSeconds(e)) return;
  e.elapsed=0;
  if(e.phase==='warning') {
    if(exposed(e,e.lane)) e.hearts--;
    e.phase='impact';
  } else if(e.phase==='impact') e.phase='open';
  else {e.turn++;e.phase='warning';}
}
export function canDampen(e:Echo) {
  return e.hearts>0 && e.phase==='open' && !exposed(e,e.lane);
}
