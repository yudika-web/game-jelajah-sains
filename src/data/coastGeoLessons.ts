import type { Place } from './content';
import { pressureConfig, pressurePoints } from './pressureContent';
import { paToKpa, waterPressurePa } from '../game/pressureModel';
import { decide, observe, type SideLesson } from './sideLessonDefinition';

export const coastGeoLessonIds = ['S17', 'S18', 'S19', 'S20', 'S21'] as const;
export type CoastGeoLessonId = typeof coastGeoLessonIds[number];

export const geoLessonStations = [
  { id: 'sideRockRack', name: 'Rak sampel batuan', short: 'Sampel batuan', action: 'Amati tekstur', x: -5, z: 7, color: '#987b66' },
  { id: 'sideRailBench', name: 'Maket rel dan celah sambungan', short: 'Maket rel', action: 'Ukur celah', x: 6, z: 7, color: '#74868a' },
] as const satisfies readonly Place[];

export const pressureReadings = [pressurePoints.A2.depth, pressurePoints.A4.depth].map(depth => ({
  depth, kPa: paToKpa(waterPressurePa(depth)),
}));
export const lightControl = { depth: 2, surfaceLux: 10_000, salinity: 'air laut' } as const;
export const lightReadings = [
  { name: 'Air jernih', transmission: 0.4 },
  { name: 'Air berpartikel', transmission: 0.15 },
].map(row => ({ ...row, lux: Math.round(lightControl.surfaceLux * row.transmission) }));

export const rockGroups = [
  ['crystals', 'Kristal saling mengunci'],
  ['grains', 'Butir membundar dalam lapisan'],
  ['bands', 'Pita mineral terang–gelap'],
] as const;
export const rockSamples = [
  { id: 'A', group: 'grains', base: '#bb8a62', accent: '#f0c59d',
    visible: 'Butir membundar dengan ukuran berbeda menyusun lapisan mendatar.' },
  { id: 'B', group: 'bands', base: '#57585d', accent: '#d6d0c5',
    visible: 'Pita terang dan gelap berbentuk gelombang memanjang sejajar.' },
  { id: 'C', group: 'crystals', base: '#a8a19c', accent: '#e8dfd0',
    visible: 'Butiran kristal bersudut menyentuh dan mengunci satu sama lain.' },
] as const;

const rail = { lengthM: 10, coefficientPerC: 0.000012, startC: 20, startGapMm: 8 } as const;
export const railReadings = [rail.startC, 70].map(tempC => {
  const growthMm = Math.round(rail.lengthM * rail.coefficientPerC * (tempC - rail.startC) * 1000);
  return { tempC, growthMm, gapMm: rail.startGapMm - growthMm };
});

export const geoSideRoutes = [
  { id: 'A', heading: 'Barat · jalur layanan', condition: 'Parit perawatan terbuka di depan bangunan. Jalur ditutup.' },
  { id: 'B', heading: 'Tengah · koridor berpagar', condition: 'Permukaan kering, penanda utuh, dan akses ke titik kumpul terbuka.' },
  { id: 'C', heading: 'Timur · sisi lereng', condition: 'Genangan menutupi tepi lintasan di sisi lereng. Jalur ditutup.' },
] as const;

export const formatReading = (value: number) => value.toLocaleString('id-ID', { maximumFractionDigits: 2 });

