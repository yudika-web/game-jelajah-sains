# Tahap 33 · Level dan perlengkapan penjelajah

[Mainkan di HP atau laptop](https://yudika-web.github.io/game-jelajah-sains/) · [Unduh ZIP Windows/HTML](https://raw.githubusercontent.com/yudika-web/game-jelajah-sains/tahap-33/unduhan/Jelajah-Sains-Tahap-33-Windows.zip)

## Coba Lensa Prisma

1. Buka **Pusat Misi → Profil penjelajah**. Saat sedang bermain di HP, ketuk **Misi** terlebih dahulu.
2. Di tab **Perlengkapan**, cari **Lensa Prisma**. Jika belum punya kaca prisma, pilih **Buka rute**. Di Atlas, ikuti petunjuk menuju Kota Sains lalu pilih **Mulai patroli**.
3. Hadapi Drone Prisma. Tekan **Perisai** saat muncul tanda merah, lalu **Pulsa** saat inti terbuka. [Lihat panduan patroli](tahap-32.md).
4. Setelah menang, buka **Profil penjelajah** dari hasil patroli. Pilih **Rakit & pakai** pada Lensa Prisma. Di tab **Kemampuan**, aktifkan **Waspada**. Saat patroli berikutnya, pendamping biru akan melayang di sisi karakter dan waktu peringatan bertambah.

![Profil penjelajah di jendela laptop](evidence/tahap-33/profil.png)

## Pilih satu modul

Setiap kemenangan pertama memberi 100 XP Ekspedisi, dua paduan, dan satu bahan khas wilayah. Jika sudah menang pada Tahap 32, buka profil untuk langsung menggunakan bahan. Patroli ulang tidak menambah hadiah. Kamu dapat merakit semua modul tanpa mengulang patroli. Ganti atau lepas modul secara gratis lewat profil di Tas, Atlas, atau layar persiapan patroli.

| Modul | Syarat dan biaya | Efek dalam patroli |
| --- | --- | --- |
| Lensa Prisma | 1 kaca prisma dari Kota Sains dan 1 paduan | Jangkauan Pulsa bertambah 2 satuan. |
| Kelopak Waktu | 1 serat sulur dari Kebun Kehidupan dan 1 paduan | Inti lawan terbuka 1,2 detik lebih lama. |
| Inti Kristal | 1 kristal dari Bengkel dan 1 paduan | Mulai dengan 4 energi. |
| Penjaga Aurora | Amankan ketiga wilayah dan gunakan 3 paduan | Menahan satu serangan secara otomatis jika kamu gagal bertahan. |

![Bahan dan resep di HP](evidence/tahap-33/hp.png)

## Pilih satu kemampuan

- **Level 2 · Waspada** memberi tambahan 0,8 detik untuk bereaksi.
- **Level 3 · Pulih** mengembalikan satu energi saat kamu menghindar dalam keadaan terluka, sekali per patroli.
- **Level 4 · Resonansi** membuat Pulsa pertama sesudah kamu berhasil menahan serangan dengan Perisai memecahkan hingga dua inti. Perlindungan otomatis Aurora tidak memicu Resonansi.

![Resonansi siap dipakai setelah Perisai berhasil](evidence/tahap-33/resonansi.png)

## XP dan penyimpanan

Level 1–10 dimulai pada 0, 100, 250, 400, 550, 750, 950, 1.150, 1.350 dan 1.550 XP. Mulai level 5, waktu untuk membalas bertambah 0,1 detik per level hingga 0,6 detik. Selesaikan A00–A12, petakan pelampung di A05, dan amankan tiga wilayah untuk mengumpulkan total 1.625 XP Ekspedisi.

Perlengkapan hanya memengaruhi patroli. Eksperimen, XP pelajaran, dan Koin Sains tetap terpisah. Cadangan v40 menyimpan modul dan pilihan aktif. Saat mengimpor kembali cadangan lama pada profil yang sama, kemenangan dan barang yang sudah dirakit tetap tercatat.

## Paket dan pengujian

Di Windows, ekstrak ZIP, buka folder `JS`, lalu klik dua kali `JALANKAN_JELAJAH_SAINS.bat`. Gunakan Node.js 22.12 atau lebih baru.

SHA-256 ZIP `0ce23cdc1718b544adcfec4e64361726abec807414544ab51276bb4ece5663d1`

- TypeScript, build produksi, 1.105 tes unit dan 19 tes peluncur lulus. Pengujian mencakup 24 urutan perakitan, pergantian profil, impor berulang, bonus tiap modul dan kemampuan, serta pelepasan objek 3D.
- CRC arsip dan 58 hash pada manifest ZIP cocok. Berkas web yang disiapkan untuk GitHub Pages identik dengan berkas dalam paket.
- Delapan skenario browser lulus pada ZIP hasil ekstraksi. Uji mencakup layar 360 × 640 dan 568 × 320, jendela laptop 900 × 490, layar sentuh 1280 × 800, rute bahan, perakitan, muat ulang, kemenangan pertama dan ulang, pencarian misi, serta arena A00.
- Uji tambahan dengan cadangan lengkap menghasilkan level 10 dan 1.625 XP di A03. Setelah keempat modul dirakit, sisa paduan nol.
- Peluncur diuji di Linux. Simulasi layar sentuh menggunakan Chromium dan SwiftShader. HP fisik dan berkas BAT di Windows belum diuji. Vite masih memberi peringatan ukuran dua berkas JavaScript di atas 500 KB setelah minifikasi.

[Lihat rencana Tahap 34 dan 35](pengembangan-lanjutan.md)
