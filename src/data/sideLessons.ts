import type { Obstacle } from '../engine/navigation';
import type { Place, PlaceId } from './content';
import { healthEpisodes } from './healthContent';
import { containerModels, marketConfig } from './marketContent';

export const sideLessonIds = ['S01', 'S02', 'S03', 'S04', 'S05', 'S06'] as const;
export type SideLessonId = typeof sideLessonIds[number];

export const isSideLesson = (id: unknown): id is SideLessonId =>
  sideLessonIds.some(lesson => lesson === id);

export const sideGardenPlaces = [
  { id: 'sideSunnyPlot', name: 'Titik tanam terbuka', short: 'Titik terbuka', action: 'Ukur cahaya dan air', x: -4, z: -8, color: '#ae854f' },
  { id: 'sideShadePlot', name: 'Titik tanam bernaung', short: 'Titik bernaung', action: 'Ukur cahaya dan air', x: 4, z: -9, color: '#55826b' },
  { id: 'sideAnimalPens', name: 'Kandang edukasi ayam dan kelinci', short: 'Kandang edukasi', action: 'Periksa kandang', x: -8, z: 14.4, color: '#a87b4f' },
  { id: 'sideCompost', name: 'Stasiun kompos', short: 'Kompos', action: 'Pilah dan amati', x: 7.7, z: 14.2, color: '#628158' },
] as const satisfies readonly Place[];

export const sideGardenObstacles: Obstacle[] = sideGardenPlaces.map(place => ({
  x: place.x, z: place.z - 1.3, width: place.id === 'sideAnimalPens' ? 3.9 : 1.6, depth: 1.2,
}));

type Choices = readonly (readonly [id: string, label: string])[];
type CareTarget = 'chicken' | 'rabbit';
type CareCategory = 'food' | 'water' | 'space' | 'habitat';
interface Task {
  place: PlaceId;
  title: string;
  prompt: string;
  evidence: string;
}

export interface Decision extends Task {
  kind: 'choice';
  choices: Choices;
  answer: string;
  hint: string;
  care?: { target: CareTarget; category: CareCategory };
}

interface Observation extends Task {
  kind: 'observe';
  action: string;
}

export type SideTask = Decision | Observation;
interface SideLesson {
  title: string;
  objective: string;
  start: PlaceId;
  intro: string;
  reference: string;
  tasks: readonly SideTask[];
}

const decide = (place: PlaceId, title: string, prompt: string, choices: Choices, answer: string,
  evidence: string, hint: string): Decision => ({ kind: 'choice', place, title, prompt, choices, answer, evidence, hint });
const observe = (place: PlaceId, title: string, prompt: string, action: string, evidence: string): Observation =>
  ({ kind: 'observe', place, title, prompt, action, evidence });

const tools = [['scale', 'Neraca'], ['ruler', 'Penggaris'], ['cylinder', 'Gelas ukur']] as const;
const units = [['g', 'g · gram'], ['mL', 'mL · mililiter'], ['cm', 'cm · sentimeter']] as const;
export const measurements = [
  { item: 'papan kayu kecil', quantity: 'panjang', tool: 'ruler', reading: 18, unit: 'cm' },
  { item: 'kantong pasir tertutup', quantity: 'massa', tool: 'scale', reading: 240, unit: 'g' },
  { item: 'air di gelas', quantity: 'volume', tool: 'cylinder', reading: 120, unit: 'mL' },
] as const;

export const iceModules = ['B', 'C'] as const;
const digestion = healthEpisodes['M09-E1'];
export const digestionRoute = digestion.tasks.slice(2);
const organChoices = digestionRoute[0].choices;
const siteReadings = { sunny: { light: 7, water: 460 }, shade: { light: 3, water: 540 } } as const;
const siteEvidence = (site: keyof typeof siteReadings) => {
  const { light, water } = siteReadings[site];
  return `${light} jam cahaya langsung per hari virtual · cadangan air media ${water} mL.`;
};

