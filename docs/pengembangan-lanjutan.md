# Pengembangan setelah Tahap 20

Usulan berikut dapat dipilih sesudah uji kelas. Urutan mempertimbangkan dampak ke siswa, ketergantungan teknis, dan cara memeriksa hasilnya.

| Prioritas | Pengembangan | Hasil yang dituju dan kriteria penerimaan |
| --- | --- | --- |
| 1 | Pilot di kelas VII, VIII dan IX | Guru mencoba satu episode per kelas pada IFP sekolah, HP Android dan laptop Windows. Catat salah ketuk, ukuran tulisan dari baris belakang, gangguan koneksi dan waktu tugas. Ulangi pengiriman LAN setelah koneksi terputus dan cocokkan jumlah bukti pada kedua perangkat. |
| 2 | Telaah materi dan aksesibilitas instrumen | Guru IPA meninjau satuan, batas model dan pertanyaan di 44 misi. Uji pengenalan alat dengan tampilan monokrom, pembesaran, sentuhan dan keyboard. Siswa harus dapat membedakan pengamatan visual, data ukur, dan kesimpulan. |
| 3 | Dunia terbuka dan performa di perangkat sekolah | Uji perjalanan Kota → Sungai → Pesisir sambil mencatat waktu muat, memori dan waktu bingkai persentil ke-95 pada HP sasaran. Prioritaskan aset jarak dekat di sekitar pemain, siluet penanda dari jauh, lalu ukur ulang rute, tabrakan dan keterbacaan. |
| 4 | Inspeksi 3D alat dari berbagai sisi | Mulai dari corong dan kupon besi. Pemain memutar serta memperbesar model, lalu kembali ke percobaan dengan pengaturan dan catatan yang sama. Bandingkan keterbacaan alat terhadap foto detail saat ini. |
| 5 | EXE Windows | Nilai kebutuhan sekolah yang membatasi instalasi Node.js. Prototipe harus berjalan sebagai pengguna biasa di Windows bersih, membuka versi yang tepat dan memulihkan cadangan siswa. Hitung biaya penandatanganan dan pembaruan. |
| 6 | PWA untuk perangkat per siswa | Uji pemasangan, mulai ulang saat luring, pembaruan aset tanpa mencampur versi, dan pemulihan progres setelah pembaruan. Pertahankan ekspor berkas sebagai jalur pindah perangkat. |
| 7 | Paket bahan ajar Canva | Mulai dengan lembar baca hasil filtrasi dan kupon besi. Guru memeriksa sumber gambar, legenda, satuan dan kemudahan cetak. Paket pendamping dapat digunakan bersama game luring. |
| 8 | Rover eksplorasi darat | Prototipe lintasan batuan Geopark dengan zona kerja yang jelas. Uji kendali sentuh, rem, kembali ke pos dan pemulihan ketika koneksi input terputus. Rekaman ilmiah memerlukan pengamatan eksplisit. |
| 9 | Multiplayer kooperatif di LAN | Prototipe satu kelompok dengan peran pengamat dan pencatat. Uji dua perangkat menulis bersamaan, salah satu putus lalu tersambung lagi, dan satu bukti serta hadiah per penyelesaian. |

