export interface ChoiceItem {
  prompt: string;
  options: readonly string[];
  answer: number;
  focus: string;
  hint: string;
}

export interface ProblemItem {
  kind: 'order' | 'match';
  prompt: string;
  labels: readonly string[];
  options: readonly string[];
  answer: readonly number[];
  focus: string;
  hint: string;
}

interface AssessmentSpec {
  title: string;
  source: string;
  concept: ChoiceItem;
  data: ChoiceItem;
  problem: ProblemItem;
  reason: string;
}

const choice = (prompt: string, options: readonly string[], answer: number, focus: string, hint: string): ChoiceItem =>
  ({ prompt, options, answer, focus, hint });
const order = (prompt: string, options: readonly string[], answer: readonly number[], focus: string, hint: string): ProblemItem =>
  ({ kind:'order', prompt, labels:[], options, answer, focus, hint });
const match = (prompt: string, labels: readonly string[], options: readonly string[], answer: readonly number[], focus: string, hint: string): ProblemItem =>
  ({ kind:'match', prompt, labels, options, answer, focus, hint });

export const assessmentBankVersion = 1;
export const assessmentBank = {
  M01: {
    title:'Detektif Air Kota', source:'Buku kekeruhan, catatan hujan dan meja sampel Kota',
    concept:choice('Air di taman tampak keruh setelah hujan. Apa yang dapat dikatakan dari pengamatan ini saja?', ['Pasti tercemar limbah','Ada partikel yang menghamburkan cahaya','Pasti aman diminum'],1,'Bukti dan dugaan','Tampilan keruh memberi petunjuk tentang partikel, bukan asalnya.'),
    data:choice('Indeks model pada sampel A turun dari 70 ke 35 sesudah uji. Berapa penurunannya?', ['105 poin','70 poin','35 poin'],2,'Perubahan indeks kekeruhan','Kurangi bacaan akhir dari bacaan awal.'),
    problem:order('Urutkan pengujian pengaruh tempat pengambilan sampel.', ['Ambil dan ukur kedua sampel','Tentukan lokasi dan samakan kondisi hujan','Bandingkan kedua indeks'],[1,0,2],'Pembandingan yang adil','Tetapkan faktor pembanding sebelum mengambil sampel.'),
    reason:'Gunakan data dari jurnalmu untuk membedakan dugaan tentang sumber air keruh dan kesimpulan yang didukung pengukuran.',
  },
  M02: {
    title:'Persediaan Es Pasar', source:'Buku perubahan wujud, catatan pasar dan neraca wadah es',
    concept:choice('Dalam wadah tertutup, seluruh 100 g es mencair. Apa yang terjadi pada massa isi?', ['Tetap 100 g','Turun menjadi 0 g','Bertambah karena menjadi air'],0,'Kekekalan massa saat mencair','Semua air hasil pencairan masih berada di wadah.'),
    data:choice('Wadah A menyisakan 200 g es padat dan B menyisakan 600 g. Berapa lebih banyak es pada B?', ['800 g','400 g','600 g'],1,'Mengukur selisih massa es','Bandingkan hanya massa es padat pada kedua wadah.'),
    problem:order('Susun langkah untuk memilih wadah dari hasil uji.', ['Isi tiap wadah dengan massa es yang sama','Pilih wadah yang memenuhi kebutuhan es padat','Bandingkan massa es tersisa pada akhir interval'],[0,2,1],'Mengisolasi pengaruh dinding wadah','Awali dari jumlah es dan durasi pengujian yang sama.'),
    reason:'Gunakan hasil uji wadahmu dan kebutuhan penerima untuk menjelaskan pilihan kiriman. Sebutkan satu kondisi yang dapat mengubah hasilnya.',
  },
  M03: {
    title:'Rumah Semai Terlalu Panas', source:'Buku kalor, catatan rumah semai dan alat uji suhu',
    concept:choice('Apa peran peneduh pada rumah semai yang menerima cahaya Matahari?', ['Menciptakan udara baru','Menambah energi cahaya yang masuk','Mengurangi paparan cahaya yang masuk'],2,'Radiasi dan peneduh','Bayangkan cahaya yang tertahan sebelum masuk.'),
    data:choice('Contoh pencatatan menunjukkan suhu awal 34 °C dan akhir 29 °C. Apa perubahannya?', ['Turun 5 °C','Naik 5 °C','Turun 29 °C'],0,'Membaca perubahan suhu','Bandingkan nilai akhir dengan nilai awal serta arahnya.'),
    problem:order('Susun uji untuk memeriksa dampak ventilasi.', ['Ubah bukaan ventilasi','Catat kondisi awal dengan peneduh tetap','Bandingkan pembacaan suhu pada waktu yang sama'],[1,0,2],'Menjaga peneduh tetap','Ubah faktor yang sedang diuji saja.'),
    reason:'Bandingkan dua hasil suhu yang kamu catat. Jelaskan pilihan peneduh atau ventilasi dan satu keadaan nyata yang dapat mengubah hasilnya.',
  },
  M04: {
    title:'Kiriman ke Dermaga', source:'Buku gerak, catatan rute dan pengukuran perjalanan A/B',
    concept:choice('Rute lebih panjang bisa tiba lebih cepat dalam uji. Apa penjelasan yang mungkin?', ['Panjang rute selalu keliru','Kelajuan rata-ratanya lebih tinggi','Kendaraan tidak bergerak'],1,'Jarak, waktu dan kelajuan','Bandingkan laju perjalanan serta jarak yang ditempuh.'),
    data:choice('Pada satu uji, kendaraan menempuh 15 m dalam 5 s. Berapa kelajuan rata-ratanya?', ['10 m/s','75 m/s','3 m/s'],2,'Menghitung kelajuan rata-rata','Bagi jarak tempuh dengan waktu total.'),
    problem:order('Susun urutan pengiriman paket dengan bak kendaraan.', ['Ambil paket dan muat ke bak','Parkir, bongkar paket lalu serahkan','Tempuh rute yang dipilih'],[0,2,1],'Urutan pengiriman berdasarkan rute','Paket harus masuk bak sebelum kendaraan berangkat.'),
    reason:'Bandingkan waktu atau kelajuan kedua uji milikmu. Jelaskan dasar pilihan rute dan satu keadaan yang bisa membalik pilihan tersebut.',
  },
  M05: {
    title:'Album Kehidupan Rimba', source:'Buku lapangan, catatan Pak Damar dan album teropong',
    concept:choice('Bukti apa yang paling sesuai untuk membedakan capung dewasa dan pakis pada album?', ['Jumlah kaki dan struktur daun','Jarak dari pos','Urutan muncul pada album'],0,'Klasifikasi berdasarkan ciri','Gunakan ciri organisme yang terlihat.'),
    data:choice('Dalam contoh album enam temuan, dua berkaki enam. Berapa temuan lain yang tercatat?', ['Dua','Empat','Enam'],1,'Mengelompokkan catatan pengamatan','Kurangi kelompok berkaki enam dari jumlah temuan.'),
    problem:match('Cocokkan contoh dengan ciri yang bisa dicatat dari tempat aman.', ['Capung dewasa','Pakis','Lumut'],['Daun majemuk','Hamparan kecil di permukaan lembap','Enam kaki'],[2,0,1],'Ciri organisme dan habitat','Periksa catatan ciri tiap temuan pada album.'),
    reason:'Gunakan dua catatan pengamatanmu untuk menjelaskan aturan pengelompokan. Sebutkan satu alasan hasil teropong belum cukup untuk menentukan spesies.',
  },
  M06: {
    title:'Jaring Kehidupan', source:'Log Pos Penjaga, pengamatan Jalur Papan dan model Lahan Restorasi',
    concept:choice('Pada jaring Rimba, apa arti panah belalang → katak?',
      ['Katak menjadi makanan belalang','Belalang menjadi makanan katak','Katak dan belalang selalu memiliki jumlah sama'],1,
      'Arah perpindahan makanan','Baca panah dari sumber makanan menuju pemakan.'),
    data:choice('Di model, belalang berubah dari 12 menjadi 4, sedangkan ulat tetap 8. Bagaimana indeks jumlah mangsa katak berubah?',
      ['Dari 20 menjadi 12','Dari 12 menjadi 4','Tetap 20'],0,
      'Membaca jumlah dua mangsa','Jumlahkan belalang dan ulat pada kondisi awal dan akhir secara terpisah.'),
    problem:order('Susun alur untuk menguji pengaruh berkurangnya belalang.',
      ['Catat indeks mangsa sesudah perubahan','Catat kondisi awal','Kurangi belalang saja'],[1,2,0],
      'Pembanding dan satu variabel','Buat ukuran pembanding sebelum mengubah satu faktor.'),
    reason:'Gunakan satu angka dari catatanmu untuk menjelaskan dampak perubahan belalang pada makanan katak. Apa yang belum bisa disimpulkan tentang katak di alam?',
  },
  M07: {
    title:'Catatan dari Observatorium', source:'Instrumen rotasi, revolusi dan fase Bulan',
    concept:choice('Apa penyebab utama siang dan malam pada satu tempat di Bumi?', ['Perubahan fase Bulan','Rotasi Bumi','Revolusi Bulan'],1,'Sebab siang dan malam','Amati arah lokasi terhadap Matahari selama Bumi berputar pada porosnya.'),
    data:choice('Dalam model kalender sederhana, satu revolusi Bumi mewakili sekitar 365 hari. Apa yang diwakili dua revolusi?', ['Sekitar 24 hari','Sekitar 365 hari','Sekitar 730 hari'],2,'Membaca periode revolusi','Jumlahkan durasi untuk dua putaran lengkap.'),
    problem:match('Cocokkan pengamatan dengan gerak yang menjelaskannya.', ['Siang dan malam','Satu tahun','Perubahan fase Bulan'],['Bumi mengitari Matahari','Bulan mengitari Bumi','Bumi berputar pada porosnya'],[2,0,1],'Membedakan rotasi dan revolusi','Bedakan sumbu putar dari benda yang dikelilingi.'),
    reason:'Pilih satu pengamatan observatorium dan jelaskan apa yang terlihat dari sudut pandang yang kamu gunakan. Sebutkan satu keterbatasan ukuran atau waktu model.',
  },
  M08: {
    title:'Kota Kecil Bernama Sel', source:'Catatan mikroskop serta preparat bawang dan epitel pipi',
    concept:choice('Struktur apa yang membantu menjaga bentuk kaku sel epidermis bawang?', ['Dinding sel','Inti sel','Vakuola saja'],0,'Fungsi struktur sel','Periksa lapisan kokoh di bagian luar sel tumbuhan.'),
    data:choice('Catatan model menunjukkan inti tampak pada preparat bawang dan epitel pipi. Kesimpulan mana yang didukung?', ['Hanya epitel pipi yang memiliki inti','Inti teramati pada kedua preparat','Keduanya pasti memiliki dinding sel'],1,'Membandingkan dua preparat','Pilih kesimpulan yang langsung sesuai kedua catatan.'),
    problem:match('Cocokkan bagian sel dan fungsinya.', ['Membran sel','Inti sel','Dinding sel'],['Menyimpan informasi genetik','Mendukung bentuk sel tumbuhan','Mengatur pertukaran dengan lingkungan'],[2,0,1],'Bagian dan fungsi sel','Ingat perbedaan antara batas selektif, penyimpan informasi dan penopang.'),
    reason:'Bandingkan dua preparat berdasarkan jurnalmu. Jelaskan satu bagian yang terlihat pada keduanya atau hanya salah satunya, serta satu batas pengamatan.',
  },
  M09: {
    title:'Pos Warga Sehat', source:'Catatan empat episode, model organ dan laporan Bu Ratri',
    concept:choice('Mengapa sel otot memerlukan kerja bersama sistem pernapasan dan peredaran?', ['Oksigen diserap lalu diangkut ke jaringan','Darah membuat oksigen di otot','Paru menyaring limbah padat'],0,'Keterkaitan antarsistem','Bedakan pertukaran gas di paru dan pengangkutannya oleh darah.'),
    data:choice('Model mencatat 16 napas/menit saat istirahat dan 32 saat aktivitas sedang. Berapa kali laju aktivitas sedang?', ['Setengah kali','Dua kali','Empat kali'],1,'Perbandingan laju napas','Bagi laju aktivitas sedang dengan laju istirahat.'),
    problem:match('Cocokkan sistem tubuh dengan salah satu fungsi utamanya.', ['Pencernaan','Peredaran darah','Ekskresi'],['Mengangkut zat ke jaringan','Membuang zat sisa metabolisme','Mengolah dan menyerap zat gizi'],[2,0,1],'Menghubungkan fungsi sistem','Periksa jenis zat yang diolah, diangkut atau dikeluarkan.'),
    reason:'Hubungkan bukti dari dua episode. Jelaskan bagaimana kedua sistem bekerja sama dalam satu kegiatan dan sebutkan satu batas model tubuh.',
  },
  'M09-E1': {
    title:'Makanan dan Pencernaan', source:'Meja menu dan rute model saluran pencernaan',
    concept:choice('Di mana sebagian besar zat gizi hasil cerna diserap?', ['Kerongkongan','Usus besar','Usus halus'],2,'Penyerapan zat gizi','Cari bagian yang memiliki permukaan luas untuk penyerapan.'),
    data:choice('Catatan mulut menunjukkan gigi memperkecil makanan dan air liur mulai memecah pati. Apa artinya?', ['Ada pencernaan mekanis dan kimiawi','Hanya terjadi penyerapan','Pencernaan baru dimulai di lambung'],0,'Membaca bukti dua proses','Bedakan perubahan ukuran dari pemecahan pati.'),
    problem:order('Urutkan tiga titik pada jalur makanan.', ['Lambung','Mulut','Usus halus'],[1,0,2],'Rute makanan','Lacak jalur dari makanan masuk menuju penyerapan.'),
    reason:'Gunakan dua pengamatan sepanjang jalur makanan untuk menjelaskan perubahan makanan. Sebutkan satu bagian proses yang disederhanakan oleh model.',
  },
  'M09-E2': {
    title:'Pernapasan', source:'Catatan dan tabel napas pada Pos Warga Sehat',
    concept:choice('Di bagian mana oksigen berpindah dari udara ke darah?',
      ['Kerongkongan','Trakea','Alveolus dan kapiler di sekitarnya'],2,
      'Pertukaran gas','Cari bagian paru dengan dinding tipis yang berdekatan dengan kapiler.'),
    data:choice('Pada aktivitas ringan model mencatat 6 siklus dalam 15 detik. Berapa laju napasnya?',
      ['6 napas/menit','24 napas/menit','90 napas/menit'],1,
      'Mengubah hitungan menjadi napas per menit','Satu menit terdiri dari empat selang 15 detik.'),
    problem:match('Jodohkan kondisi model dengan laju napasnya.',
      ['Istirahat','Aktivitas ringan','Aktivitas sedang'],['32 napas/menit','16 napas/menit','24 napas/menit'],[1,2,0],
      'Membandingkan laju napas','Bandingkan jumlah siklus untuk selang waktu yang sama.'),
    reason:'Bandingkan dua baris pada tabel napasmu. Jelaskan hubungan tingkat aktivitas dan laju napas pada model serta batasnya untuk menilai kesehatan seseorang.',
  },
  'M09-E3': {
    title:'Peredaran Darah', source:'Jalur aliran dan kapiler pada meja simulasi',
    concept:choice('Pembuluh apa yang mengalirkan darah dari bilik kanan ke paru?', ['Aorta','Arteri pulmonalis','Vena kava'],1,'Sirkulasi paru','Arteri membawa darah keluar dari jantung pada jalur ini.'),
    data:choice('Pada model, darah di kapiler paru memuat lebih banyak O₂ setelah melintas. Ke mana O₂ kemudian diantar?', ['Ke jaringan tubuh','Ke lumen usus besar','Ke lingkungan melalui kulit'],0,'Membaca arah perpindahan oksigen','Ikuti aliran darah dari paru kembali ke jantung dan menuju jaringan.'),
    problem:order('Urutkan aliran dari bilik kiri menuju jaringan.', ['Aorta','Kapiler jaringan','Bilik kiri'],[2,0,1],'Rute sirkulasi sistemik','Mulai dari ruang pemompa menuju pembuluh besar.'),
    reason:'Jelaskan perbedaan pertukaran O₂ di kapiler paru dan jaringan dengan merujuk pada rute model. Apa yang tidak diukur oleh rute ini?',
  },
  'M09-E4': {
    title:'Ekskresi', source:'Meja model organ ekskresi dan catatan zat sisa',
    concept:choice('Apa contoh pengeluaran zat sisa metabolisme?', ['Menelan makanan','Menghancurkan makanan dengan gigi','Mengeluarkan karbon dioksida melalui paru'],2,'Makna ekskresi','Pilih proses yang mengeluarkan sisa kegiatan sel.'),
    data:choice('Catatan model memasangkan urine dengan ginjal dan karbon dioksida dengan paru. Kesimpulan mana yang didukung?', ['Hanya satu organ melakukan ekskresi','Zat sisa yang berbeda keluar melalui organ berbeda','Paru menghasilkan urine'],1,'Membaca pasangan organ dan hasil','Bandingkan jenis zat yang tercatat untuk kedua organ.'),
    problem:match('Cocokkan organ dengan produk yang dikeluarkan.', ['Ginjal','Paru-paru','Kulit'],['Keringat','Urine','Karbon dioksida'],[1,2,0],'Peran organ ekskresi','Telusuri tiap hasil pada meja model, termasuk yang keluar saat mengembuskan napas.'),
    reason:'Pilih dua organ dari catatanmu dan jelaskan zat yang dikeluarkan masing-masing. Sebutkan apa yang belum dapat digunakan sebagai diagnosis.',
  },
  M10: {
    title:'Angkat Tandon', source:'Tabel bidang miring dan katrol bergerak Bengkel',
    concept:choice('Pada alat ideal, apa yang sering ditukar dengan gaya tarik lebih kecil untuk beban yang sama?', ['Jarak tarik lebih panjang','Massa beban lebih besar','Energi muncul dari alat'],0,'Pertukaran gaya dan jarak','Bandingkan panjang lintasan tarik dengan tinggi angkat.'),
    data:choice('Pada bidang miring model, gaya tarik 30 N bekerja sejauh 4 m. Berapa usaha masuk?', ['34 J','120 J','7,5 J'],1,'Usaha dari gaya dan jarak sejajar','Kalikan gaya dengan jarak tarik.'),
    problem:order('Susun cara membandingkan dua alat secara adil.', ['Hitung dan bandingkan usaha','Catat gaya dan jarak tarik setiap alat','Tetapkan beban dan kenaikan yang sama'],[2,1,0],'Mengontrol beban dan tinggi','Gunakan tinggi angkat yang sama sebelum mengukur gaya.'),
    reason:'Bandingkan satu pasangan gaya dan jarak dari jurnal. Jelaskan alat yang sesuai dengan kebutuhan yang kamu pilih dan bagaimana gesekan bisa memengaruhi hasil.',
  },
  M11: {
    title:'Mercusuar dan Pesan Hilang', source:'Meja bandul, stasiun bunyi dan cermin mercusuar',
    concept:choice('Nada yang terdengar lebih tinggi biasanya berkaitan dengan apa?', ['Frekuensi lebih kecil','Frekuensi lebih besar','Cermin lebih lebar'],1,'Frekuensi dan tinggi nada','Bandingkan banyaknya getaran dalam satu detik.'),
    data:choice('Contoh bandul menyelesaikan 4 ayunan penuh dalam 8 s. Berapa periodenya?', ['0,5 s','32 s','2 s'],2,'Periode satu ayunan','Bagi waktu total dengan jumlah ayunan penuh.'),
    problem:match('Cocokkan alat dengan besaran atau kejadian yang diamati.', ['Bandul','Sumber nada','Cermin'],['Frekuensi bunyi','Arah pantulan','Periode ayunan'],[2,0,1],'Membedakan tiga pengamatan','Tentukan apa yang diulang pada bandul dan apa yang berubah ketika cermin diputar.'),
    reason:'Gunakan satu catatan bandul, bunyi, atau cermin untuk menjelaskan penyesuaian yang kamu buat dan sebutkan keterbatasan alat model.',
  },
  M12: {
    title:'Air untuk Laboratorium', source:'Model partikel dan baki pengendapan, penyaringan serta penguapan',
    concept:choice('Saringan biasa cocok memisahkan apa dari air?', ['Partikel tersuspensi lebih besar dari pori','Garam yang sudah larut sempurna','Semua molekul air'],0,'Ukuran partikel dan penyaringan','Bayangkan apa yang tertahan di pori saringan.'),
    data:choice('Contoh uji penguapan 20 mL larutan menghasilkan 2 g kristal kering. Hasil mana yang langsung terukur?', ['Kemurnian kristal 100%','Massa kristal tersisa 2 g','Massa air menguap 20 g pasti'],1,'Membedakan pengukuran dan asumsi','Gunakan angka dan satuan yang disebut sebagai hasil pengujian.'),
    problem:match('Cocokkan tujuan dengan metode utama.', ['Memisahkan padatan tersuspensi dengan pori','Membiarkan partikel berat turun','Mengambil kristal terlarut dari larutan'],['Penguapan','Pengendapan','Penyaringan'],[2,1,0],'Memilih metode sesuai tujuan','Perhatikan perbedaan laju turun, ukuran partikel, dan pelarut yang menguap.'),
    reason:'Bandingkan hasil dua sampelmu. Jelaskan mengapa metode pilihanmu cocok dengan tujuan dan mengapa hasil jernih belum membuktikan air aman diminum.',
  },
  M13: {
    title:'Pesan dari Geopark', source:'Model lapisan Bumi, lempeng dan rute latihan titik kumpul',
    concept:choice('Pada jenis batas apa dua lempeng saling menjauh?', ['Konvergen','Divergen','Transform'],1,'Gerak relatif lempeng','Bayangkan dua panah bergerak menjauhi batas.'),
    data:choice('Dalam latihan, A ditandai tertutup, B terbuka menuju titik kumpul, dan C berada di bawah tebing. Rute mana sesuai kondisi latihan?', ['B','A','C'],0,'Membaca status dan tujuan jalur','Periksa jalur yang terbuka serta tujuan akhirnya.'),
    problem:order('Urutkan tindakan pada simulasi peta Geopark.', ['Baca kondisi jalur dan penanda','Menuju titik kumpul yang ditunjukkan','Pilih jalur terbuka yang menuju titik kumpul'],[0,2,1],'Menentukan rute dari kondisi model','Pilihan rute mengikuti tanda yang masih berlaku.'),
    reason:'Sebutkan satu hasil pengamatan lempeng dan satu penanda yang memengaruhi pilihan jalur latihan. Jelaskan batas model untuk perkiraan gempa nyata.',
  },
  M14: {
    title:'Kebun Percobaan', source:'Kartu kebutuhan tanaman, percobaan petak A/B dan jurnal tinggi',
    concept:choice('Untuk menguji pengaruh jumlah air, apa yang dijaga sama antarkelompok?', ['Jumlah air','Jenis benih dan kondisi cahaya','Tinggi hasil akhir'],1,'Kontrol uji pertumbuhan','Jaga faktor selain jumlah air sejauh mungkin tetap sama.'),
    data:choice('Pada hari keenam, tinggi kelompok A adalah 8, 7, dan 9 cm. Berapa rata-ratanya?', ['24 cm','9 cm','8 cm'],2,'Rata-rata tinggi tanaman','Jumlahkan ketiga tinggi lalu bagi tiga.'),
    problem:order('Urutkan cara menguji pengaruh dosis air pada model Kebun.', ['Berikan dosis air sesuai rencana dan ukur','Tanam benih sejenis dalam dua kelompok','Bandingkan pertumbuhan pada hari yang sama'],[1,0,2],'Menyamakan waktu pengukuran','Samakan setup awal dan waktu bandingkan hasil.'),
    reason:'Pilih hari pengamatan dan bandingkan tinggi kedua kelompok. Jelaskan apakah hasil mendukung peran jumlah air pada kondisi yang diuji.',
  },
  M15: {
    title:'Pusat Kendali Tubuh', source:'Meja sinyal saraf, diagram reproduksi dan simulasi suhu',
    concept:choice('Apa arti pengaturan suhu tubuh pada model homeostasis?', ['Suhu inti mengikuti udara persis','Tubuh selalu berhenti merespons','Tubuh merespons agar suhu inti tetap dalam rentang'],2,'Makna homeostasis','Pikirkan respons yang melawan perubahan suhu.'),
    data:choice('Dalam model, suhu inti kembali dari 37,6 °C ke 37,2 °C setelah respons. Berapa perubahan suhu?', ['Turun 0,4 °C','Naik 0,4 °C','Turun 1,4 °C'],0,'Membaca arah perubahan suhu','Bandingkan nilai sesudah respons dengan nilai sebelumnya.'),
    problem:match('Cocokkan bagian model dengan fungsi.', ['Otak','Ovarium','Kelenjar keringat'],['Menghasilkan keringat','Memproses sinyal dalam jalur sadar','Tempat sel telur berkembang dan dilepaskan'],[1,2,0],'Struktur dan fungsi antarepisode','Bandingkan peran koordinasi, reproduksi, dan pengaturan suhu.'),
    reason:'Gunakan dua episode untuk menjelaskan bagaimana tubuh memiliki struktur berbeda untuk fungsi berbeda. Sebutkan satu batas salah satu model.',
  },
  'M15-E1': {
    title:'Jalur Sinyal Saraf', source:'Model lampu, retina dan jalur respons sadar',
    concept:choice('Bagian mana menerima rangsang cahaya pada model?', ['Otot tangan','Retina','Saraf motorik'],1,'Penerima rangsang cahaya','Cahaya diterima sebelum sinyal diteruskan ke otak.'),
    data:choice('Pada urutan retina → saraf sensorik → otak → saraf motorik → otot, bagian apa yang tercatat tepat sebelum otot?', ['Retina','Saraf sensorik','Saraf motorik'],2,'Membaca urutan sinyal keluar','Lacak sinyal setelah diproses otak.'),
    problem:order('Urutkan tiga titik utama respons sadar pada model.', ['Retina','Otot','Otak'],[0,2,1],'Alur rangsang ke gerak','Mulai dari rangsang cahaya dan akhiri dengan gerak otot.'),
    reason:'Gunakan catatan urutanmu untuk menjelaskan dari mana sinyal dimulai dan bagaimana respons tangan muncul. Sebutkan satu penyederhanaan jalur.',
  },
  'M15-E2': {
    title:'Struktur dan Fungsi Reproduksi', source:'Diagram rute dan kartu fungsi organ pada model koordinasi tubuh',
    concept:choice('Di organ mana embrio dapat berkembang selama kehamilan?', ['Uterus','Ovarium','Oviduk'],0,'Fungsi uterus','Bedakan tempat perkembangan embrio dari tempat pembentukan atau perjalanan sel telur.'),
    data:choice('Diagram menunjukkan sel telur dilepas dari ovarium dan bergerak menuju uterus melalui oviduk. Apa yang ditunjukkan oviduk?', ['Tempat pembentukan sel telur','Jalur antara ovarium dan uterus','Organ tempat pembentukan urine'],1,'Membaca label diagram','Ikuti rute pada diagram, mulai dari ovarium.'),
    problem:match('Cocokkan bagian dengan fungsi pada diagram.', ['Testis','Ovarium','Uterus'],['Tempat sel telur berkembang dan dilepaskan','Tempat perkembangan embrio','Menghasilkan sel sperma'],[2,0,1],'Membedakan tiga fungsi organ','Bedakan produksi sel dari tempat embrio berkembang.'),
    reason:'Bandingkan dua pasangan struktur dan fungsi yang kamu amati. Jelaskan satu hal yang tidak dapat diketahui dari diagram sederhana.',
  },
  'M15-E3': {
    title:'Pengaturan Suhu Tubuh', source:'Tabel kondisi netral, hangat dan dingin pada simulasi suhu',
    concept:choice('Respons apa yang membantu tubuh melepas panas saat gerah?', ['Keringat yang menguap','Menggigil','Menghentikan pelepasan panas'],0,'Pelepasan panas melalui penguapan','Perhatikan apa yang terjadi pada keringat ketika airnya menguap.'),
    data:choice('Contoh hasil kondisi dingin menunjukkan suhu inti berubah dari 36,4 °C menjadi 36,8 °C setelah respons. Apa perubahannya?', ['Turun 0,4 °C','Naik 0,4 °C','Tetap'],1,'Membaca hasil sebelum dan sesudah respons','Kurangi nilai awal dari nilai sesudah respons.'),
    problem:match('Cocokkan keadaan model dengan respons yang sesuai.', ['Terlalu hangat','Terlalu dingin','Netral'],['Menggigil','Tidak memerlukan respons kuat','Berkeringat'],[2,0,1],'Memilih respons homeostasis','Bedakan menambah panas tubuh dan membantu pelepasannya.'),
    reason:'Bandingkan satu pasangan nilai suhu dari catatanmu. Jelaskan bagaimana respons mengubah arah suhu dan mengapa model tidak dipakai untuk diagnosis.',
  },
  M16: {
    title:'Tekanan dan Penerapannya', source:'Catatan ROV, alat hidraulik, pijakan Rimba dan ponton',
    concept:choice('Pada permukaan datar dan gaya tetap, bagaimana tekanan rata-rata berubah bila luas kontak bertambah?', ['Naik','Turun','Tetap'],1,'Tekanan sebagai gaya per luas','Bayangkan gaya yang sama tersebar pada bidang lebih luas.'),
    data:choice('Penopang A menghasilkan 10 kPa dan B menghasilkan 5 kPa. Berapa tekanan B dibandingkan A?', ['Setengah','Dua kali','Sama'],0,'Membandingkan tekanan padat','Bagi 5 kPa dengan 10 kPa.'),
    problem:match('Cocokkan peralatan dengan faktor utama pengujiannya.', ['Sensor ROV','Penopang pijakan','Neraca kubus terendam'],['Luas kontak','Volume yang terendam','Kedalaman sensor'],[2,0,1],'Memilih variabel pada tiga model','Periksa apa yang diubah pada tiap alat saat pengukuran.'),
    reason:'Bandingkan bukti dari dua episode tekanan. Jelaskan bagaimana satu pengukuran membantu memilih alat atau rancangan yang sesuai.',
  },
  'M16-E1': {
    title:'Ekspedisi Tekanan Bawah Air', source:'Sensor ROV dan titik pengukuran kedalaman Pesisir',
    concept:choice('Pada model air tenang yang sama, apa yang terjadi pada tekanan tambahan ketika sensor makin dalam?', ['Meningkat','Menurun','Selalu nol'],0,'Tekanan hidrostatik dan kedalaman','Bayangkan kolom air di atas sensor.'),
    data:choice('Pada dua lokasi dengan kedalaman sensor 4 m dan air yang sama, lokasi A mengukur 41 kPa. Berapakah bacaan lokasi B dalam model?', ['0 kPa','41 kPa','82 kPa'],1,'Membandingkan kedalaman yang sama','Dalam model ini tekanan tambahan bergantung pada kedalaman, bukan lokasi mendatar.'),
    problem:order('Urutkan kerja sebelum dan saat mencatat data tekanan.', ['Catat bacaan ketika sensor stabil','Bawa sensor ke kedalaman sasaran','Periksa dan nolkan sensor di permukaan'],[2,1,0],'Penentuan acuan sensor','Acuan pengukuran ditetapkan sebelum pengamatan di bawah air.'),
    reason:'Gunakan dua bacaan ROV untuk menjelaskan hubungan kedalaman dan tekanan tambahan. Sebutkan apa arti acuan nol dalam catatanmu.',
  },
  'M16-E2': {
    title:'Lift Hidraulik Pos Riset', source:'Tabel gaya, perpindahan dan usaha alat hidraulik virtual',
    concept:choice('Bila luas piston keluaran membesar pada model ideal, apa yang sering ditukar dengan gaya masuk lebih kecil?', ['Jarak gerak masuk lebih panjang','Beban hilang','Tekanan selalu nol'],0,'Pertukaran gaya dan perpindahan','Volume cairan yang dipindahkan membuat gerak kedua piston berbeda.'),
    data:choice('Calon modul mencatat gaya 45 N dan gerak masuk 11 cm. Batas latihan 50 N dan 12 cm. Bagaimana hasilnya?', ['Hanya batas gaya terpenuhi','Keduanya terpenuhi','Keduanya terlampaui'],1,'Memeriksa dua kendala sekaligus','Bandingkan setiap angka dengan batas pada satuannya.'),
    problem:order('Susun cara memilih modul hidraulik.', ['Bandingkan gaya dan gerak setiap modul','Ukur modul pada beban yang sama','Pilih modul yang memenuhi batas gaya dan jarak'],[1,0,2],'Keputusan berdasarkan dua ukuran','Kumpulkan dua ukuran sebelum memilih.'),
    reason:'Jelaskan pilihan modulmu dari angka gaya dan jarak. Sebutkan satu asumsi yang membedakan alat ideal dari alat nyata.',
  },
  'M16-E3': {
    title:'Pijakan Aman Pos Rimba', source:'Maket gaya 400 N, penopang dan gerbang uji',
    concept:choice('Berapa perubahan tekanan jika luas kontak digandakan pada gaya yang sama?', ['Dua kali','Tetap','Menjadi setengah'],2,'Luas kontak dan tekanan','Gunakan tekanan = gaya ÷ luas.'),
    data:choice('Penopang mencatat 400 N pada luas 0,08 m². Berapa tekanan rata-ratanya?', ['5 kPa','0,5 kPa','50 kPa'],0,'Menghitung dan mengubah satuan tekanan','Bagi 400 N dengan luas dalam m² lalu ubah Pa ke kPa.'),
    problem:match('Cocokkan catatan penopang dengan kondisi pada batas 6 kPa dan lebar 30 cm.', ['10 kPa dan 20 cm','5 kPa dan 20 cm','2,5 kPa dan 40 cm'],['Memenuhi keduanya','Melebihi batas lebar','Melebihi batas tekanan'],[2,0,1],'Membaca batas tekanan dan lebar','Periksa satu batas untuk tiap angka.'),
    reason:'Jelaskan pilihan penopang dari angka tekanan dan lebar hasil ujimu. Sebutkan mengapa batas maket tidak langsung berlaku pada tanah nyata.',
  },
  'M16-E4': {
    title:'Ponton Pengangkut Peralatan', source:'Neraca gaya apung, uji kapasitas ponton dan catatan pengiriman',
    concept:choice('Mengapa neraca pegas membaca lebih kecil ketika kubus tercelup sebagian?', ['Berat benda menghilang','Air memberi gaya ke atas','Massa benda bertambah'],1,'Gaya apung dan pembacaan neraca','Bedakan berat dari tarikan tali saat air ikut menopang.'),
    data:choice('Neraca membaca 20 N di udara dan 15 N saat tercelup sebagian. Berapa gaya apung model?', ['35 N','15 N','5 N'],2,'Selisih bacaan untuk gaya apung','Kurangi bacaan saat tercelup dari bacaan di udara.'),
    problem:match('Cocokkan modul dengan kendala pengangkutan latihan.', ['A, 20 L dan 0,8 m','B, 30 L dan 1,0 m','C, 40 L dan 1,4 m'],['Muatan terlayani dengan cadangan dan lebar sesuai','Cadangan apung habis','Terlalu lebar untuk gerbang latihan'],[1,0,2],'Cadangan apung dan lebar jalur','Pilih lebih dari 20 L dan periksa batas lebar jalur 1,2 m.'),
    reason:'Gunakan satu bacaan neraca dan satu ukuran ponton untuk menjelaskan pilihan pengangkutan. Sebutkan kondisi lapangan yang tidak dimodelkan.',
  },
  M17: {
    title:'Bengkel dan Energi', source:'Uji lampu, modul derek dan tabel neraca energi pos',
    concept:choice('Apa syarat arus dapat mengalir melalui lampu dan sumber pada model sederhana?', ['Lintasan tertutup','Kabel terputus','Tegangan nol'],0,'Jalur rangkaian tertutup','Ikuti kabel dari sumber melewati lampu lalu kembali ke sumber.'),
    data:choice('Pos memakai daya tetap 4 W selama satu jam. Berapa energi yang dipakai?', ['0,25 Wh','4 Wh','8 Wh'],1,'Membedakan daya dan energi','Kalikan daya dengan waktu dalam jam.'),
    problem:match('Cocokkan gejala dengan pemeriksaan model yang sesuai.', ['Lampu tetap mati pada 3 V','Derek gagal mengangkat klip','Baterai turun pada interval tertentu'],['Bandingkan daya beban dengan sumber','Periksa sambungan rangkaian lampu','Bandingkan bahan dan modul pada arus tetap'],[1,2,0],'Memilih bukti untuk diagnosis','Tiap gejala perlu bukti mekanisme yang berbeda.'),
    reason:'Pilih dua episode Bengkel. Hubungkan masing-masing keputusanmu dengan catatan uji dan jelaskan mengapa hasilnya berlaku untuk model.',
  },
  'M17-E1': {
    title:'Nyalakan Lampu Pos Riset', source:'Alat kontinuitas dan hasil uji lampu virtual 3 V',
    concept:choice('Apa pengaruh celah pada satu kabel dalam jalur tunggal model?', ['Arus meningkat dua kali','Jalur terputus sehingga lampu tidak dialiri arus','Sumber berubah menjadi magnet'],1,'Kontinuitas rangkaian','Jalur harus dapat ditelusuri kembali ke sumber.'),
    data:choice('Uji sebelum dan sesudah sama-sama menunjukkan sumber 3 V. Lampu menyala setelah kabel diperbaiki. Apa bukti yang mendukung perbaikan?', ['Tegangan sumber meningkat','Lampu menyala setelah lintasan tersambung','Tidak ada perubahan yang dicatat'],1,'Membandingkan hasil sebelum dan sesudah','Cari besaran yang tetap dan hasil yang berubah.'),
    problem:order('Susun pemeriksaan kabel di alat virtual.', ['Periksa kontinuitas dan perbaiki celah pada panel','Hubungkan kembali sumber, lalu uji nyala','Buka sakelar dan lepaskan sumber'],[2,0,1],'Alur pemeriksaan rangkaian virtual','Lakukan pemeriksaan kontinuitas setelah sumber dilepas.'),
    reason:'Jelaskan bagian rangkaian yang kamu perbaiki dan buktinya. Sebutkan mengapa latihan 3 V ini terbatas pada model virtual.',
  },
  'M17-E2': {
    title:'Derek Elektromagnet', source:'Uji bahan, tabel jumlah lilitan dan catatan pengangkutan klip',
    concept:choice('Untuk menguji pengaruh jumlah lilitan pada model, apa yang harus dijaga tetap?', ['Jumlah lilitan','Arus dan inti yang dipakai','Jumlah klip yang berhasil terangkat'],1,'Uji lilitan pada arus tetap','Bedakan faktor uji, kondisi tetap dan hasil.'),
    data:choice('Modul A mengangkat 2 klip per perjalanan dan B 3 klip. Jika hendak memindahkan 6 klip, berapa perjalanan diperlukan dengan B?', ['Dua','Tiga','Enam'],0,'Menggunakan kapasitas dalam keputusan','Bagi total klip dengan kapasitas per perjalanan.'),
    problem:order('Urutkan pengangkutan klip dalam simulasi derek.', ['Angkat dan pindahkan klip','Matikan magnet saat sampai di penampung','Nyalakan magnet dekat klip'],[2,0,1],'Urutan penggunaan elektromagnet','Gunakan medan untuk mengambil klip dan matikan untuk melepasnya.'),
    reason:'Bandingkan dua hasil modul dari tabelmu. Jelaskan pilihan modul dan mengapa jumlah klip tidak sendirinya mengukur pemakaian energi.',
  },
  'M17-E3': {
    title:'Energi untuk Pos Riset', source:'Tabel daya panel surya, turbin dan neraca baterai per interval',
    concept:choice('Apa fungsi baterai ketika daya sumber lebih kecil dari daya beban?', ['Menjadi penyimpan energi yang dapat memasok kekurangan','Mengubah seluruh beban menjadi nol','Menambah energi tanpa batas'],0,'Fungsi penyimpan energi','Lacak apa yang terjadi pada cadangan ketika sumber tidak cukup.'),
    data:choice('Mendung menghasilkan 2 W dan beban tetap 4 W selama 1 jam. Berapa kekurangan energi pada interval itu?', ['6 Wh','4 Wh','2 Wh'],2,'Menghitung defisit energi','Kurangi daya sumber dari daya beban, kemudian kalikan lama interval.'),
    problem:match('Cocokkan kondisi dengan hasil daya pada tabel model.', ['Surya terang','Surya malam tanpa pencahayaan lain','Angin cukup'],['0 W','5 W','6 W'],[2,0,1],'Membaca daya tiap kondisi','Periksa sumber dan kondisi sebelum membaca angka.'),
    reason:'Pilih satu interval yang kamu catat. Jelaskan perubahan baterai dari perbandingan daya sumber dan beban serta satu batas simulator.',
  },
  M18: {
    title:'Misteri Bengkel Berkarat', source:'Demonstrasi tanda reaksi dan uji dua kupon besi',
    concept:choice('Apa penjelasan yang didukung untuk terbentuknya karat pada besi basah di model?', ['Besi bereaksi dengan oksigen dalam kondisi berair','Warna berubah karena massa besi bertambah oleh cahaya','Tidak ada zat baru dalam proses'],0,'Korosi sebagai reaksi kimia','Kaitkan kondisi berair dan oksigen dengan bahan baru.'),
    data:choice('Dalam contoh, kartu A menunjukkan 4 bercak baru dan B 10 bercak pada selang sama. Berapa selisih jumlah bercak?', ['14','6','2'],1,'Membandingkan hasil pada lama uji sama','Kurangi jumlah kecil dari jumlah besar.'),
    problem:order('Urutkan pengujian pengaruh satu kondisi pada korosi.', ['Samakan dua kupon dan tetapkan satu faktor berbeda','Bandingkan laju yang terukur','Uji dengan durasi sama dan catat hasil'],[0,2,1],'Rancangan uji satu faktor','Tetapkan kondisi dan interval sebelum mengamati.'),
    reason:'Gunakan dua hasil kupon untuk menjelaskan pengaruh kondisi yang kamu ubah. Sebutkan satu keadaan yang belum diperiksa.',
  },
  M19: {
    title:'Benih dan Fermentasi', source:'Model peluang warna bunga dan pembanding adonan dengan atau tanpa ragi',
    concept:choice('Apa arti peluang 25% untuk satu warna bunga pada model?', ['Setiap empat benih pasti menghasilkan tepat satu warna itu','Setiap keturunan model memiliki peluang satu dari empat untuk warna itu','Warna itu muncul hanya setelah benih tumbuh empat hari'],1,'Peluang dan sampel kecil','Peluang tidak menjamin hasil tetap untuk kelompok kecil.'),
    data:choice('Volume adonan dengan ragi berubah dari 100 mL menjadi 133 mL. Berapa kenaikannya?', ['33 mL','133 mL','233 mL'],0,'Membaca perubahan volume','Kurangi volume sebelum uji dari volume sesudah uji.'),
    problem:order('Urutkan uji kontribusi ragi pada pengembangan adonan.', ['Siapkan dua adonan setara dengan dan tanpa ragi','Bandingkan perubahan volume pada waktu yang sama','Jalankan model dan catat volume awal serta akhir'],[0,2,1],'Rancangan pembanding fermentasi','Pertahankan faktor selain ragi agar kedua perlakuan dapat dibandingkan.'),
    reason:'Gunakan satu data benih dan satu data adonan dari catatanmu. Jelaskan bedanya peluang hasil keturunan dan hasil dari pembandingan dua perlakuan.',
  },
  M20: {
    title:'Pulihkan Wilayah Jelajah', source:'Meja audit lintas wilayah dan laporan pemulihan',
    concept:choice('Mengapa proyek menyimpan hasil simulasi tanpa tindakan?',
      ['Untuk menjadi pembanding pengaruh tindakan','Untuk menambah jumlah tindakan','Untuk mengganti data awal lapangan'],0,
      'Fungsi pembanding','Pikirkan perubahan yang bisa terjadi meski kelompok belum melakukan tindakan.'),
    data:choice('Dalam contoh, sampah tanpa tindakan mencapai 1.000 g, sedangkan dengan pemilahan tersisa 200 g. Berapa selisih keduanya?',
      ['1.200 g','1.000 g','800 g'],2,
      'Membandingkan indikator pada akhir interval','Kurangi kedua hasil pada waktu akhir yang sama.'),
    problem:order('Susun langkah untuk menilai dua tindakan pemulihan.',
      ['Bandingkan hasil akhir dengan hasil tanpa tindakan','Audit kondisi awal','Jalankan dua tindakan dan catat indikator'],[1,2,0],
      'Audit, tindakan, dan evaluasi','Gunakan kondisi awal sebelum menjalankan rencana.'),
    reason:'Pilih salah satu indikator yang kamu ukur. Sebutkan nilai awal, hasil akhir atau pembandingnya, lalu jelaskan satu batas penggunaan hasil model di wilayah nyata.',
  },
} as const satisfies Record<string, AssessmentSpec>;

export type AssessmentId = keyof typeof assessmentBank;
export const assessmentIds = Object.keys(assessmentBank) as AssessmentId[];
export function isAssessmentId(id: string): id is AssessmentId {
  return Object.hasOwn(assessmentBank,id);
}