export const careAnimals = { chicken: 'Ayam', rabbit: 'Kelinci' } as const;
export const careCategories = { food: 'Pakan', water: 'Air', space: 'Ruang', habitat: 'Habitat' } as const;
function care(target: CareTarget, category: CareCategory, choices: Choices, answer: string, evidence: string, hint: string): Decision {
  return {
    ...decide('sideAnimalPens', `${careAnimals[target]} · ${careCategories[category]}`, `Atur ${careCategories[category].toLowerCase()} untuk ${careAnimals[target].toLowerCase()}.`,
      choices, answer, evidence, hint),
    care: { target, category },
  };
}
const drinkingWater = [['clean', 'Air bersih yang mudah dijangkau'], ['empty', 'Wadah kosong'], ['dirty', 'Air keruh dari lantai kandang']] as const;
export const compostMaterials = [
  ['Kulit pisang', 'organic'], ['Plastik bungkus', 'other'], ['Daun kering', 'organic'],
  ['Kaleng minuman', 'other'], ['Potongan sayur', 'organic'], ['Pecahan kaca', 'other'],
] as const;
export const compostReadings = [{ day: 0, organic: 300 }, { day: 7, organic: 240 }, { day: 14, organic: 180 }] as const;

export const sideLessons: Record<SideLessonId, SideLesson> = {
  S01: {
    title: 'Alat Ukur di Meja Kota',
    objective: 'Pilih alat ukur, baca skalanya, lalu catat hasil dan satuan untuk tiga benda.',
    start: 'marketDensity',
    intro: 'Tiga benda menunggu di meja ukur. Papan perlu diukur panjangnya, pasir ditimbang, dan air diukur volumenya.',
    reference: 'Mulai dari nol. Baca skala penggaris sejajar dengan ujung benda. Tarakan neraca sebelum menimbang. Untuk air, baca dasar meniskus pada tinggi mata.',
    tasks: measurements.flatMap(({ item, quantity, tool, reading, unit }) => {
      const toolName = tools.find(([id]) => id === tool)![1];
      return [
        decide('marketDensity', `Alat untuk ${item}`, `Alat apa yang mengukur ${quantity} ${item}?`, tools, tool,
          `${toolName} dipilih untuk mengukur ${quantity}.`, 'Cocokkan besaran yang ditanyakan dengan fungsi alat ukur.'),
        decide('marketDensity', `Bacaan ${item}`, `Skala ${toolName.toLowerCase()} menunjukkan ${reading}. Satuan apa yang dipakai saat mencatat ${quantity}?`, units, unit,
          `${item}: ${reading} ${unit} (${quantity}).`, 'Periksa satuan panjang, massa, dan volume pada alat yang dipilih.'),
      ];
    }),
  },
  S02: {
    title: 'Wadah Es Pilihan Pak Wira',
    objective: 'Uji dua wadah es dalam kondisi yang sama dan beri rekomendasi memakai hasil model.',
    start: 'warga',
    intro: 'Pak Wira ingin menjaga sebanyak mungkin es tetap padat. Bandingkan dua modul latihan di rak pasar.',
    reference: `Samakan suhu ruang model, massa es awal ${marketConfig.initialIceG.toLocaleString('id-ID')} g, dan lama uji ${marketConfig.virtualMinutes} menit virtual. Kedua wadah tertutup. Penguapan dan kebocoran diabaikan.`,
    tasks: [
      decide('marketRack', 'Rencana uji wadah', 'Apa yang dibuat berbeda pada dua uji?',
        [['time', 'Lama uji'], ['walls', 'Jenis dinding wadah'], ['mass', 'Massa es awal']], 'walls',
        'Jenis dinding berbeda. Suhu ruang, lama uji, dan massa awal sama.', 'Uji pengaruh dinding dengan menjaga kondisi lain sama.'),
      ...iceModules.map(module => {
        const model = containerModels[module];
        return observe('marketRack', `Uji wadah ${module}`, `${model.name}. Mulai dengan ${marketConfig.initialIceG.toLocaleString('id-ID')} g es.`,
          `Uji ${marketConfig.virtualMinutes} menit virtual dan catat`,
          `${model.name}: ${model.iceG} g es padat dan ${marketConfig.initialIceG - model.iceG} g air cair pada menit ke-${marketConfig.virtualMinutes}.`);
      }),
      decide('warga', 'Rekomendasi untuk Pak Wira', 'Wadah mana yang membantu Pak Wira menjaga lebih banyak es padat?',
        [['B', 'Wadah B · dinding plastik'], ['C', 'Wadah C · dinding berinsulasi']], 'C',
        `Wadah C menyisakan ${containerModels.C.iceG} g es. Wadah B menyisakan ${containerModels.B.iceG} g.`,
        'Bandingkan massa es padat pada akhir waktu yang sama.'),
      decide('warga', 'Alasan rekomendasi', 'Apa penjelasan yang sesuai dengan model?',
        [['cold', 'Insulasi menghasilkan dingin tambahan'], ['heat', 'Insulasi memperlambat masuknya kalor dari lingkungan']], 'heat',
        'Pada model, insulasi memperlambat pemanasan es sehingga lebih sedikit es yang mencair.', 'Fokus pada perpindahan kalor dari lingkungan yang lebih hangat.'),
    ],
  },
  S03: {
    title: 'Ikuti Perjalanan Makanan',
    objective: 'Telusuri jalur makanan dan cocokkan organ dengan fungsinya.',
    start: 'healthBench',
    intro: 'Susuri model pencernaan di Pos Warga Sehat. Setelah tiba di usus besar, hubungkan setiap petunjuk dengan organ yang tepat.',
    reference: digestion.notes,
    tasks: [
      ...digestionRoute.map((task, index) => decide('healthBench', `Jalur makanan · ${index + 1}/${digestionRoute.length}`,
        task.prompt, task.choices, task.answer, task.result, task.hint)),
      decide('healthBench', 'Fungsi organ · gerak bolus', 'Organ mana yang mendorong bolus menuju lambung?',
        organChoices, 'esophagus', 'Kontraksi pada kerongkongan mendorong bolus ke lambung.', digestionRoute[1].result),
      decide('healthBench', 'Fungsi organ · adukan dan protein', 'Di mana makanan diaduk dan pencernaan protein dibantu oleh asam dan enzim?',
        organChoices, 'stomach', 'Lambung mengaduk makanan. Asam dan enzim membantu pencernaan protein.', digestionRoute[2].result),
      decide('healthBench', 'Fungsi organ · penyerapan', digestion.explanation.prompt,
        digestion.explanation.choices, digestion.explanation.answer, digestionRoute[3].result, digestion.explanation.hint),
    ],
  },
  S04: {
    title: 'Titik Tanam untuk Benih',
    objective: 'Ukur cahaya dan air di dua titik, lalu gunakan kartu benih untuk memilih titik tanam.',
    start: 'sari',
    intro: 'Bu Sari menyiapkan benih bayam dalam model. Periksa titik terbuka dan titik bernaung sebelum menentukan lokasi.',
    reference: 'Kartu benih bayam model: sekurangnya 6 jam cahaya langsung per hari virtual dan cadangan air media 350–550 mL pada wadah uji. Dua titik memakai wadah dan media yang sama.',
    tasks: [
      observe('sideSunnyPlot', 'Data titik terbuka', 'Periksa pencatat cahaya harian dan alat ukur cadangan air pada wadah uji.',
        'Baca dua alat dan catat', siteEvidence('sunny')),
      observe('sideShadePlot', 'Data titik bernaung', 'Ulangi pembacaan pada wadah uji yang sama jenisnya di bawah naungan.',
        'Baca dua alat dan catat', siteEvidence('shade')),
      decide('sari', 'Titik tanam yang dipilih', 'Titik mana yang memenuhi kedua syarat pada kartu benih?',
        [['sunny', 'Titik terbuka'], ['shade', 'Titik bernaung']], 'sunny',
        'Titik terbuka dipilih berdasarkan dua pembacaan di Kebun.', 'Periksa cahaya dan cadangan air sekaligus.'),
      decide('sari', 'Alasan berdasarkan data', 'Bukti mana yang mendukung pilihan titik terbuka?',
        [['water', 'Cadangan air saja sudah cukup untuk memilih'], ['both', 'Cahaya 7 jam memenuhi minimum dan 460 mL berada dalam rentang air'], ['shade', 'Titik bernaung terlalu basah pada model']], 'both',
        'Kedua titik memenuhi rentang air. Hanya titik terbuka memenuhi minimum cahaya.', 'Cocokkan kedua angka dari setiap titik dengan rentang pada kartu.'),
    ],
  },
  S05: {
    title: 'Kandang Nyaman untuk Ayam dan Kelinci',
    objective: 'Cocokkan pakan, air, ruang, dan habitat bagi ayam dan kelinci virtual.',
    start: 'sideAnimalPens',
    intro: 'Atur dua kandang secara bergiliran. Perubahan akan langsung muncul pada indikator kebutuhan di sesi ini.',
    reference: 'Ayam perlu ransum ayam, air bersih, ruang bergerak untuk mengais, dan tempat berteduh yang kering serta berventilasi. Kelinci perlu rumput kering sebagai pakan utama, air bersih, ruang melompat dan meregang, serta alas kering dan tempat bersembunyi. Kandang ini adalah model edukasi.',
    tasks: [
      care('chicken','food',[['hay','Rumput kering sebagai satu-satunya pakan'],['ration','Ransum ayam sesuai kebutuhan'],['candy','Permen dan biskuit']],'ration',
        'Ayam mendapat ransum ayam.', 'Gunakan pakan yang sesuai untuk ayam.'),
      care('chicken','water',drinkingWater,'clean','Ayam dapat menjangkau air bersih.', 'Ketersediaan dan kebersihan air sama-sama penting.'),
      care('chicken','space',[['small','Kotak sempit'],['forage','Ruang berjalan dan mengais'],['bare','Kandang tanpa ruang berjalan']],'forage',
        'Ayam punya ruang untuk berjalan dan mengais.', 'Pilih ruang yang mendukung gerak ayam.'),
      care('chicken','habitat',[['wet','Lantai basah tanpa atap'],['closed','Kotak kering tanpa ventilasi'],['shelter','Tempat berteduh yang kering dan berventilasi']],'shelter',
        'Kandang ayam punya perlindungan yang kering dan tetap berventilasi.', 'Pertimbangkan kelembapan, aliran udara, dan perlindungan.'),
      care('rabbit','food',[['ration','Ransum ayam'],['hay','Rumput kering sebagai pakan utama'],['bread','Roti manis']],'hay',
        'Kelinci mendapat pakan utama berserat dari rumput kering.', 'Pilih pakan utama yang kaya serat bagi kelinci.'),
      care('rabbit','water',drinkingWater,'clean','Kelinci dapat menjangkau air bersih.', 'Pilih air bersih yang tersedia dan mudah dijangkau.'),
      care('rabbit','space',[['hop','Ruang untuk melompat dan meregang'],['small','Kotak yang pas dengan ukuran tubuh'],['shelf','Rak tanpa lantai gerak yang aman']],'hop',
        'Kelinci punya ruang melompat dan meregang.', 'Periksa apakah kelinci dapat bergerak bebas dengan aman.'),
      care('rabbit','habitat',[['open','Sangkar terbuka tanpa tempat berlindung'],['wet','Sudut berlumpur'],['hide','Alas kering dan tempat bersembunyi']],'hide',
        'Kelinci dapat bersembunyi dan beristirahat pada alas kering.', 'Kelinci perlu tempat berlindung yang kering dan tenang.'),
    ],
  },
  S06: {
    title: 'Dari Sisa Dapur ke Kompos',
    objective: 'Pilah bahan untuk kompos dan lacak perubahan selama penguraian.',
    start: 'sideCompost',
    intro: 'Pilah enam bahan rekaan untuk pengomposan model kebun. Lalu bandingkan bahan organik yang masih tampak pada hari 0, 7, dan 14 virtual.',
    reference: 'Sisa buah, sayur, dan daun kering dapat menjadi bahan kompos kebun. Plastik, logam, dan kaca dipisah. Mikroorganisme pengurai bekerja pada bahan organik dengan bantuan udara dan kelembapan yang sesuai.',
    tasks: [
      ...compostMaterials.map(([item, answer]) => decide('sideCompost', `Pilah ${item.toLowerCase()}`, `Ke mana tempat ${item.toLowerCase()} pada model?`,
        [['organic', 'Baki bahan kompos'], ['other', 'Wadah sisa terpisah']], answer,
        `${item} masuk ${answer === 'organic' ? 'baki bahan kompos' : 'wadah sisa terpisah'}.`,
        'Periksa apakah bahan ini sesuai untuk kompos kebun pada kartu panduan.')),
      ...compostReadings.map(({ day, organic }) => observe('sideCompost', `Hari ${day} virtual`,
        day === 0 ? 'Siapkan bahan yang telah dipilah. Mulai dengan udara dan kelembapan model yang sama sepanjang uji.' : 'Pertahankan pengaturan udara dan kelembapan, lalu baca perubahan bahan.',
        day === 0 ? 'Catat kondisi awal' : 'Majukan 7 hari virtual dan catat',
        `Hari ${day}: ${organic} g bahan organik awal masih bisa dikenali di baki.`)),
      decide('sideCompost', 'Peran pengurai', 'Apa yang menjelaskan berkurangnya bahan awal yang masih bisa dikenali?',
        [['microbes', 'Mikroorganisme menguraikan bahan organik menjadi bahan yang lebih sederhana'], ['gone', 'Waktu membuat bahan musnah seluruhnya'], ['plastic', 'Plastik mempercepat penguraian sisa dapur']], 'microbes',
        'Sebagian bahan telah berubah menjadi bahan kompos, gas, dan air. Angka model melacak bagian awal yang masih dikenali.',
        'Lihat peran mikroorganisme pada kartu panduan dan bandingkan tiga pembacaan.'),
    ],
  },
};
