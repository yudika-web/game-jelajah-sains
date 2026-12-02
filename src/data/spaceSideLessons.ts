import { astroConfig, phaseNames } from './spaceContent';
import { energyConfig, sourceWatts, wh } from './energyContent';
import { astronomicalState, moonTargets, phaseFromGeometry, spaceObservation } from '../game/astronomyModel';
import { energyBalance, energyFromPower } from '../game/energyModel';
import { decide, type SideInstrument, type SideLesson } from './sideLessonDefinition';
import type { Place } from './content';

export const spaceSideIds = ['S22', 'S23', 'S24'] as const;
export type SpaceSideId = typeof spaceSideIds[number];
export const spacePowerPlace = {
  id: 'spacePower', name: 'Konsol daya stasiun', short: 'Konsol daya', action: 'Atur pasokan',
  x: 6.5, z: 5.5, color: '#73aaa6',
} as const satisfies Place;

export const rotationSites = { A: 0, B: astroConfig.quarter } as const;
export const rotationAngles = [0, 90, 180, 270] as const;
export type RotationSite = keyof typeof rotationSites;
export function rotationSettings(choice: string): { site: RotationSite; spin: number; light: number } | null {
  const [site, light, spin, extra] = choice.split('/');
  if (extra !== undefined || (site !== 'A' && site !== 'B') || (light !== '0' && light !== '180')
    || !['0', '90', '180', '270'].includes(spin)) return null;
  return { site, spin: Number(spin), light: Number(light) };
}

export function rotationReading(setting: NonNullable<ReturnType<typeof rotationSettings>>) {
  return astronomicalState(setting.spin * 1000 + rotationSites[setting.site], setting.light * 1000).day;
}
export const lightLabel = (light: number) => light === 0 ? 'Kiri' : 'Kanan';
const rotationName = { day: 'Siang', night: 'Malam', boundary: 'Batas terang–gelap' } as const;
export const rotationLabel = (day: keyof typeof rotationName) => rotationName[day];
export const moonReadings = moonTargets.map(angle => spaceObservation('phases', angle, angle));
export const stationIntervals = ['bright', 'night', 'bright'] as const;
export const stationLight = { bright: 'Terang', night: 'Dalam bayangan' } as const;
export const stationNeedMWh = energyFromPower(energyConfig.loadW, energyConfig.intervalMinutes);

export function stationInterval(index: number, choice: string, initialMWh: number) {
  const condition = stationIntervals[index];
  if (!condition || !/^[01]\/[01]$/.test(choice)) return null;
  const [panel, battery] = choice.split('/').map(value => value === '1');
  const input = energyFromPower(panel ? sourceWatts[condition] : 0, energyConfig.intervalMinutes);
  return { condition, panel, battery, ...energyBalance(input, initialMWh, stationNeedMWh, battery) };
}

export function stationCharge(prior: readonly (string | null)[]) {
  return prior.reduce<number>((charge, choice, index) =>
    typeof choice === 'string' ? stationInterval(index, choice, charge)?.finalMWh ?? charge : charge, energyConfig.initialMWh);
}
const instrument = (
  kind: SideInstrument['instrument'], place: Place['id'], title: string, prompt: string, action: string,
  hint: string, record: SideInstrument['record'],
): SideInstrument => ({ kind: 'instrument', instrument: kind, place, title, prompt, action, hint, record });

const rotationTasks = (['day', 'night'] as const).map(day => instrument('rotation', 'spaceRotation',
  `Posisi ${rotationLabel(day).toLowerCase()}`,
  day === 'day' ? 'Pilih penanda dan arah cahaya, lalu putar sampai penanda mengalami siang.' :
    'Pertahankan penanda dan arah cahaya dari catatan siang. Putar sampai lokasi itu mengalami malam.',
  `Catat posisi ${rotationLabel(day).toLowerCase()}`,
  day === 'day' ? 'Cari posisi saat penanda menghadap lampu.' : 'Pakai penanda dan arah cahaya dari catatan siang, lalu putar penanda menjauh dari lampu.',
  (choice, prior) => {
    const setting = rotationSettings(choice);
    if (!setting || rotationReading(setting) !== day) return null;
    if (day === 'night') {
      const initial = rotationSettings(prior[0] ?? '');
      if (!initial || initial.site !== setting.site || initial.light !== setting.light) return null;
    }
    return `Pos ${setting.site}, lampu di ${lightLabel(setting.light).toLowerCase()}, rotasi ${setting.spin}°. Penanda mengalami ${rotationLabel(day).toLowerCase()}.`;
  }));

