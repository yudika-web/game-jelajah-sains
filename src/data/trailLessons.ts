import type { Place } from './content';
import { albumSpecimens, albumTraits } from './albumContent';
import { materialIds, materials } from './electromagnetContent';
import { liftDesigns, liftLoad } from './liftContent';
import { decide, observe, type SideLesson } from './sideLessonDefinition';

export const trailLessonIds = ['S07', 'S08', 'S09', 'S10', 'S11', 'S12'] as const;

export const trainingCartPlace = {
  id: 'sideTrainingCart', name: 'Gerobak uji hambatan', short: 'Gerobak latihan', action: 'Uji gaya tarik',
  x: -9, z: 12.4, color: '#9c7851',
} as const satisfies Place;

export const forestSpecimens = ['albumMoss', 'albumSpider', 'albumFern'] as const;
export const restorationPlots = [
  { id: 'open', place: 'forestRestoration', name: 'Petak A · tanah terbuka', cover: 25, damaged: 8 },
  { id: 'covered', place: 'foodPlot', name: 'Petak B · tertutup tumbuhan', cover: 70, damaged: 2 },
] as const;
export const hornbillCounts = [
  { site: 'Di bawah ara tempat makan', before: 18, after: 20 },
  { site: 'Di area hinggap 20 m dari pohon', before: 0, after: 7 },
] as const;
export const cartPull = { loadKg: 5, distanceM: 3, wornN: 22, fittedN: 8 } as const;
export const rampReadings = [
  { label: 'A · lintasan pendek', distanceM: 2 },
  { label: 'B · lintasan panjang', distanceM: liftDesigns.ramp.distanceM },
].map(row => ({ ...row, forceN: liftLoad.weightN * liftLoad.riseM / row.distanceM }));
export const rampLimits = { forceN: 35, distanceM: 4.1 } as const;
const forceReduction = cartPull.wornN - cartPull.fittedN;
const magnetTrays = [['attracted', 'Baki tertarik'], ['stays', 'Baki tidak terangkat']] as const;
const plotReading = (plot: typeof restorationPlots[number]) =>
  `${plot.name}: ${plot.cover}% tanah tertutup tumbuhan, ${plot.damaged} alur erosi pada kotak pengamatan.`;

