export const estuaryIds = ['A04', 'A05', 'A06'] as const;
export type EstuaryId = typeof estuaryIds[number];
export const estuary = {
  A04: {title:'Konvoi di Muara', region:'river', keywords:'kapal sensor kawal kabut muara', end:3},
  A05: {title:'Alur di Balik Kabut', region:'coast', keywords:'kedalaman ROV pelampung tempat sandar', end:2},
  A06: {title:'Kepiting Derek', region:'coast', keywords:'boss robot pelabuhan suar feri warga', end:3},
} as const;
export function isEstuaryId(id:string):id is EstuaryId {
  return estuaryIds.some(value=>value===id);
}
export type EstuaryProgress = Partial<Record<EstuaryId,number>> & {buoy?:true};
export function parseEstuary(raw:unknown):EstuaryProgress {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw Error('Progres Bab II tidak valid.');
  const result:EstuaryProgress={};
  for (const [key,value] of Object.entries(raw)) {
    if (key==='buoy' && value===true) result.buoy=true;
    else if (isEstuaryId(key) && Number.isInteger(value) && value>=0 && value<=estuary[key].end) result[key]=value;
    else throw Error('Checkpoint Bab II tidak valid.');
  }
  if (result.buoy && !result.A05) throw Error('Pelampung belum dipetakan.');
  return result;
}
export function mergeEstuary(current:EstuaryProgress={},incoming:EstuaryProgress={}):EstuaryProgress {
  const result={...current};
  for (const id of estuaryIds) if (incoming[id]!==undefined) result[id]=Math.max(current[id]??0,incoming[id]);
  if (incoming.buoy) result.buoy=true;
  return result;
}
export const estuaryComplete=(progress:EstuaryProgress|undefined,id:EstuaryId)=>progress?.[id]===estuary[id].end;
export const lanes=['Barat','Tengah','Timur'] as const;
export const escortLegs=[
  {heading:'Lepas dari dermaga',report:'Kayu hanyut memenuhi alur barat. Perahu nelayan sedang memasang jaring di tengah.',safe:2},
  {heading:'Lintasi pertemuan arus',report:'Buih melintasi alur tengah dan timur. Permukaan air di sisi barat tenang.',safe:0},
  {heading:'Masuki teluk',report:'Karang terlihat di kedua tepi. Dua pelampung hijau menandai celah di tengah.',safe:1},
];
export const soundings=[
  {heading:'Pindai ambang muara',depths:[1.4,3.2,1.8]},
  {heading:'Cari alur ke pelabuhan',depths:[3.4,1.9,1.5]},
];
export const minimumDepth=2.5;
