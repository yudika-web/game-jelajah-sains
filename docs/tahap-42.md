# Tahap 42 · Bekal dan teknik Penjaga Kanopi

[Mainkan di HP atau laptop](https://yudika-web.github.io/game-jelajah-sains/?v=42) · [Unduh ZIP Windows/HTML](https://raw.githubusercontent.com/yudika-web/game-jelajah-sains/tahap-42/unduhan/Jelajah-Sains-Tahap-42-Windows.zip)

## Coba satu pertarungan

1. Buka **Pusat Misi → A03 → Latih Penjaga Kanopi → Fase 1 → Bekal**.
2. Pilih **Pusaran**, lalu ketuk **Modul → Inti Kristal** dan **Kemampuan → Resonansi**. Pilih **Coba di latihan → Mulai fase**.
3. Saat bidang merah muncul, tekan **Pusaran**. Tunggu inti menyala hijau lalu tekan **Pulsa**.
4. Pada serangan berikutnya, hindari bidang merah atau gunakan **Perisai**. Balas dengan **Pulsa** untuk menuntaskan fase. Coba fase kedua untuk berlatih berpindah kipas.

| Pilih bekal | Waspadai bidang merah | Gunakan Pulsa saat inti terbuka |
| --- | --- | --- |
| ![Pilihan bekal di HP](evidence/tahap-42/setup.png) | ![Pusaran siap digunakan](evidence/tahap-42/attack.png) | ![Pusaran membatalkan sapuan](evidence/tahap-42/gust.png) |

## Pilih satu teknik

Gunakan tombol teknik di layar atau tekan **T** saat Penjaga bersiap menyerang atau sedang menyerang. Gerakkan pemain dengan joystick, WASD, panah, atau ketukan di lantai. **Q** mengaktifkan Perisai, **F** membalas dan **P** menjeda permainan.

| Teknik | Kapan dipakai | Batas |
| --- | --- | --- |
| Melesat | Arahkan joystick atau WASD untuk bergerak cepat. Lepas arah untuk melesat ke arah aman. Jika kipas jauh, lanjutkan berjalan. | Sekali per putaran |
| Fokus | Perlambat waktu lawan selama tiga detik. Pemain tetap bergerak dengan kecepatan penuh. | Sekali per fase |
| Pusaran | Batalkan serangan sebelum memakai Perisai. Waktu untuk membalas bertambah satu detik. Di fase kedua, masuki lingkaran kipas untuk mengaktifkannya. | Sekali per fase |

![Fokus aktif saat pemain harus menuju kipas kiri](evidence/tahap-42/focus.png)

## Sesuaikan gaya bermain

Pilih satu modul dan satu kemampuan. Ketuk kembali pilihan yang aktif untuk melepasnya.

| Gaya bermain | Modul | Kemampuan |
| --- | --- | --- |
| Menghindar | **Lensa Prisma** memperluas area aman sapuan dan kipas serta memperkecil area jatuh kapsul. | **Waspada** (level 2) menambah 0,8 detik pada peringatan. |
| Bertahan | **Inti Kristal** memberi empat hati sejak awal fase. | **Pulih** (level 3) mengembalikan satu hati saat berhasil menghindar dalam keadaan terluka, sekali per fase. |
| Membalas | **Kelopak Waktu** menambah 1,2 detik untuk membalas. | **Resonansi** (level 4) langsung mengisi ulang Perisai jika kamu menahan serangan dengannya lalu berhasil membalas. |

Untuk perlindungan otomatis, pasang **Penjaga Aurora**. Modul ini menahan satu serangan yang lolos per fase. Mulai level 5, setiap kenaikan level menambah 0,1 detik untuk membalas.

## Progres dan hadiah

- Semua kombinasi terbuka di latihan. Keluar dari latihan untuk kembali ke bekal profil. Latihan tidak mengubah XP atau progres cerita.
- Di cerita dan mode mandiri, **Simpan & pakai** memperbarui profil. Rakit modul dari bahan hasil patroli di **Pusat Misi → Profil penjelajah**. Modul dan kemampuan juga membantu melawan drone di jalur cerita Rimba.
- **Melesat** dan **Fokus** tersedia sejak awal. Untuk membuka **Pusaran**, selesaikan tiga fase lalu turunkan jembatan di konsol dalam cerita A03. Pemain yang pernah menamatkan cerita langsung mendapatkannya. Kemenangan mode mandiri tidak membuka hadiah cerita.
- Mengulang cerita atau mengimpor cadangan profil yang sama mempertahankan satu hadiah cerita senilai 100 XP Ekspedisi. Koin Sains terpisah.

[Panduan tiga fase](tahap-41.md) · [Rencana Tahap 43](pengembangan-lanjutan.md#rencana-tahap-berikutnya)

## Paket dan pengujian

Ekstrak ZIP di Windows dan jalankan `JS/JALANKAN_JELAJAH_SAINS.bat` dengan Node.js 22.12 atau lebih baru. Progres tersimpan di browser per alamat. Untuk berpindah dari web ke versi lokal, ekspor cadangan di Pengaturan lalu impor ke versi lokal.

SHA-256 ZIP `65665c5601745cf9266db30d0909729baf6024a7302e825bd74db6600a9e4714`

- Build produksi dan 19 uji peluncur berhasil. Vite memberi peringatan untuk dua berkas JavaScript di atas 500 kB.
- Pemeriksaan CRC ZIP, SHA-256 untuk 57 berkas dalam manifes dan perbandingan folder dist dengan build berhasil.
- Tangkapan layar berasal dari Chromium di Linux. Simulasi mencakup layar sentuh 320 × 568, 390 × 700, 568 × 320 dan 844 × 390 serta jendela laptop 940 × 510. Safari pada iPhone fisik dan peluncur BAT di Windows belum diuji langsung.
- Seluruh 1.197 uji unit lulus. Sepuluh uji baru mencakup teknik, modul, kemampuan, pergantian pendamping 3D dan hadiah pada cadangan lama.
- Dua belas skenario Chromium dari ZIP lulus, termasuk satu uji cerita yang dijalankan ulang setelah memperbaiki lokasi pemeriksaan teks Pusaran. Cakupan meliputi kontrol sentuh dan keyboard, rotasi layar, bekal latihan, progres cerita hingga jembatan terbuka, impor cadangan, patroli ulang, mode mandiri, iframe serta Mode Kelas.