Guru dapat memakai lembar audit Tahap 20 untuk memilih kegiatan pilot dan memberi catatan per misi. [Matriks dan bukti](https://github.com/yudika-web/game-jelajah-sains/blob/tahap-20/docs/tahap-20.md)

## Evaluasi setelah Bab IV

- Uji tombol Misi, panduan otomatis dan perpindahan orientasi saat bermain di HP Android serta Safari iPhone. Ukur keterbacaan halaman misi saat ukuran teks sistem diperbesar.
- Catat keberhasilan pemain baru saat berpindah pengait EVA, membagi daya selama fase bayangan, dan memulihkan Orbita-0. Bandingkan waktu reaksi standar dengan opsi durasi lebih panjang.
- Uji pemulihan empat suar dari cadangan lintas perangkat dan perpindahan antara sesi kelas dan profil petualangan.

## Tahap 28 · Performa HP

Pada HP dengan layar sentuh kecil, **Grafis ringan** aktif saat pertama kali bermain. Game menyesuaikan resolusi dunia 3D dengan waktu penggambaran. Teks panel dan ukuran tombol tetap mengikuti layar. Panel Misi dan Pusat Misi menghentikan penggambaran dunia di belakangnya saat tampilan stabil. Panel eksperimen tetap dapat menjalankan simulasi.

Pilih **Pengaturan → Hemat baterai** untuk membatasi penggambaran dunia hingga 30 FPS saat menjelajah. Opsi ini awalnya mati. Pengaturan grafis dan baterai tersimpan di browser secara terpisah dari progres misi.

## Tahap 29 · Lingkungan dan galeri alat 3D

Buka **Pusat Misi → Galeri alat 3D**. Pilih satu dari sembilan model, seret untuk mengamati dari sisi lain, lalu gunakan tombol + dan − untuk mengubah perbesaran. Tombol **Awal** mengembalikan sudut pandang. Menutup galeri membawa pemain kembali ke panel semula. Pengamatan yang dihitung sebagai bukti tetap dilakukan di lokasi misi.

Delapan wilayah mendapat detail lingkungan. Kamera saat tiba di Sungai, Pesisir, dan Antariksa menghadap melewati penghalang di dekat pemain. Model alat dan dekorasi memakai geometri gabungan agar tetap ringan di HP.

## Tahap 30 · Animasi karakter, NPC, dan interaksi

Saat tombol **Sapa** muncul, ketuk atau tekan **E** untuk melambaikan tangan. Warga yang disapa menoleh dan membalas sebentar. Dekati warga untuk berbicara atau gunakan Peta. Tindakan pada objek dan misi tetap mendapat prioritas.

Langkah kaki mengikuti perpindahan pemain. Karakter mencondongkan tubuh saat berbelok, melihat buku saat membaca, dan menggerakkan tangan saat memeriksa sampel atau menyiram tanaman. Pengaturan **Kurangi gerakan kamera & animasi** tetap tersedia.

Buka **Pengaturan → Galeri karakter** untuk memutar, menjeda, atau memperlambat sembilan gerakan pada sebelas karakter. Pada layar kecil, pilih sisi yang ingin dilihat di bawah model.

## Tahap 31 · Cuaca dan siklus siang-malam

Satu hari berlangsung delapan menit selama penjelajahan di permukaan. Langit berubah dari cerah menjadi berawan, hujan, lalu berkabut. Lampu jalan dan lentera di sekolah serta gerbang Rimba menyala saat hari mulai gelap.

Buka **Pengaturan → Suasana jelajah** untuk memilih waktu dan cuaca secara terpisah. Pilih **Otomatis** dan **Dinamis** untuk kembali mengikuti siklus. Tampilan alat saat diperiksa memakai cahaya netral. Cuaca tidak mengubah simulasi sains, hasil pengukuran, atau progres misi.

## Tahap 32 · Patroli di dunia terbuka

Pilih **Jelajah bebas → Mulai patroli** di Atlas. Drone Prisma berpatroli di Kota Sains, Sulur Spora menjaga Kebun Kehidupan, dan Kumbang Kristal menerjang di Bengkel. Karakter berjalan ke lokasi di wilayah yang sedang dimainkan. Gunakan **Lacak** untuk menemukan lawan lagi.

Hindari tanda merah atau aktifkan **Perisai**. Ketika inti terbuka, gunakan **Pulsa**. Atlas mencatat wilayah yang berhasil diamankan dan pemain dapat mengulangi patroli. Pertarungan tidak dimulai dalam sesi kelas atau ketika menjalankan misi sains.

## Tahap 33 · Level dan perlengkapan penjelajah

Buka **Pusat Misi → Profil penjelajah** untuk memeriksa level 1–10, merakit modul pendamping, dan mengaktifkan kemampuan. Pilih **Buka rute** untuk mencari bahan yang kurang. Kemenangan pertama di setiap wilayah memberi 100 XP Ekspedisi, dua paduan, dan satu bahan khas. Kemenangan yang sudah tercatat pada Tahap 32 ikut dihitung.

Pemain bisa mengganti satu modul dan satu kemampuan sebelum patroli. Mulai level 5, waktu untuk membalas bertambah 0,1 detik per level. Efek modul dan kemampuan untuk Penjaga Kanopi dijelaskan pada Tahap 42. XP pelajaran serta Koin Sains tetap terpisah.

## Tahap 34 · Kubah Pasang

Buka **Pusat Misi → A13** atau masuk dari Atlas saat berada di Pesisir. Jelajahi Gerbang Kerang dan Lentera Arus. Temukan mutiara ungu di setiap ruang dan kalahkan Rajapit dalam tiga fase untuk membuka **A14 · Nyanyian Karang**.

Pilih **Menu** untuk menjeda atau mengunjungi ulang ruangan. Aktifkan **Tanpa batas waktu** sebelum menghadapi Rajapit untuk berlatih menghindar. A13 memberi 150 XP Ekspedisi dan A14 memberi 75 XP saat pertama kali selesai.

## Tahap 35 · Resolusi HD dan zoom kamera

Di **Pengaturan → Tampilan dunia 3D**, pilih resolusi Otomatis, HD, atau Hemat. Di HP, ketuk **−** atau rapatkan dua jari untuk melihat sekeliling. Ketuk angka untuk kembali ke 1×. Di laptop, putar roda mouse. Panorama memberi pandangan paling luas. Saat memeriksa alat, kamera kembali sementara dari Luas atau Panorama ke jarak normal.

Tahap 21–35 selesai. Pengujian lapangan berikutnya dapat membandingkan ketajaman, kelancaran, dan pemakaian baterai dalam mode Otomatis dan HD pada iPhone serta Android fisik. Uji juga pemakaian lewat iframe situs sekolah dan sesi kelas dengan layar sentuh.

## Tahap 36 · Duel Drone Patroli

Buka **Pusat Misi → A01 · Penjaga Kebun Siaga**. Gerakkan penjelajah ke dok bundar di kebun, lalu pilih **Aktifkan dok**. Saat lingkaran merah muncul, keluar dari area itu sebelum bola energi jatuh. Serang inti hijau memakai Pulsa. Setelah ketiga inti padam, dekati dok dan tekan **Kalibrasi**.

Gunakan joystick dan tombol Hindar, Pulsa, Perisai di HP. Di laptop gunakan WASD atau panah, Spasi untuk Hindar, F untuk Pulsa atau dok, Q untuk Perisai, dan Esc untuk Jeda. Opsi waktu reaksi lebih panjang ada di Jeda. Progres Bab I yang sudah ada tetap berlaku.

## Tahap 37 · Drone mengejar dan panel pelindung

Di A01, hindari jalur merah sepanjang lintasan bola energi. Cobalah berdiri di balik panel biru sebelum drone mengunci sasaran. Saat garis bidik berubah biru, tunggu panel menyerap bola. Tekan Pulsa saat panel turun dan inti menyala hijau. Panel yang terkena serangan akan mati selama dua serangan berikutnya. Bersiaplah bergerak karena drone berpindah ke sisi lain.

Di Atlas, Drone Prisma dan Kumbang Kristal dapat memutari penghalang setelah melihat penjelajah. Sulur Spora tetap berakar dan melontarkan spora dengan lintasan tinggi. Menjauh dari tempat jatuhnya tetap penting.

## Tahap 38 · Serangan silang di kebun

Dalam duel A01, drone B bergabung setelah inti pertama padam. Pilih A atau B dengan mengetuk drone atau penandanya, tombol Target, atau T di laptop. Dua arah serangan perlu dihindari. Jika satu jalur masih merah, panel belum sepenuhnya melindungimu. Satu rentetan mengurangi maksimal satu hati.

Kamera secara otomatis mencakup pemain dan kedua drone. Buka Jeda dan pilih **Dekatkan kamera ke target pilihan** untuk memusatkan pandangan. Ketuk penanda di tepi layar untuk beralih ke drone di luar pandangan. Patroli Atlas masih menampilkan satu musuh per wilayah.

## Tahap 39 · Gerakan dan efek pertempuran

Di A01, amati sudut motor drone dan cincin di sekitar intinya. Saat motor terangkat dan cincin merah menyempit, bersiaplah menghindar. Setelah serangan gagal, inti terbuka dan cincin berubah hijau. Drone yang terkena Pulsa tersentak. Saat salah satu dari dua drone dinetralkan, ia turun dan menghilang. Drone terakhir mendarat di dok.

Dalam patroli Atlas, amati perubahan langkah Kumbang Kristal dan gerak kelopak Sulur Spora sebelum menyerang. Untuk mengurangi gerakan, buka **Pengaturan → Kurangi gerakan kamera & animasi**. Petunjuk warna, jalur serangan, dan kontrol tetap tersedia.

## Tahap 40 · Ekspedisi di Rimba 3D

Di **Pusat Misi → A02**, datangi tiga relai. Bandingkan balasan ping dari pos dan titian sebelum menyelaraskan antena. Bergerak dengan joystick atau WASD. Gunakan **Lacak** atau **R** untuk mengikuti rute hingga dekat objek. Gerakan manual membatalkan pelacakan. Buka **Info** untuk menjeda dan membaca kembali pengukuran.

Di **A03 → Ikuti cerita**, pilih jalur tanah atau kanopi. Cari radio atau jejak roda, hindari bola drone lalu balas dengan Pulsa. Setelah menemukan penjaga, perhatikan kedua pita angin dan posisi penjaga. Uji kipas dan amati arah kapsul. Sesudah tiga fase bos di arena, datangi konsol fisik untuk menurunkan jembatan.

Setiap langkah yang selesai menjadi titik simpan. Jika sudah tamat, pilih **Tinjau A02** atau **A03 → Lihat hasil · cerita → Ulangi cerita 3D**. Tinjauan tidak mengubah hasil pertama. Mode Kelas tetap dapat membuka misi IPA langsung.

## Tahap 41 · Penjaga Kanopi di titian Rimba

Untuk langsung berlatih, buka **Pusat Misi → A03 → Latih Penjaga Kanopi** dan pilih satu fase. Di jalur cerita dan mandiri, selesaikan percobaan angin untuk masuk arena. Gunakan joystick, WASD, panah, atau ketuk lantai titian. Saat butuh waktu lebih lama, buka **Jeda → Perpanjang waktu reaksi**.

1. **Lengan penyapu**. Tinggalkan bidang merah bergaris. Saat inti berubah hijau, gunakan Pulsa.
2. **Sulur dan kipas**. Masuk ke lingkaran kipas bercahaya dan aktifkan kipas saat sulur mereda. Kipas aktif berpindah ke sisi lain setiap putaran.
3. **Inti kanopi**. Hindari sapuan dan kapsul yang bergantian. Maju atau mundur setelah lingkaran muncul. Balas dengan Pulsa.

Tekan F untuk membalas, Q untuk Perisai dan P atau Esc untuk Jeda. Perisai menahan satu serangan lalu perlu satu putaran untuk terisi. Selesaikan dua balasan per fase. Jika hati habis, ulangi fase tersebut. Dalam cerita dan mode mandiri, progres disimpan di awal setiap fase baru. Latihan terpisah dari progres dan hadiah. Setelah memenangkan fase terakhir dalam cerita, datangi konsol untuk menurunkan jembatan.

## Tahap 42 · Kemampuan dan perlengkapan

Buka **Pusat Misi → A03 → Latih Penjaga Kanopi**, pilih satu fase lalu tekan **Bekal**. Coba kombinasi teknik, modul, dan kemampuan tanpa mengubah profil. Dalam cerita dan mode mandiri, **Simpan & pakai** memperbarui profil. Rakit modul dan periksa level di **Profil penjelajah**. Modul dan kemampuan juga membantu saat menghadapi drone di jalur cerita Rimba.

Tekan tombol teknik di layar atau **T** ketika lawan bersiap menyerang atau sedang menyerang.

- **Melesat** tersedia sekali per putaran. Arahkan joystick atau WASD untuk memilih arah. Tanpa input, pemain bergerak cepat ke arah aman. Lanjutkan berjalan jika kipas masih jauh.
- **Fokus** memperlambat waktu lawan selama tiga detik, sekali per fase.
- **Pusaran** membatalkan satu serangan per fase dan menambah satu detik untuk membalas. Gunakan sebelum mengaktifkan Perisai. Pemain tetap harus mendekati kipas di fase kedua.

Menyelesaikan cerita A03 membuka Pusaran, termasuk bagi pemain yang sudah menurunkan jembatan pada versi terdahulu. Mengulang cerita atau mengimpor cadangan profil yang sama mempertahankan satu hadiah dan 100 XP cerita. Latihan dan mode mandiri tidak membuka hadiah cerita.

## Tahap 43 · Penyeimbangan dan pengujian perangkat

Buka **Pengaturan → Tempo pertarungan 3D** untuk mengubah waktu peringatan dan balasan di patroli, A01 dan A03. Pilih Santai, Standar atau Tantangan. Tantangan mempersingkat waktu dasar sebesar 20%. Kecepatan pemain, bonus perlengkapan dan hadiah tetap sama. Sesudah kalah di A01 atau saat melawan Penjaga Kanopi, pemain bisa mengulang dengan tempo Santai tanpa mengganti preferensi utama.

**Pengaturan → Kinerja perangkat** menampilkan FPS, jeda P95, dan waktu muat awal. Laporan juga tersedia lewat Jeda di A01 dan saat melawan Penjaga Kanopi. Buka **Catatan uji & unduhan** untuk menyimpan JSON di perangkat. Suhu dan baterai diisi dari pengukuran terpisah jika tersedia.

## Rencana tahap berikutnya

Implementasi Tahap 21–43 telah tersedia. Verifikasi lapangan Tahap 43 masih terbuka. Jalankan skenario yang sama di Safari pada iPhone 13, Android dan laptop fisik. Bandingkan resolusi Otomatis dan HD selama 10 menit, catat FPS, suhu, baterai, waktu muat, dan penilaian kesulitan. [Panduan pengujian](https://github.com/yudika-web/game-jelajah-sains/blob/tahap-43/docs/tahap-43.md)

## Big Update 2.0 · Tahap 44 · Rimba Liar

Di layar awal atau Pusat Misi, pilih **Rimba Liar**. Ketuk **Peta** untuk pindah ke pos aman mana pun yang sudah terbuka. Kamu juga dapat berjalan menyusuri jalur W03. **Lacak** mengikuti jalur hingga musuh mendekat. Saat bertarung, gerakkan pemain dengan joystick, WASD atau ketuk tanah. Menjauhlah lebih dari 10 meter dari pusat wilayah musuh untuk mengakhiri pertempuran.

- **Lembah Kabut** dihuni Drone Prisma. Hindari garis bidik. Suarnya mempercepat pemulihan Hindar.
- **Ceruk Akar** dihuni Sulur Spora. Keluar dari lingkaran merah. Suarnya memperpanjang kesempatan membalas selama 0,6 detik.
- **Titian Batu** dihuni Kumbang Kristal. Hindari lintasan terjangan. Suarnya mempercepat pemulihan Perisai.
- **Reruntuhan Gema** dijaga Ratu Geoda setelah ketiga suar menyala. Balas dengan Pulsa ketika inti terbuka. Segera keluar dari lingkaran ungu karena Perisai tidak dapat menahan gema.

Setiap suar memberi 25 XP dan kemenangan atas Ratu Geoda memberi 75 XP pada penyelesaian pertama. Progres suar disimpan di profil. Mengulang setelah menang memulai perjalanan baru tanpa menghapus XP. Mode Kelas dan eksperimen tetap dapat diakses terpisah.

## Big Update 2.0 · Tahap 45 · Gua Kristal

Layar awal menempatkan kontrol di samping pengantar pada jendela laptop. Pada HP tegak, kontrol berada di bawah judul. Pilih **Gua Kristal** di layar awal atau Pusat Misi.

Pilih gerbang **Azur** atau **Kecubung**. Gerakkan pemain dengan WASD atau joystick. Ketuk nomor cermin agar pemain berjalan mendekat. Gunakan tombol **Putar** atau F untuk mengubah arah sinar. Setiap putaran dan perpindahan ruang disimpan di profil. Gunakan **Simpang** untuk berpindah cabang.

Satu cabang yang menyala membuka **Jantung Surya**. Azur dan Kecubung bernilai masing-masing 50 XP. Jantung Surya bernilai 100 XP. Ruang yang telah selesai bisa dicoba kembali melalui **Jeda → Latih ulang**. Latihan tidak mengubah progres dan XP.

## Big Update 2.0 · Tahap 46 · Bos Wilayah

Mulai dari **Bos Wilayah** di layar awal atau Pusat Misi. Tiga arena dapat dipilih sejak awal. Setiap bos memiliki tiga fase. Setiap fase yang diselesaikan pertama kali memberi 50 XP Ekspedisi. Progres disimpan terpisah per bos. Jika kalah atau keluar sebelum menuntaskan fase, pemain dapat mencoba lagi dari awal fase tersebut.

| Bos | Wilayah | Cara menghindar |
| --- | --- | --- |
| Ratu Duri | Kebun Kehidupan | Keluar dari lingkaran spora dan bergerak melintasi jalur akar |
| Pari Badai | Pesisir | Cari celah dan bertahan di sana sampai ombak lewat |
| Elang Dinamo | Bengkel dan Energi | Bergerak ke samping atau diagonal untuk keluar dari kisi laser |

Gunakan joystick, ketuk arena, atau tekan WASD. Tombol **Hindar** (Spasi) tersedia sekali saat peringatan muncul. Tanpa input arah, tombol ini mencoba mencari tempat aman. Balas dengan **Pulsa** (F) setelah inti berubah hijau. Dua balasan menyelesaikan satu fase. Tempo dapat diatur di menu Bos Wilayah. Setelah kalah, pilih **Ulangi · Santai** untuk memperpanjang waktu reaksi.

## Big Update 2.0 · Tahap 47 · Pohon kemampuan

Buka **Pusat Misi → Pohon kemampuan** atau gunakan pintasan dari Profil penjelajah dan menu Bos Wilayah. Pilih kemampuan untuk melihat efeknya. **Ambil jalur** mengaktifkan semua tingkat sebelumnya dalam cabang yang sama. **Lepas** juga mengembalikan poin dari semua tingkat di bawah pilihan tersebut.

| Cabang | Tingkat 1 | Tingkat 2 | Tingkat 3 |
| --- | --- | --- | --- |
| Gesit | Peringatan +0,5 detik | Dua Hindar saat melawan bos, jeda Hindar berkurang 35% di Rimba | Pulihkan 1 hati saat menghindar dalam keadaan terluka |
| Penjaga | Tambah 1 hati | Pulihkan 1 hati saat membalas dalam keadaan terluka | Tahan satu serangan otomatis |
| Pemburu | Waktu balas +0,7 detik | Zona bahaya bos menyempit, jangkauan Pulsa di Rimba +2 satuan | Hindari tanpa perisai lalu tekan Pulsa dalam 1,2 detik sejak inti terbuka untuk memecahkan 2 inti |

Tiap pemulihan dan perlindungan otomatis dari pohon berlaku sekali per fase bos atau per lawan di Rimba Liar. Poin tersedia mulai level 1 dan bertambah satu tiap level hingga lima poin di level 5. Level berikutnya tetap memberi bonus waktu membalas seperti sebelumnya.

**Gaya cepat** membagi seluruh poin secara otomatis. Pilih **Atur ulang** untuk merancang kombinasi sendiri. Pilih **Simpan** untuk mengaktifkan pilihan atau **Kembali** untuk membatalkan. Mengubah susunan gratis dan tidak mengubah hadiah. Pilihan disertakan dalam cadangan progres.

## Big Update 2.0 · Tahap 48 · Lingkungan dan kinerja

Dari layar awal, coba **Bos Wilayah → Pari Badai**. Mercusuar, perahu dan pelampung mengelilingi arena. Garis emas menandai batas gerak. Hindari jalur merah, lalu gunakan **Pulsa** saat inti terbuka. Ratu Duri bertarung di antara air mancur dan teratai. Turbin dan kumparan mengelilingi arena Elang Dinamo.

Di **Rimba Liar**, cari jejak kaki satwa di jalur menuju suar. Di **Gua Kristal**, amati gugus mineral di tepi simpang. Petunjuk, hadiah dan progres lama tetap berlaku.

Buka **Pengaturan → Resolusi**. Pilih **Otomatis** untuk menyesuaikan beban gambar, **HD** untuk mengutamakan ketajaman, atau **Hemat** untuk mengurangi jumlah piksel. **Hemat baterai** membatasi pembaruan tampilan hingga 30 kali per detik saat bermain. **Kurangi gerakan kamera & animasi** juga menghentikan penggambaran berulang saat pemain diam di Gua Kristal.

## Usulan lanjutan 2.0

Tahap 48 menutup pengembangan fitur dalam rencana ini. Validasi perangkat fisik masih diperlukan. Mainkan selama 10 menit di Safari iPhone 13, Chrome Android dan laptop Windows. Putar layar HP dan ubah ukuran jendela laptop. Catat respons kontrol, keterbacaan, suhu dan penggunaan baterai. Periksa juga peluncur Windows dan progres setelah membuka ulang permainan.
