import type { Place } from './content';
import { environmentScenarios } from './environmentScenarios';

export const restorationTitle = 'Pulihkan Wilayah Jelajah';
export const restorationIds = ['waste', 'water', 'energy'] as const;
export type RestorationId = typeof restorationIds[number];
export const restorationIntervals = 2;
export const restorationIntervalMinutes = environmentScenarios.gardenWater.interval;
export const projectEssentialLoadW = 1;

export const wasteAuditPlace = {
  id: 'wasteAudit', name: 'Baki Audit Sampah', short: 'Audit sampah', action: 'Audit', x: -6.7, z: 6.5, color: '#88624f',
} as const satisfies Place;

export const restorationIndicators = {
  waste: {
    title: 'Sampah tercampur', unit: 'g', region: 'W04 Sungai dan Danau', place: wasteAuditPlace.id,
    initial: 800, reference: 300, scale: 1,
    source: 'Baki aliran limbah model', comparison: 'Baki pembanding dengan pemilahan rutin untuk volume sampel yang sama',
    action: 'Pilah sampah dari aliran model',
    effect: 'Alihkan hingga 400 g sampah per interval ke penampung terpilah. Aliran menerima 100 g sampah baru per interval.',
  },
  water: {
    title: 'Cadangan air media', unit: 'mL', region: 'W02 Kebun Kehidupan', place: environmentScenarios.gardenWater.place.id,
    initial: environmentScenarios.gardenWater.initial, reference: 400, scale: 1,
    source: 'Model cadangan air petak kekurangan air', comparison: 'Petak acuan dengan pasokan air, pada wadah media berukuran sama',
    action: 'Pulihkan pasokan air',
    effect: 'Pasok 300 mL per interval. Model memakai hingga 150 mL untuk penggunaan dan penguapan.',
  },
  energy: {
    title: 'Energi tersimpan', unit: 'Wh', region: 'W06 Bengkel dan Energi', place: environmentScenarios.energySupply.place.id,
    initial: environmentScenarios.energySupply.initial, reference: 4000, scale: 1000,
    source: 'Model pos dengan pasokan mendung', comparison: 'Penyimpan berkapasitas sama di pos acuan, dibaca setelah pengisian sebelumnya',
    action: 'Jadwalkan ulang beban tambahan',
    effect: 'Tunda beban tambahan 3 W selama proyek. Layanan dasar tetap memakai 1 W dengan pasokan 2 W.',
  },
} as const;

export const restorationLimits = {
  short: 'Dua interval virtual menggambarkan perubahan jangka pendek.',
  fixed: 'Pasokan dan kebutuhan dasar mengikuti asumsi tetap pada model.',
} as const;
export type RestorationLimit = keyof typeof restorationLimits;
