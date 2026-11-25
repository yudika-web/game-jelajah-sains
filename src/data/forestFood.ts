import type { Place } from './content';

export const forestFoodTitle = 'Jaring Kehidupan';
export const forestRoles = {
  producer: 'Produsen', consumer: 'Konsumen', decomposer: 'Pengurai',
} as const;

export const forestFoodNodes = {
  leaves: { name: 'Tumbuhan berdaun', role: 'producer', site: 'foodWatch', evidence: 'Daun hijau menerima cahaya. Belalang dan ulat pada model terlihat memakan daun.' },
  hopper: { name: 'Belalang', role: 'consumer', site: 'foodWatch', evidence: 'Belalang mengunyah tepi daun dan menjadi mangsa katak pada catatan petak.' },
  larva: { name: 'Ulat', role: 'consumer', site: 'foodWatch', evidence: 'Ulat mengunyah helaian daun dan juga menjadi mangsa katak pada model petak.' },
  frog: { name: 'Katak', role: 'consumer', site: 'foodPlot', evidence: 'Pengamatan dari tepi petak menunjukkan katak menangkap belalang dan ulat.' },
  fungus: { name: 'Jamur pengurai', role: 'decomposer', site: 'foodPlot', evidence: 'Benang jamur terlihat pada serasah daun. Daun mati di sekitar jamur menjadi lebih rapuh.' },
  litter: { name: 'Serasah daun' },
} as const;

export const forestObservationIds = ['leaves', 'hopper', 'larva', 'frog', 'fungus'] as const;
export type ForestObservationId = typeof forestObservationIds[number];
export type ForestFoodNode = keyof typeof forestFoodNodes;
export type ForestRole = keyof typeof forestRoles;
export type ForestSite = 'foodWatch' | 'foodPlot';
export type ForestLink = { from: ForestFoodNode; to: ForestFoodNode };

export const requiredForestLinks: readonly ForestLink[] = [
  { from: 'leaves', to: 'hopper' }, { from: 'leaves', to: 'larva' },
  { from: 'hopper', to: 'frog' }, { from: 'larva', to: 'frog' },
  { from: 'litter', to: 'fungus' },
];

export const forestFoodPlaces = [
  { id: 'foodLog', name: 'Log Pos Penjaga', short: 'Log Pos Penjaga', action: 'Baca', x: -85, z: 8, color: '#886843' },
  { id: 'foodWatch', name: 'Pengamatan Jalur Papan', short: 'Alat pengamatan Jalur Papan', action: 'Amati', x: -82, z: -67, color: '#557f67' },
  { id: 'foodPlot', name: 'Pengamatan Lahan Restorasi', short: 'Petak Restorasi M06', action: 'Periksa petak', x: 2, z: -81, color: '#647d43' },
] as const satisfies readonly Place[];

export type ForestFoodPlace = typeof forestFoodPlaces[number]['id'];
export const isForestFoodPlace = (id: string): id is ForestFoodPlace => forestFoodPlaces.some(place => place.id === id);
