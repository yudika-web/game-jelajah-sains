import type { Place } from './content';

export const liftTitle = 'Angkat Tandon';
export const liftTools = ['ramp', 'pulley'] as const;
export type LiftTool = typeof liftTools[number];
export const liftLoad = { weightN: 120, riseM: 1 } as const;

export const liftDesigns = {
  ramp: { name: 'Bidang miring', distanceM: 4,
    note: 'Tarikan sejajar bidang sepanjang 4 m. Tandon naik 1 m.' },
  pulley: { name: 'Katrol bergerak', distanceM: 2,
    note: 'Dua ruas tali menopang tandon. Tarik ujung tali ke bawah sejauh 2 m untuk menaikkan tandon 1 m.' },
} as const;

export const liftPlaces = [
  { id:'liftBook', name:'Buku Usaha dan Pesawat Sederhana', short:'Buku usaha', action:'Baca', x:8, z:7, color:'#678c84' },
  { id:'liftBench', name:'Meja Uji Angkat Tandon', short:'Angkat Tandon', action:'Uji alat', x:12, z:11.5, color:'#598680' },
] as const satisfies readonly Place[];

export const liftBench = { x:12, z:10.35, width:3.8, depth:1.12 };
export const isLiftTool = (raw:unknown): raw is LiftTool => raw==='ramp'||raw==='pulley';