export const spaceSideLessons: Record<SpaceSideId, SideLesson> = {
  S22: {
    title: 'Siang dan Malam pada Penanda',
    objective: 'Atur lampu dan rotasi untuk mencatat siang dan malam pada lokasi yang sama.',
    start: 'spaceRotation',
    intro: 'Pilih penanda ekuator A atau B dan arah lampu. Putar Bumi pada porosnya untuk membawa lokasi itu melewati sisi terang dan gelap.',
    reference: 'Siang terjadi ketika penanda menghadap cahaya Matahari. Pos A dan Pos B berselisih 90° pada ekuator model. Dalam satu perbandingan, arah cahaya dan pos tetap sama.',
    tasks: [
      ...rotationTasks,
      decide('spaceRotation', 'Penyebab pergantian', 'Mengapa pos yang sama mengalami siang lalu malam?',
        [['lamp', 'Lampu mengitari Bumi setiap hari'], ['rotate', 'Rotasi Bumi mengubah arah hadap penanda terhadap cahaya'], ['distance', 'Jarak Bumi ke lampu berubah saat rotasi']],
        'rotate', 'Rotasi mengubah arah hadap lokasi terhadap cahaya. Satu siklus siang–malam Bumi berlangsung sekitar 24 jam.',
        'Bandingkan pengaturan tetap dan sudut yang berubah pada dua catatan.'),
    ],
  },
  S23: {
    title: 'Fase Bulan dari Bumi',
    objective: 'Cocokkan empat posisi Bulan dengan bagian terang yang terlihat dari Bumi.',
    start: 'spaceMoon',
    intro: 'Gunakan stasiun fase Bulan. Tempatkan Bulan di empat titik orbit dan ubah sudut pandang untuk mengenali fasenya.',
    reference: 'Cahaya datang dari Matahari. Fase bergantung pada bagian sisi terang Bulan yang terlihat dari Bumi. Dua perbani sama-sama tampak sekitar separuh terang. Pada model, perbani awal terjadi di titik setelah Bulan baru dan perbani akhir di titik setelah purnama.',
    tasks: moonTargets.map((angle, slot) => instrument('phase', 'spaceMoon', `Titik orbit ${slot + 1}`,
      `Atur posisi ${slot + 1}, lihat dari Bumi, lalu pilih nama fase.`, 'Catat posisi dan fase',
      'Pastikan titik orbit sesuai, gunakan pandangan dari Bumi, dan cocokkan bagian terang serta urutan posisi.',
      choice => {
        const phase = phaseFromGeometry(angle);
        if (!phase || choice !== `${slot}/earth/${phase}`) return null;
        return `Titik ${slot + 1} · ${phaseNames[phase]} · sekitar ${Math.round(moonReadings[slot].illuminatedPermille / 10)}% terang dilihat dari Bumi.`;
      })),
  },
  S24: {
    title: 'Daya untuk Stasiun Antariksa',
    objective: 'Atur aliran panel dan baterai saat stasiun masuk dan keluar dari bayangan.',
    start: 'spacePower',
    intro: 'Laboratorium stasiun memerlukan energi. Hubungkan panel dan penyimpan agar kebutuhan tiga interval dapat dipenuhi.',
    reference: 'Satu interval = 60 menit virtual. Laboratorium memerlukan 4 Wh per interval. Panel model menghasilkan hingga 6 Wh saat terang dan 0 Wh dalam bayangan. Baterai mulai pada 2 Wh dengan kapasitas 8 Wh. Surplus saat terang dapat mengisi baterai.',
    tasks: stationIntervals.map((condition, index) => instrument('power', 'spacePower',
      `Interval ${index + 1} · ${stationLight[condition]}`,
      condition === 'bright' ? 'Layani laboratorium lewat panel dan simpan surplus untuk interval berikutnya.' :
        'Layani laboratorium dengan cadangan saat stasiun berada dalam bayangan.',
      'Jalankan satu interval dan catat',
      'Periksa kebutuhan yang belum terpenuhi dan arah aliran pada panel serta baterai.',
      (choice, prior) => {
        const reading = stationInterval(index, choice, stationCharge(prior));
        if (!reading || reading.unmetMWh || (condition === 'bright' && reading.finalMWh <= reading.initialMWh)) return null;
        return `${stationLight[condition]} selama ${energyConfig.intervalMinutes} menit. Panel ${wh(reading.sourceMWh)}, kebutuhan ${wh(stationNeedMWh)}, baterai ${wh(reading.initialMWh)} → ${wh(reading.finalMWh)}.`;
      })),
  },
};
