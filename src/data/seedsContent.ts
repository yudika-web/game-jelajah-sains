import type { Place } from './content';

export const seedsTitle = 'Benih dan Fermentasi';
export const seedsPlaces = [
  { id: 'seedsBook', name: 'Buku Pewarisan dan Fermentasi', short: 'Buku benih dan ragi', action: 'Baca', x: -2.4, z: 7.8, color: '#76679a' },
  { id: 'inheritanceBench', name: 'Meja Persilangan Benih', short: 'Persilangan benih', action: 'Uji persilangan', x: 2.2, z: 10.5, color: '#8f6ea5' },
  { id: 'fermentationBench', name: 'Meja Fermentasi Adonan', short: 'Fermentasi adonan', action: 'Uji fermentasi', x: 4.5, z: 14, color: '#a88156' },
] as const satisfies readonly Place[];

export const seedsObstacles = seedsPlaces.map(({ x, z }) => ({ x, z: z - .75, width: 1.5, depth: .7 }));
export const genotypes = ['PP', 'Pp', 'pp'] as const;
export type Genotype = typeof genotypes[number];
export const seedsEpisodes = ['seed', 'ferment'] as const;
export type SeedsEpisode = typeof seedsEpisodes[number];
export const seedsSteps = 3;
export const seedsPerRound = 8;
export const seedsSampleSeed = 19;
export const fermentationInterval = 15;

export const comparatorIds = ['noYeast', 'differentWarmth', 'differentPortion'] as const;
export type Comparator = typeof comparatorIds[number];
export const comparatorLabels: Record<Comparator, string> = {
  noYeast: 'Tanpa ragi, porsi dan suhu sama',
  differentWarmth: 'Tanpa ragi, suhu berbeda',
  differentPortion: 'Tanpa ragi, porsi awal berbeda',
};
