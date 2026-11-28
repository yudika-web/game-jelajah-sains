import type { Place } from './content';

export const bodyControlTitle = 'Pusat Kendali Tubuh';
export const bodyControlIds = ['M15-E1', 'M15-E2', 'M15-E3'] as const;
export type BodyControlId = typeof bodyControlIds[number];

export const bodyControlPlace = {
  id: 'bodyControlBench', name: 'Meja Simulasi Pusat Kendali Tubuh', short: 'Pusat Kendali Tubuh', action: 'Gunakan',
  x: 6.5, z: 8.6, color: '#4b7f83',
} as const satisfies Place;
export const bodyControlBench = { x: bodyControlPlace.x, z: bodyControlPlace.z - .86, width: 1.6, depth: .64 };

export const nervePath = ['retina', 'sensory', 'brain', 'motor', 'muscle'] as const;
export type NervePart = typeof nervePath[number];
export const nerveParts = {
  retina: { label: 'Retina', role: 'Fotoreseptor menangkap cahaya dari lampu.' },
  sensory: { label: 'Jalur sensorik', role: 'Sinyal dari retina berjalan menuju otak, melalui saraf optik dan jalur visual.' },
  brain: { label: 'Otak', role: 'Otak mengolah informasi visual dan memilih tindakan.' },
  motor: { label: 'Jalur motorik', role: 'Perintah bergerak disalurkan melalui sumsum tulang belakang dan saraf motorik ke otot jari.' },
  muscle: { label: 'Otot jari', role: 'Otot berkontraksi dan jari model menekan tombol.' },
} as const;
export const nerveChoices: readonly NervePart[] = ['brain', 'muscle', 'motor', 'retina', 'sensory'];

export const anatomyIds = ['testis', 'epididymis', 'vas', 'ovary', 'tube', 'uterus'] as const;
export type AnatomyId = typeof anatomyIds[number];
export const anatomy = {
  testis: { label: 'Testis', marker: 'A', diagram: 'male', role: 'Menghasilkan sel sperma', hint: 'Periksa struktur A pada ujung jalur, di bawah epididimis.' },
  epididymis: { label: 'Epididimis', marker: 'B', diagram: 'male', role: 'Tempat sperma mengalami pematangan', hint: 'Periksa saluran berkelok di sisi testis.' },
  vas: { label: 'Vas deferens', marker: 'C', diagram: 'male', role: 'Mengangkut sperma dari epididimis', hint: 'Ikuti saluran yang berlanjut dari epididimis.' },
  ovary: { label: 'Ovarium', marker: 'D', diagram: 'female', role: 'Tempat oosit berkembang dan dilepaskan saat ovulasi', hint: 'Periksa struktur di dekat ujung tuba.' },
  tube: { label: 'Tuba falopi', marker: 'E', diagram: 'female', role: 'Menyalurkan oosit ke arah rahim dan menjadi lokasi umum pembuahan', hint: 'Cari saluran antara daerah ovarium dan rahim.' },
  uterus: { label: 'Rahim (uterus)', marker: 'F', diagram: 'female', role: 'Tempat implantasi dan perkembangan embrio', hint: 'Cari organ berongga di tengah diagram.' },
} as const;
export type AnatomyDiagram = typeof anatomy[AnatomyId]['diagram'];

export const thermalIds = ['neutral', 'warm', 'cold'] as const;
export type ThermalId = typeof thermalIds[number];
export const thermalConditions = {
  neutral: { label: 'Netral', ambientC: 22, disturbance: 0, response: 'Kondisi awal dipertahankan' },
  warm: { label: 'Hangat', ambientC: 34, disturbance: 6, response: 'Berkeringat dan pembuluh darah kulit melebar' },
  cold: { label: 'Dingin', ambientC: 10, disturbance: -6, response: 'Menggigil dan pembuluh darah kulit menyempit' },
} as const;

type Choice = readonly [value: string, label: string];
interface Lesson { title: string; instruction: string; notes: string; choices: readonly Choice[]; answer: string; hint: string }
export const bodyLessons: Record<BodyControlId, Lesson> = {
  'M15-E1': {
    title: 'Saraf dan indra',
    instruction: 'Nyalakan lampu virtual. Susun jalur yang membuat jari model menekan tombol.',
    notes: 'Reseptor indra mendeteksi rangsang. Jalur sensorik membawa informasi ke sistem saraf pusat. Jalur motorik membawa perintah ke efektor. Pada model ini pemain menelusuri respons sadar.',
    choices: [['inward', 'Jalur sensorik menuju otak. Jalur motorik membawa perintah ke otot.'], ['reversed', 'Jalur motorik menuju otak. Jalur sensorik membawa perintah ke otot.']],
    answer: 'inward', hint: 'Baca kembali arah sinyal sebelum dan sesudah otak pada jalur yang kamu susun.',
  },
  'M15-E2': {
    title: 'Reproduksi manusia',
    instruction: 'Amati dua diagram. Pilih struktur berlabel dan cocokkan fungsinya.',
    notes: 'Gunakan istilah ilmiah saat membahas sistem reproduksi. Diagram menunjukkan hubungan antarstruktur pada model anatomi sederhana. Semua contoh berasal dari model kelas.',
    choices: [['uterus', 'Tuba falopi biasanya menjadi lokasi pembuahan. Rahim mendukung implantasi dan perkembangan embrio.'], ['tube', 'Rahim biasanya menjadi lokasi pembuahan. Tuba falopi menjadi tempat implantasi dan perkembangan embrio.']],
    answer: 'uterus', hint: 'Bandingkan fungsi E (tuba falopi) dan F (rahim) pada diagram.',
  },
  'M15-E3': {
    title: 'Homeostasis',
    instruction: 'Ubah suhu udara model dan majukan waktu. Bandingkan suhu inti dengan kondisi awal.',
    notes: 'Penguapan keringat dan pelebaran pembuluh darah kulit membantu melepas panas. Menggigil menghasilkan panas, sedangkan penyempitan pembuluh darah kulit membantu mengurangi kehilangan panas. Waktu dan suhu pada alat adalah data fiktif.',
    choices: [['amplifies', 'Respons memperbesar selisih suhu inti dari kondisi awal.'], ['opposes', 'Respons memperkecil selisih suhu inti dari kondisi awal.']],
    answer: 'opposes', hint: 'Bandingkan suhu inti menit ke-5 dan ke-10. Periksa apakah angka mendekati atau menjauhi suhu awal.',
  },
};
