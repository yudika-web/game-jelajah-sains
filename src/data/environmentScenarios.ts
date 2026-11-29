import type { Place } from './content';
import { energyConfig } from './energyContent';

const places = {
  gardenWater: { id: 'gardenWaterModel', name: 'Model Cadangan Air Kebun', short: 'Cadangan air kebun', action: 'Simulasikan', x: -5, z: 11.9, color: '#377b82' },
  runoff: { id: 'runoffModel', name: 'Model Limpasan Saluran', short: 'Limpasan saluran', action: 'Simulasikan', x: -9.5, z: 6.7, color: '#437ba1' },
  energySupply: { id: 'energySupplyModel', name: 'Model Pasokan Energi Pos', short: 'Pasokan energi pos', action: 'Simulasikan', x: -5.6, z: 13.7, color: '#a57c31' },
} as const satisfies Record<string, Place>;

export const environmentIds = ['gardenWater', 'runoff', 'energySupply'] as const;
export type EnvironmentId = typeof environmentIds[number];
export type EnvironmentAction = 'baseline' | 'intervene';
export type EnvironmentOrigin = 'mission' | 'class';
export const environmentLimit = 8;

export const environmentScenarios = {
  gardenWater: {
    place: places.gardenWater, region: 'garden', mission: 'M14', title: 'Kebun kekurangan air', indicator: 'Cadangan air media', unit: 'mL',
    interval: 60, initial: 250, capacity: 1000, intervention: 'Pulihkan pasokan air',
    problem: 'Cadangan air menyusut karena pemakaian dan penguapan. Bandingkan perubahan jika pasokan dipulihkan.',
    description: 'Satu interval memakai kebutuhan air 150 mL. Pasokan pulih menambahkan 300 mL pada interval tersebut.',
  },
  runoff: {
    place: places.runoff, region: 'river', mission: 'S15', title: 'Genangan di saluran', indicator: 'Tinggi air pada petak', unit: 'mm',
    interval: 1, initial: 20000, capacity: 60000, intervention: 'Buka saluran keluar model',
    problem: 'Limpasan masuk lebih cepat daripada air yang keluar. Bandingkan tinggi genangan setelah saluran dibuka.',
    description: 'Petak datar seluas 1 m² menerima 8 L per menit. Saluran terbatas melewatkan hingga 4 L per menit dan saluran terbuka hingga 12 L per menit.',
  },
  energySupply: {
    place: places.energySupply, region: 'workshop', mission: 'M17-E3', title: 'Pasokan energi pos berkurang', indicator: 'Energi tersimpan', unit: 'Wh',
    interval: energyConfig.intervalMinutes, initial: energyConfig.initialMWh, capacity: energyConfig.capacityMWh, intervention: 'Tunda beban tambahan',
    problem: 'Panel hanya menghasilkan 2 W saat mendung. Bandingkan cadangan jika beban tambahan dijadwal ulang.',
    description: 'Beban dasar 2 W dan beban tambahan 2 W. Penundaan meninggalkan beban dasar selama interval ini.',
  },
} as const;

export function environmentObstacle(id: EnvironmentId) {
  const { x, z } = environmentScenarios[id].place;
  return { x, z: z - .7, width: 1.5, depth: .7 };
}

export function displayEnvironmentValue(id: EnvironmentId, stored: number) {
  return id === 'gardenWater' ? stored : stored / 1000;
}
