import type { Place } from './content';

export const healthTitle = 'Pos Warga Sehat';
export const healthIds = ['M09-E1','M09-E2','M09-E3','M09-E4'] as const;
export type HealthId = typeof healthIds[number];

type Choice = readonly [id: string, label: string];
type Choices = readonly Choice[];
interface Question { prompt: string; choices: Choices; answer: string; hint: string }
export interface HealthTask extends Question { id: string; result: string }
interface Episode {
  title: string;
  introduction: string;
  notes: string;
  tasks: readonly HealthTask[];
  explanation: Question;
}

function task(id: string, prompt: string, choices: Choices, answer: string, result: string, hint: string): HealthTask {
  return { id, prompt, choices, answer, result, hint };
}

const menu = [['rice','Nasi, tempe, dan sayur'],['bread','Roti, telur, dan apel']] as const;
const breath = [['rest','Istirahat'],['light','Aktivitas ringan'],['moderate','Aktivitas sedang']] as const;
const products = [['kidney','Ginjal'],['lung','Paru-paru'],['skin','Kulit'],['liver','Hati']] as const;

const digestion = [
  ['mouth','Mulut','Gigi memperkecil makanan. Air liur mulai memecah pati.'],
  ['esophagus','Kerongkongan','Kontraksi otot mendorong bolus menuju lambung.'],
  ['stomach','Lambung','Otot mengaduk makanan. Asam dan enzim membantu mencerna protein.'],
  ['small','Usus halus','Pencernaan berlanjut. Sebagian besar zat gizi diserap di sini.'],
  ['large','Usus besar','Air dan elektrolit diserap dari sisa yang lewat.'],
] as const;
const circulation = [
  ['lung-artery','Arteri pulmonalis','Darah relatif rendah O₂ meninggalkan bilik kanan menuju paru-paru.'],
  ['lung','Kapiler paru','Darah menerima O₂ dan melepas CO₂ ke alveolus.'],
  ['lung-vein','Vena pulmonalis','Darah relatif kaya O₂ mengalir kembali ke jantung.'],
  ['left-atrium','Serambi kiri','Serambi kiri menerima darah dari vena pulmonalis.'],
  ['left-ventricle','Bilik kiri','Bilik kiri memompa darah ke aorta.'],
  ['aorta','Aorta','Aorta membawa darah ke jaringan tubuh.'],
  ['body','Kapiler jaringan','O₂ berpindah dari darah ke jaringan yang memerlukannya.'],
  ['vena-cava','Vena kava','Darah dari jaringan kembali ke jantung melalui vena kava.'],
  ['right-atrium','Serambi kanan','Serambi kanan menerima darah dari vena kava.'],
  ['right-ventricle','Bilik kanan','Siklus lengkap. Darah kembali ke titik awal model.'],
] as const;

function routeSteps(route: ReadonlyArray<readonly [string,string,string]>, start: string, hint: string): HealthTask[] {
  const options = route.map(([id,label]) => [id,label] as const).sort((a,b)=>a[1].localeCompare(b[1],'id'));
  return route.map(([id, label, result], index) => task(id,
    index === 0 ? start : `Dari ${route[index-1][1].toLowerCase()}, ke mana berikutnya?`,
    options, id, `${label}: ${result}`, hint));
}

export const breathingData = {
  rest: { label:'Istirahat', cycles: 4 }, light: { label:'Aktivitas ringan', cycles: 6 }, moderate: { label:'Aktivitas sedang', cycles: 8 },
} as const;
export const breathSeconds = 15;
export const ratePerMinute = (cycles: number) => cycles * 60 / breathSeconds;

function breathTask(id: keyof typeof breathingData, prompt: string) {
  const entry = breathingData[id];
  return task(id, prompt, breath, id, `${entry.label}: ${entry.cycles} siklus dalam ${breathSeconds} detik virtual, setara ${ratePerMinute(entry.cycles)} napas/menit.`,
    'Gunakan urutan istirahat, ringan, lalu sedang. Selang hitung tetap 15 detik.');
}

