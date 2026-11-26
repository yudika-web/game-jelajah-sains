import type { Place } from './content';

export const lighthouseTitle = 'Mercusuar dan Pesan Hilang';
export const lighthousePlaces: Place[] = [
  { id: 'lighthouseBook', name: 'Buku Getaran, Bunyi, dan Cahaya', short: 'Buku gelombang', action: 'Baca', x: -5, z: 6, color: '#498293' },
  { id: 'lighthouseStation', name: 'Stasiun Uji Mercusuar', short: 'Stasiun mercusuar', action: 'Uji alat', x: -.6, z: 11.6, color: '#b3664a' },
];

export const beaconOffsetZ = 1.4;

export const soundIds = ['A', 'B'] as const;
export type SoundId = typeof soundIds[number];
export const soundWindowMs = 10;
export const soundCycles = { A: 2, B: 4 } as const;

export const pendulumCycles = 4;
export const pendulumHalfStepMs = 750;
export const mirrorStep = 5;
export const initialMirrorAngle = -55;
export const mirrorLimits = { min: -70, max: -25 };
export const optics = {
  width: 8,
  height: 4.5,
  source: { x: 1, y: 3 },
  mirror: { x: 4, y: 3 },
  receiver: { x: 5.25, y: .85, widthM: .38 },
};
