# Tahap 34 · Kubah Pasang

[Mainkan di HP atau laptop](https://yudika-web.github.io/game-jelajah-sains/) · [Unduh ZIP Windows/HTML](https://raw.githubusercontent.com/yudika-web/game-jelajah-sains/tahap-34/unduhan/Jelajah-Sains-Tahap-34-Windows.zip)

Rajapit menutup gerbang laut. Jelajahi dua ruang di reruntuhan Pesisir untuk membuka jalan ke sarangnya. Kamu bisa masuk dari **Pusat Misi → A13 · Kubah Pasang** sejak awal permainan. Saat sedang menjelajah di Pesisir, pilih **Atlas → A13 · Masuk Kubah Pasang**. Dungeon ini tersedia untuk permainan pribadi di luar sesi kelas.

![Rajapit membidik satu baris dan satu kolom](evidence/tahap-34/rajapit.png)

## Cara bergerak

| Aksi | HP atau layar sentuh | Laptop |
| --- | --- | --- |
| Berjalan | Ketuk petak tujuan | Klik petak, WASD atau tombol panah |
| Mengaktifkan segel atau sakelar | Ketuk petaknya | Klik petak atau melangkah ke sana |
| Membalas saat inti terbuka | Ketuk Pulsa | Klik Pulsa atau tekan F |
| Jeda dan peta ruang | Menu | Menu atau Esc |

Saat kamu memilih tujuan, karakter mencari jalan melewati lantai yang masih utuh. Sakelar di tengah rute tidak ikut tertekan. Pilih petak sakelar sebagai tujuan untuk mengaktifkannya.

### Gerbang Kerang dan Lentera Arus

1. Di Gerbang Kerang, nyalakan segel sesuai urutan angka. Cari juga mutiara ungu bertanda ◆.
2. Di Lentera Arus, perhatikan tiga lampu di atas lantai. Sakelar A mengubah keadaan lampu 1 dan 2. B mengubah lampu 2 dan 3. C hanya mengubah lampu 3. Nyalakan semuanya untuk melanjutkan.
3. Mutiara kedua ada di ruang lentera. Jika tertinggal, pilih **Menu** dan kunjungi lagi ruang yang belum bertanda ◆. Progres ruang lain tetap tersimpan.

![Tiga sakelar dan tiga lampu di HP](evidence/tahap-34/lentera.png)

## Menghadapi Rajapit

Pilih petak tanpa tanda silang merah sebelum waktu habis. Setelah serangan lewat, tekan **Pulsa** saat inti terbuka. Pecahkan dua inti pada setiap fase. Energi kembali penuh setiap kali memasuki fase baru.

| Fase | Cara menghindar |
| --- | --- |
| Capit silang | Keluar dari baris dan kolom yang dibidik. |
| Gelombang pasang | Cari celah aman. Arahnya berganti setelah setiap serangan. |
| Pusaran karang | Perhatikan pola papan catur. Geser satu petak ke samping, depan, atau belakang. |

![Pertarungan di HP mendatar](evidence/tahap-34/mendatar.png)

Centang **Tanpa batas waktu** sebelum mulai agar Rajapit menunggu hingga kamu mencapai tempat aman. Inti juga tetap terbuka sampai kamu menekan Pulsa. Pemain level 5–10 mendapat tambahan waktu membalas hingga 0,6 detik dalam mode biasa. Modul dan kemampuan Tahap 33 tetap khusus untuk patroli.

### Misi rahasia

Setelah Rajapit tenang dan kedua mutiara ditemukan, **A14 · Nyanyian Karang** muncul di Pusat Misi. Ikuti tujuh nada satu langkah demi satu langkah. Ketukan yang keliru mengulang melodi. Pilih **Lihat jejak** untuk memunculkan kembali urutan angka. Misi tetap bisa diselesaikan ketika suara dinonaktifkan.

![Jejak melodi Nyanyian Karang](evidence/tahap-34/nyanyian.png)

A13 memberi **150 XP Ekspedisi** dan gelar **Penjaga Pasang**. A14 memberi **75 XP Ekspedisi** dan mengganti gelar menjadi **Maestro Karang**. Hadiah hanya diberikan sekali. Total XP Ekspedisi yang tersedia menjadi 1.850, dengan batas level 10. Koin Sains dan nilai pelajaran tetap terpisah.

Cadangan v40 menyimpan ruang atau fase berikutnya, mutiara, dan penyelesaian A14. Jika keluar di tengah teka-teki atau pertarungan, kamu mengulang ruang atau fase tersebut. Membuka cadangan lama pada profil yang sama mempertahankan pencapaian yang sudah tersimpan.

## Paket dan pengujian

Di Windows, ekstrak ZIP, buka folder `JS`, lalu klik dua kali `JALANKAN_JELAJAH_SAINS.bat` dengan Node.js 22.12 atau lebih baru.

SHA-256 ZIP `177042ce22efe09c8513277654f37c4ffc8605d38a329f50a10e7905aa8f0e0e`

- Pemeriksaan TypeScript, build produksi, 1.118 tes unit dan 19 tes peluncur lulus. Pengujian mencakup rute di lantai berlubang, semua kombinasi lentera, celah aman di setiap pola, prasyarat A14, penyimpanan, serta penggabungan cadangan.
- Pemeriksaan CRC dan 58 hash manifest lulus. Konten web di ZIP cocok dengan berkas yang disiapkan untuk GitHub Pages.
- Lima skenario browser dari ZIP lulus, mencakup Pusat Misi, profil, rotasi HP 360 × 640 ke 568 × 320, laptop 900 × 490, jeda, kekalahan, pemulihan fase, pembukaan A14, dan pengulangan tanpa hadiah ganda.
- Uji tambahan dari Atlas Pesisir mengonfirmasi bahwa pemain bisa mengambil mutiara yang terlewat, masuk ke A14 dan kembali ke Pesisir dengan S16 tetap aktif.
- Chromium dan SwiftShader digunakan di Linux untuk simulasi HP dan laptop. Peluncuran BAT di Windows dan pengujian HP fisik belum dilakukan. Vite masih memperingatkan ukuran dua berkas JavaScript utama di atas 500 KB setelah minifikasi.

[Sisa rencana pengembangan Tahap 35](pengembangan-lanjutan.md)