export const coastGeoLessons: Record<CoastGeoLessonId, SideLesson> = {
  S17: {
    title: 'Tekanan pada Dua Kedalaman',
    objective: 'Kalibrasi alat, ukur pada dua kedalaman, lalu identifikasi tekanan yang ditampilkan.',
    start: 'rovControl',
    intro: 'Gunakan konsol sensor virtual dari darat. Konsol menempatkan sensor pada satu kolom air laut, di permukaan lalu pada dua kedalaman tetap.',
    reference: `Jenis air, posisi mendatar sensor, dan gravitasi dibuat tetap. Massa jenis air laut model ${formatReading(pressureConfig.densityKgM3)} kg/m³. Satuan layar kPa. Nol adalah acuan di permukaan.`,
    tasks: [
      decide('rovControl', 'Pilih instrumen', 'Alat mana yang mengukur tekanan pada tanda kedalaman?',
        [['photo', 'Fotometer'], ['pressure', 'Sensor tekanan air'], ['heat', 'Termometer']], 'pressure',
        'Sensor tekanan air virtual terpasang pada konsol darat.', 'Pilih alat sesuai besaran tekanan.'),
      observe('rovControl', 'Nol di permukaan', 'Letakkan sensor pada 0 m untuk memeriksa acuan alat.',
        'Periksa nol relatif dan catat', 'Pada 0 m, tampilan tekanan tambahan relatif menunjukkan 0 kPa.'),
      ...pressureReadings.map(({ depth, kPa }) => observe('rovControl', `Sensor pada ${depth} m`,
        `Turunkan sensor virtual ke tanda ${depth} m pada kolom air laut yang sama.`,
        `Atur ${depth} m dan catat`, `Pada ${depth} m, tekanan tambahan relatif terhadap permukaan adalah ${formatReading(kPa)} kPa.`)),
      decide('rovControl', 'Jenis tekanan dan satuan', 'Besaran apa yang dibaca pada sensor?',
        [['absolute', 'Tekanan absolut (kPa)'], ['additional', 'Tekanan tambahan relatif terhadap permukaan (kPa)'], ['depth', 'Kedalaman (m)']],
        'additional', 'Konsol menampilkan tekanan tambahan relatif terhadap permukaan dalam kPa.', 'Perhatikan acuan nol alat dan satuan tampilan.'),
      decide('rovControl', 'Pengaruh kedalaman', 'Bagaimana hasil 4 m dibandingkan dengan 2 m?',
        [['double', 'Dua kali pada 4 m, pada air yang sama'], ['same', 'Sama karena jenis air sama'], ['half', 'Setengah pada 4 m']],
        'double', 'Tekanan tambahan berbanding lurus dengan kedalaman pada massa jenis air yang sama.',
        'Bandingkan 20,5 kPa dan 41 kPa.'),
    ],
  },
  S18: {
    title: 'Cahaya Menembus Air',
    objective: 'Bandingkan pembacaan fotometer pada air jernih dan berpartikel pada kedalaman yang sama.',
    start: 'underwaterWindow',
    intro: 'Gunakan fotometer virtual lewat jendela pengamatan. Kedua kondisi air memakai lampu dan posisi sensor yang sama.',
    reference: `Sensor pada ${lightControl.depth} m. Cahaya datang di permukaan ${formatReading(lightControl.surfaceLux)} lux. Jenis air dan posisi lampu sama. Banyaknya partikel di air yang diubah.`,
    tasks: [
      decide('underwaterWindow', 'Pilih pengendali uji', 'Apa yang dijaga sama untuk membandingkan pengaruh partikel?',
        [['mass', 'Jumlah partikel di kedua kondisi'], ['depth-light', 'Kedalaman, lampu, dan posisi sensor'], ['first', 'Kedalaman hanya pada kondisi pertama']],
        'depth-light', `Kedua uji memakai fotometer pada ${lightControl.depth} m dan cahaya permukaan yang sama.`,
        'Samakan kedalaman dan pencahayaan untuk membandingkan jenis kondisi air.'),
      ...lightReadings.map(row => observe('underwaterWindow', row.name,
        `Atur ${row.name.toLowerCase()} lalu baca fotometer pada tanda ${lightControl.depth} m.`,
        'Jalankan pembacaan dan catat', `${row.name}: ${formatReading(row.lux)} lux pada ${lightControl.depth} m.`)),
      decide('underwaterWindow', 'Bandingkan dua pembacaan', 'Apa pengaruh partikel pada cahaya yang mencapai sensor?',
        [['raise', 'Partikel membuat pembacaan lebih tinggi'], ['reduce', 'Lebih sedikit cahaya sampai ke sensor pada air berpartikel'], ['depth', 'Perbedaan disebabkan dua kedalaman yang berbeda']],
        'reduce', 'Pembacaan lebih kecil pada air berpartikel. Partikel dapat menghamburkan atau menyerap sebagian cahaya.',
        'Bandingkan pembacaan dari kedalaman dan lampu yang sama.'),
    ],
  },
  S19: {
    title: 'Batuan di Rak Geopark',
    objective: 'Kelompokkan tiga sampel berdasarkan tekstur dan simpan ciri yang diamati.',
    start: 'sideRockRack',
    intro: 'Periksa tiga sampel berlabel A–C dari rak. Bandingkan butir, kristal, dan pita mineral pada pembesaran.',
    reference: 'Catat tekstur yang bisa diamati. Sampel latihan dikelompokkan berdasarkan ciri permukaan. Asal batuan dapat memerlukan pengujian lain.',
    tasks: rockSamples.flatMap(sample => [
      observe('sideRockRack', `Amati sampel ${sample.id}`, 'Lihat bentuk dan susunan butir pada model pembesaran.',
        `Catat ciri sampel ${sample.id}`, `Sampel ${sample.id}: ${sample.visible}`),
      decide('sideRockRack', `Kelompokkan sampel ${sample.id}`, `Kelompok tekstur mana yang cocok dengan sampel ${sample.id}?`,
        rockGroups, sample.group, `Sampel ${sample.id} → ${rockGroups.find(([id]) => id === sample.group)![1]}.`,
        'Bandingkan ciri yang baru dicatat dengan label kelompok.'),
    ]),
  },
  S20: {
    title: 'Celah Rel Saat Suhu Berubah',
    objective: 'Ukur celah sambungan pada dua suhu dan jelaskan kegunaan ruang pemuaian.',
    start: 'sideRailBench',
    intro: 'Amati ujung satu ruas baja model di antara penahan tetap dan sambungan. Ubah suhu dan ukur celah pada kedua kondisi.',
    reference: 'Ruas baja sepanjang 10 m pada suhu awal. Model memegang ujung kiri, sehingga pemuaian di ujung kanan memperkecil celah. Diagram membesarkan celah supaya bisa dibandingkan.',
    tasks: [
      ...railReadings.map(row => observe('sideRailBench', `Maket pada ${row.tempC} °C`,
        `Setel suhu ${row.tempC} °C dan baca jarak antarujung pada skala celah.`,
        `Atur ${row.tempC} °C dan catat`, `Pada ${row.tempC} °C, celah sambungan ${row.gapMm} mm. Pertambahan panjang terhadap kondisi awal ${row.growthMm} mm.`)),
      decide('sideRailBench', 'Fungsi celah sambungan', 'Mengapa model rel menyisakan celah?',
        [['room', 'Celah memberi ruang bagi pemuaian ketika rel memanas'], ['cool', 'Celah membuat baja menyusut saat suhu naik'], ['fixed', 'Celah menjaga panjang baja selalu sama']],
        'room', 'Pada model, rel memanjang 6 mm saat dipanaskan dan celah mengecil dari 8 mm menjadi 2 mm. Ruang membantu mengurangi tekanan antarujung.',
        'Hubungkan arah perubahan panjang dan celah pada dua suhu.'),
    ],
  },
  S21: {
    title: 'Rute Aman ke Titik Kumpul',
    objective: 'Baca kondisi tiga jalur, catat alasan pilihan, dan konfirmasi di titik kumpul.',
    start: 'geoMap',
    intro: 'Skenario latihan sesudah hujan. Pemandu memberi peta kondisi terkini dari pos. Pilih koridor yang terbuka dan ikuti penandanya.',
    reference: 'Perhatikan status akses pada peta sebelum bergerak. Ikuti koridor tengah bila rekomendasi sesuai. Konfirmasi tiba dilakukan di titik kumpul latihan.',
    tasks: [
      observe('geoMap', 'Baca tiga jalur', 'Tinjau peta kondisi setelah hujan, lalu catat ketiga status.',
        'Catat kondisi jalur', 'A ditutup karena parit perawatan. B terbuka dan kering. C ditutup karena genangan di tepi lereng.'),
      decide('geoMap', 'Pilih jalur yang aman', 'Jalur mana yang boleh dilalui ke titik kumpul?',
        geoSideRoutes.map(row => [row.id, `${row.id} · ${row.heading}`] as const), 'B',
        'Jalur B dipilih menuju titik kumpul.', 'Periksa status ketiga jalur pada peta kondisi.'),
      decide('geoMap', 'Catat alasan pilihan', 'Apa dasar memilih jalur B?',
        [['short', 'Terlihat paling pendek pada layar'], ['clear', 'B kering, terbuka, dan penandanya utuh'], ['wet', 'Genangan menutupi tepi lintasan']],
        'clear', 'Jalur B kering, bertanda, dan aksesnya terbuka. Kondisi itu mendukung pilihan B pada skenario ini.',
        'Gunakan kondisi rute dari peta, termasuk akses dan penanda.'),
      observe('geoSignB', 'Periksa penanda B', 'Datangi penanda tengah dan periksa bahwa koridor menuju titik kumpul terbuka.',
        'Catat penanda B', 'Koridor tengah B dicatat di lokasi sebelum melanjutkan.'),
      observe('geoMuster', 'Konfirmasi titik kumpul', 'Masuki area titik kumpul yang ditandai hijau.',
        'Catat tiba di titik kumpul', 'Tiba di titik kumpul dan melapor setelah melalui penanda jalur B.'),
    ],
  },
};
