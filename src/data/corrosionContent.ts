import type { Place } from './content';

export const corrosionTitle = 'Misteri Bengkel Berkarat';
export const corrosionPlaces = [
  { id: 'corrosionBook', name: 'Buku Reaksi dan Korosi', short: 'Buku reaksi', action: 'Baca', x: -7.2, z: 8.7, color: '#8a7654' },
  { id: 'reactionBench', name: 'Meja Indikator Reaksi', short: 'Indikator reaksi', action: 'Amati', x: 3.5, z: 7.5, color: '#547f85' },
  { id: 'corrosionBench', name: 'Stasiun Uji Kupon Besi', short: 'Kupon besi', action: 'Uji korosi', x: .7, z: 12.6, color: '#a37055' },
] as const satisfies readonly Place[];

export const corrosionFactors = ['water', 'salt', 'coating'] as const;
export type CorrosionFactor = typeof corrosionFactors[number];
export type CouponSetup = Record<CorrosionFactor, boolean>;

export const referenceCoupon: Readonly<CouponSetup> = { water: true, salt: false, coating: false };
export const factorLabels = {
  water: { name: 'Kontak air', on: 'Basah', off: 'Kering' },
  salt: { name: 'Garam', on: 'Dengan garam', off: 'Tanpa garam' },
  coating: { name: 'Pelapis', on: 'Cat utuh', off: 'Besi terbuka' },
} as const;
export const corrosionDays = 3;