export const trailLessons: Record<typeof trailLessonIds[number], SideLesson> = {
  S07: {
    title: 'Catatan Ciri di Jalur Rimba',
    objective: 'Amati dan catat tiga ciri organisme dari jalur aman.',
    start: 'damar',
    intro: 'Pak Damar menunjukkan tiga ceruk untuk mengamati lumut, laba-laba, dan pakis dari jalur. Gunakan tampilan pembesaran model ketika tiba.',
    reference: 'Catat bentuk dan struktur yang tampak pada pembesaran. Tetap di jalur berpagar. Pengamatan cukup dari ceruk dan seluruh organisme dibiarkan di habitatnya.',
    tasks: forestSpecimens.map(place => {
      const specimen = albumSpecimens[place];
      return decide(place, `Ciri ${specimen.label.toLowerCase()}`, `Ciri apa yang terlihat pada model ${specimen.label.toLowerCase()}?`,
        forestSpecimens.map(id => {
          const trait = albumSpecimens[id].reason;
          return [trait, albumTraits[trait]] as const;
        }), specimen.reason, `${specimen.location} · ${specimen.label}: ${albumTraits[specimen.reason]}.`, specimen.hint);
    }),
  },
  S08: {
    title: 'Enggang, Ara, dan Biji',
    objective: 'Susun arah hubungan makanan dan hubungkan dengan perpindahan biji pada model.',
    start: 'foodLog',
    intro: 'Baca pengamatan enggang yang memakan buah ara dan berpindah ke dahan hinggap. Telusuri apa yang berpindah ketika burung bergerak.',
    reference: 'Untuk hubungan makanan, panah berawal dari makanan dan menunjuk pemakan. Pada model, biji ara utuh yang keluar bersama kotoran dicatat di dua area pengamatan yang sama luas.',
    tasks: [
      observe('foodLog', 'Catatan makan', 'Amati catatan yang menunjukkan enggang memetik dan memakan buah matang di pohon ara.',
        'Catat peristiwa makan', 'Enggang memakan buah ara matang dan menelan beberapa biji kecil bersama buah.'),
      decide('foodLog', 'Arah panah makanan', 'Susun panah pada kartu buah ara dan enggang.',
        [['bird-fruit', 'Enggang → buah ara'], ['fruit-bird', 'Buah ara → enggang']], 'fruit-bird',
        'Buah ara → enggang. Energi dari buah berpindah ke burung yang memakannya.', 'Panah bergerak dari sumber makanan ke pemakan.'),
      observe('foodLog', 'Pembacaan biji ara', 'Bandingkan hitungan sebelum burung makan dan setelah burung hinggap di dahan yang berjarak 20 m.',
        'Catat hitungan di kedua area',
        `Di bawah pohon ara: ${hornbillCounts[0].before} → ${hornbillCounts[0].after} biji. Di area hinggap: ${hornbillCounts[1].before} → ${hornbillCounts[1].after} biji utuh.`),
      decide('foodLog', 'Hubungan dengan penyebaran biji', 'Kesimpulan mana yang didukung pengamatan di area hinggap?',
        [['growth', 'Ketujuh biji pasti tumbuh menjadi pohon dewasa'], ['wind', 'Angin membawa semua biji ke area hinggap'], ['bird', 'Enggang membawa biji, lalu biji utuh tercatat jauh dari pohon asal']],
        'bird', 'Area hinggap berubah dari 0 menjadi 7 biji dalam model. Tumbuhnya biji perlu pengamatan tersendiri.', 'Gunakan kejadian makan dan biji utuh pada tempat hinggap sebagai dua bukti.'),
    ],
  },
  S09: {
    title: 'Pilih Petak Restorasi',
    objective: 'Bandingkan tutupan dan erosi pada dua petak, lalu tandai prioritas restorasi.',
    start: 'forestRestoration',
    intro: 'Bandingkan dua kotak pengamatan dari tepi jalur. Tim ingin memulihkan petak dengan tutupan rendah dan lebih banyak alur erosi.',
    reference: 'Kedua kotak sama luas dan diamati sesudah hujan virtual yang sama. Kondisi petak dinilai dari persentase tutupan tumbuhan dan jumlah alur erosi.',
    tasks: [
      ...restorationPlots.map(plot => observe(plot.place, plot.name, 'Periksa tutupan tumbuhan dan alur erosi di petak dari tepi jalur.',
        'Catat pembacaan petak', plotReading(plot))),
      decide('forestRestoration', 'Tandai petak prioritas', 'Pilih petak yang akan ditandai untuk dipulihkan.',
        restorationPlots.map(plot => [plot.id, plot.name] as const), 'open',
        'Petak A ditandai untuk dipulihkan lebih dulu.', 'Bandingkan persentase tutupan dan jumlah alur.'),
      decide('forestRestoration', 'Jelaskan prioritas', 'Data mana yang mendukung penandaan?',
        [['cover-damage', 'Petak A bertutupan lebih rendah dan memiliki lebih banyak alur erosi'], ['bigger', 'Petak A punya kotak pengamatan lebih besar'], ['cover-only', 'Petak B paling terbuka']],
        'cover-damage', `A: ${restorationPlots[0].cover}% dan ${restorationPlots[0].damaged} alur. B: ${restorationPlots[1].cover}% dan ${restorationPlots[1].damaged} alur. Perbedaan kedua indikator mendukung prioritas A.`,
        'Gunakan dua pembacaan pada kedua petak.'),
    ],
  },
  S10: {
    title: 'Roda untuk Gerobak Latihan',
    objective: 'Pilih roda yang pas lalu bandingkan gaya tarik sebelum dan sesudah pemasangan.',
    start: trainingCartPlace.id,
    intro: 'Kak Bima menyiapkan gerobak uji di Bengkel. Catat hambatan roda lama, pasang pengganti yang sesuai, lalu ulangi pengukuran.',
    reference: `Gunakan beban ${cartPull.loadKg} kg, lintasan datar ${cartPull.distanceM} m, dan laju tetap pada kedua uji. Roda sepasang sama diameter. Ruang roda memerlukan diameter 54 cm dan lubang poros 20 mm pada model.`,
    tasks: [
      observe(trainingCartPlace.id, 'Tarikan dengan roda lama', 'Tarik gerobak dengan roda lama yang seret di lintasan uji.',
        'Uji roda lama dan catat', `Roda lama: ${cartPull.wornN} N saat gerobak bergerak dengan laju tetap.`),
      decide(trainingCartPlace.id, 'Pasang roda yang sesuai', 'Pilih roda pengganti yang pas pada ruang roda dan poros.',
        [['small', 'Diameter 40 cm · lubang 20 mm'], ['fit', 'Diameter 54 cm · lubang 20 mm · roda berputar lancar'], ['axle', 'Diameter 54 cm · lubang 28 mm']],
        'fit', 'Roda 54 cm dengan lubang poros 20 mm terpasang pada gerobak latihan.', 'Cocokkan kedua ukuran pada kartu panduan.'),
      observe(trainingCartPlace.id, 'Tarikan setelah pemasangan', 'Ulangi pengujian memakai beban, lintasan, dan laju yang sama.',
        'Uji ulang dan catat', `Roda pengganti: ${cartPull.fittedN} N pada lintasan dan beban yang sama.`),
      decide(trainingCartPlace.id, 'Bandingkan gaya tarik', 'Berapa perubahan gaya tarik pada gerobak model?',
        [['lower', `Turun ${forceReduction} N`], ['increase', `Naik ${forceReduction} N`], ['sum', `Turun ${cartPull.wornN + cartPull.fittedN} N`]], 'lower',
        `Gaya berkurang dari ${cartPull.wornN} N ke ${cartPull.fittedN} N. Selisih ${forceReduction} N pada kondisi yang sama.`,
        'Kurangi pembacaan awal dengan pembacaan sesudah.'),
    ],
  },
  S11: {
    title: 'Pisahkan Sampel dengan Magnet',
    objective: 'Uji empat sampel, pisahkan benda yang tertarik, dan buat simpulan dari bukti.',
    start: 'materialBench',
    intro: 'Uji empat sampel dengan magnet yang sama. Amati mana yang terangkat, lalu tempatkan semua sampel pada baki yang sesuai.',
    reference: 'Arahkan magnet pada jarak uji yang sama untuk setiap potongan. Benda yang terangkat masuk baki tertarik. Benda lain masuk baki tidak terangkat.',
    tasks: [
      ...materialIds.map(id => observe('materialBench', `Uji ${materials[id].name.toLowerCase()}`,
        'Dekatkan magnet model dari jarak uji yang sama.', 'Dekatkan magnet dan catat',
        `${materials[id].name}: ${materials[id].lifted ? 'terangkat mengikuti magnet' : 'tetap di meja'}.`)),
      ...materialIds.map(id => decide('materialBench', `Pisahkan ${materials[id].name.toLowerCase()}`, 'Pilih baki berdasarkan hasil pengujian sampel ini.',
        magnetTrays, materials[id].lifted ? 'attracted' : 'stays', `${materials[id].name} masuk ${materials[id].lifted ? 'baki tertarik' : 'baki tidak terangkat'}.`,
        'Periksa apakah sampel ini terangkat pada catatan uji.')),
      decide('materialBench', 'Simpulan pengujian', 'Apa yang dapat disimpulkan dari pengujian ini?',
        [['all', 'Semua sampel logam cocok untuk baki tertarik'], ['sample', 'Hanya klip baja yang terangkat di antara empat sampel pada kondisi model'], ['plastic', 'Plastik terangkat jika dipindah ke dekat logam']],
        'sample', 'Klip baja terangkat. Potongan tembaga, aluminium, dan plastik tetap di meja pada kondisi model ini.', 'Bandingkan tiga sampel logam dengan hasil pengamatan masing-masing.'),
    ],
  },
  S12: {
    title: 'Dua Lintasan ke Platform',
    objective: 'Bandingkan gaya dan panjang dua bidang miring, lalu pilih lintasan sesuai batas.',
    start: 'liftBench',
    intro: 'Gunakan dua lintasan untuk menaikkan beban yang sama. Pilih bidang miring yang memenuhi batas gaya dan ruang.',
    reference: `Berat beban ${liftLoad.weightN} N dan kenaikan ${liftLoad.riseM} m pada kedua uji. Model mengabaikan gesekan. Alat mampu menarik hingga ${rampLimits.forceN} N dan tersedia lintasan ${rampLimits.distanceM.toLocaleString('id-ID')} m.`,
    tasks: [
      ...rampReadings.map(row => observe('liftBench', row.label, `Tarik sejajar bidang miring hingga beban naik ${liftLoad.riseM} m.`,
        'Uji lintasan dan catat', `${row.label}: gaya ${row.forceN} N, panjang lintasan ${row.distanceM} m.`)),
      decide('liftBench', 'Pilihan lintasan', 'Lintasan mana yang memenuhi batas alat dan ruang?',
        [['short', 'A · lintasan pendek'], ['long', 'B · lintasan panjang'], ['neither', 'Tidak ada lintasan sesuai']], 'long',
        `Lintasan B memerlukan ${rampReadings[1].forceN} N dan panjang ${rampReadings[1].distanceM} m. Keduanya berada dalam batas.`,
        'Periksa gaya dan panjang lintasan sekaligus.'),
      decide('liftBench', 'Alasan pilihan', 'Bagaimana panjang bidang memengaruhi gaya pada model?',
        [['increase', 'Lintasan lebih panjang membutuhkan gaya lebih besar'], ['lower', 'Lintasan lebih panjang mengurangi gaya untuk ketinggian yang sama']],
        'lower', 'Lintasan B menukar jarak tarik yang lebih panjang dengan gaya yang lebih kecil pada kenaikan yang sama.',
        'Bandingkan gaya kedua pembacaan, dengan beban dan ketinggian tetap.'),
    ],
  },
};
