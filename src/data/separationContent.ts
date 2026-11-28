import type { Place } from './content';

export const separationTitle = 'Air untuk Laboratorium';
export const separationPlaces = [
  { id: 'separationBook', name: 'Buku Materi dan Campuran', short: 'Buku campuran', action: 'Baca', x: -8, z: 12, color: '#5f8997' },
  { id: 'particleBench', name: 'Meja Model Partikel', short: 'Model partikel', action: 'Kelompokkan', x: -4, z: 12, color: '#847d9e' },
  { id: 'separationBench', name: 'Stasiun Pemisahan Campuran', short: 'Uji pemisahan', action: 'Uji alat', x: 4.5, z: 12, color: '#5b897d' },
] as const satisfies readonly Place[];

export const particleKinds = { element: 'Unsur', compound: 'Senyawa', mixture: 'Campuran' } as const;
export type ParticleKind = keyof typeof particleKinds;
export const particleIds = ['helium', 'oxygen', 'water', 'waterOxygen'] as const;
export type ParticleId = typeof particleIds[number];
type Molecule = 'He' | 'O₂' | 'H₂O';
export const particleSamples: Record<ParticleId, { name: string; molecules: readonly Molecule[]; kind: ParticleKind; clue: string }> = {
  helium: { name: 'Helium', molecules: ['He', 'He', 'He'], kind: 'element', clue: 'Periksa berapa jenis atom yang ada.' },
  oxygen: { name: 'Oksigen', molecules: ['O₂', 'O₂', 'O₂'], kind: 'element', clue: 'Periksa lambang kedua atom pada setiap molekul.' },
  water: { name: 'Air murni', molecules: ['H₂O', 'H₂O', 'H₂O'], kind: 'compound', clue: 'Bandingkan jenis atom dalam satu molekul dan jenis molekul di seluruh wadah.' },
  waterOxygen: { name: 'Air dan oksigen', molecules: ['H₂O', 'O₂', 'H₂O'], kind: 'mixture', clue: 'Cari dua jenis molekul yang tetap terpisah.' },
};

export const separationSampleIds = ['sandAndSalt', 'saltwater'] as const;
export type SeparationSample = typeof separationSampleIds[number];
export const separationSamples = {
  sandAndSalt: { name: 'Air berpasir dan bergaram', waterG: 100, sandG: 8, saltG: 4,
    goal: 'Pisahkan pasir dari cairan dan kumpulkan cairannya.' },
  saltwater: { name: 'Larutan garam', waterG: 100, sandG: 0, saltG: 4,
    goal: 'Peroleh garam padat dari larutan.' },
} as const;

export const separationMethodIds = ['settle', 'filter', 'evaporate'] as const;
export type SeparationMethod = typeof separationMethodIds[number];
export const separationMethods = { settle: 'Pengendapan', filter: 'Filtrasi', evaporate: 'Penguapan' } as const;