export const healthEpisodes: Record<HealthId, Episode> = {
  'M09-E1': {
    title:'Makanan dan pencernaan',
    introduction:'Bu Ratri menyiapkan dua kartu menu rekaan. Bandingkan sumber zat gizi, lalu telusuri jalur makanan di model.',
    notes:'Urutan model: mulut → kerongkongan → lambung → usus halus → usus besar. Makanan dipecah secara mekanik dan kimia. Bagian yang menyerap sebagian besar zat gizi adalah usus halus.',
    tasks:[
      task('menu-rice','Pilih kartu untuk memeriksa menu yang mengandung tempe.',menu,'rice',
        'Kartu nasi: nasi menyumbang pati, tempe menyumbang protein, dan sayur menyumbang serat.',
        'Tempe ada di kartu nasi. Baca bahan di kedua kartu.'),
      task('menu-bread','Pilih kartu pembanding yang mengandung telur.',menu,'bread',
        'Kartu roti: roti menyumbang pati, telur menyumbang protein, dan apel menyumbang serat.',
        'Telur ada di kartu roti. Bandingkan bahan yang berbeda dengan fungsi yang serupa.'),
      ...routeSteps(digestion,'Letakkan makanan di titik masuk jalur pencernaan.','Gunakan panah pada urutan di catatan model.'),
    ],
    explanation:{prompt:'Di mana sebagian besar zat gizi hasil pencernaan diserap?',choices:[['stomach','Lambung karena makanan diaduk'],['small','Usus halus karena permukaannya mendukung penyerapan']],answer:'small',hint:'Bandingkan fungsi usus halus, lambung, dan usus besar pada bukti yang dicatat.'},
  },
  'M09-E2': {
    title:'Pernapasan',
    introduction:'Bu Ratri meminta kamu menghitung siklus napas dari model yang sama pada tiga kondisi rekaan. Satu siklus berarti satu tarikan dan satu hembusan.',
    notes:'Gunakan jendela hitung 15 detik virtual untuk setiap kondisi. Kalikan jumlah siklus dengan 4 untuk menyatakan laju per menit. Aktivitas, durasi pengukuran, dan kondisi model perlu diperhatikan. Seluruh angka adalah data simulasi.',
    tasks:[
      breathTask('rest','Atur kondisi awal, lalu amati siklus napas model.'),
      breathTask('light','Atur aktivitas ringan, lalu amati dengan waktu hitung yang sama.'),
      breathTask('moderate','Atur aktivitas sedang dan bandingkan dengan dua data awal.'),
    ],
    explanation:{prompt:'Apa yang menjelaskan perbandingan ketiga pengamatan?',choices:[['shorter','Data berubah karena waktu hitung lebih singkat'],['activity','Aktivitas simulasi meningkat dengan waktu hitung tetap. Model menaikkan frekuensi napas.']],answer:'activity',hint:'Baca kondisi yang berubah dan kolom waktu hitung yang tetap pada tabel.'},
  },
  'M09-E3': {
    title:'Peredaran darah',
    introduction:'Bu Ratri memintamu membawa satu penanda darah mengitari paru-paru dan jaringan tubuh. Mulai dari bilik kanan.',
    notes:'Rute paru: bilik kanan → arteri pulmonalis → kapiler paru → vena pulmonalis → serambi kiri. Rute tubuh: serambi kiri → bilik kiri → aorta → kapiler jaringan → vena kava → serambi kanan → bilik kanan. Arteri membawa darah menjauh dari jantung. Vena membawanya menuju jantung.',
    tasks:routeSteps(circulation,'Pilih pembuluh yang membawa darah keluar dari bilik kanan.','Bandingkan jalur paru dan jalur tubuh di catatan. Periksa apakah darah menuju atau meninggalkan jantung.'),
    explanation:{prompt:'Mengapa vena pulmonalis tetap disebut vena meskipun membawa darah kaya O₂?',choices:[['oxygen','Semua vena ditentukan oleh kadar O₂'],['toward','Vena pulmonalis membawa darah menuju jantung dari paru-paru']],answer:'toward',hint:'Gunakan arah aliran terhadap jantung untuk membedakan arteri dan vena.'},
  },
  'M09-E4': {
    title:'Ekskresi',
    introduction:'Bu Ratri menyiapkan empat kartu zat untuk mengikuti jalurnya pada model tubuh.',
    notes:'Ginjal membantu mengeluarkan urea lewat urine. Paru melepas CO₂ saat ekshalasi. Kelenjar keringat pada kulit melepas air dan garam sambil membantu mengatur suhu. Hati mengubah limbah nitrogen menjadi urea, yang selanjutnya dikeluarkan ginjal.',
    tasks:[
      task('urine','Kirim kartu urea dalam darah ke organ yang mengeluarkannya melalui urine.',products,'kidney','Ginjal → urine: urea dikeluarkan bersama air dan zat terlarut lain.','Bedakan organ yang membuat urea dengan organ yang mengeluarkannya.'),
      task('co2','Kirim kartu karbon dioksida ke organ tempat gas keluar saat ekshalasi.',products,'lung','Paru → udara ekshalasi: CO₂ berpindah dari darah ke alveolus.','Gunakan jalur udara pada model, bukan jalur urine.'),
      task('sweat','Kirim kartu air dan garam pada keringat ke organ yang sesuai.',products,'skin','Kelenjar keringat di kulit → keringat. Penguapan membantu mendinginkan tubuh.','Cari organ dengan kelenjar keringat.'),
      task('urea','Pilih organ yang membentuk urea dari limbah nitrogen sebelum dibawa ke ginjal.',products,'liver','Hati membentuk urea. Darah membawanya ke ginjal untuk dikeluarkan.','Pada tahap ini, model masih menunjukkan pengolahan zat sebelum urine terbentuk.'),
    ],
    explanation:{prompt:'Bagaimana peran hati dan ginjal saling berhubungan pada kasus urea?',choices:[['reversed','Ginjal membuat urea dan hati mengeluarkan urine'],['process','Hati membentuk urea. Ginjal membantu mengeluarkannya.']],answer:'process',hint:'Susun kembali dua kartu yang berkaitan dengan urea.'},
  },
};

export const healthConclusion: Question = {
  prompt:'Manakah simpulan yang didukung keempat episode?',
  choices:[['one','Satu organ menjalankan semua pekerjaan utama'],['systems','Pencernaan menyediakan zat gizi, pernapasan menukar gas, peredaran mengangkut zat, dan ekskresi membantu membuang sisa metabolisme.']],
  answer:'systems', hint:'Tinjau fungsi utama yang didukung bukti pada empat episode.',
};

export const healthPlaces = [
  {id:'ratri',name:'Bu Ratri · Pos Warga Sehat',short:'Bu Ratri',action:'Bicara',x:7.9,z:6.6,color:'#64878d'},
  {id:'healthBench',name:'Meja Simulasi Pos Warga Sehat',short:'Pos Warga Sehat',action:'Gunakan',x:9,z:2.8,color:'#407768'},
] as const satisfies readonly Place[];
export const healthBench = {x:9,z:1.94,width:1.32,depth:.60};
