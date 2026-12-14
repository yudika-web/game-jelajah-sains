# Tahap 39 · Membaca gerakan lawan

[Mainkan di HP atau laptop](https://yudika-web.github.io/game-jelajah-sains/?v=39) · [Klip duel A01 (MP4)](https://raw.githubusercontent.com/yudika-web/game-jelajah-sains/tahap-39/docs/evidence/tahap-39/duel.mp4) · [Unduh ZIP HTML untuk Windows](https://raw.githubusercontent.com/yudika-web/game-jelajah-sains/tahap-39/unduhan/Jelajah-Sains-Tahap-39-Windows.zip)

## Penjaga Kebun Siaga

Buka **Pusat Misi → A01 · Penjaga Kebun Siaga**. Jika sudah tamat, pilih **Tinjau A01**. Dekati dok bercahaya dan aktifkan. Jika melanjutkan dari titik simpan, kamu bisa langsung masuk pertarungan.

| Yang terlihat | Yang bisa kamu lakukan |
| --- | --- |
| Motor drone miring ke atas dan cincin merah menyempit | Tunggu bidikan terkunci lalu bergerak ke samping. Hindari garis dan lingkaran merah. |
| Jejak biru di belakang penjelajah | Kamu sedang melesat. Perhatikan posisi kaki saat mendarat agar tidak kembali ke jalur bola. |
| Perisai membesar saat menahan bola | Bersiap untuk serangan berikutnya. Inti terbuka jika semua bola meleset atau tertahan panel kebun. |
| Penjelajah tersentak dan merentangkan tangan | Periksa jumlah hati. Kamu tetap bisa bergerak saat karakter memulihkan keseimbangan. |
| Cincin hijau terbuka | Tekan **Pulsa** dua kali mengikuti waktu isi ulang. Drone yang terkena akan tersentak dan mengeluarkan percikan. |
| Satu dari dua drone turun dan menghilang | Target otomatis beralih ke drone yang tersisa. Setelah semua inti padam, kembali ke dok untuk kalibrasi. |

| Terkena serangan | Perisai aktif | Hindar |
| --- | --- | --- |
| ![Penjelajah tersentak](evidence/tahap-39/terkena.png) | ![Perisai membungkus penjelajah](evidence/tahap-39/perisai.png) | ![Jejak saat menghindar](evidence/tahap-39/hindar.png) |

Setelah inti pertama padam, drone B ikut menyerang. Ketuk drone, huruf A/B atau **Target** untuk beralih. Di laptop, tekan **T** untuk memilih target, **Spasi** untuk menghindar, **F** untuk Pulsa atau dok, dan **Q** untuk Perisai. Saat satu panel memblokir satu bola, tetap perhatikan lintasan bola kedua.

| Dua jalur serangan | Membalas dengan Pulsa | Drone B turun |
| --- | --- | --- |
| ![Satu bola akan lolos dari panel](evidence/tahap-39/serang.png) | ![Pulsa menuju B](evidence/tahap-39/pulsa.png) | ![Drone B turun dan target beralih ke A](evidence/tahap-39/turun.png) |

## Patroli Atlas

Buka **Misi → Jelajah bebas → Mulai patroli**. Di Kota Sains, amati perubahan sudut motor Drone Prisma. Di Kebun Kehidupan, kelopak Sulur Spora menguncup sebelum melontarkan spora. Di Bengkel, Kumbang Kristal berhenti melangkah dan merunduk sebelum menerjang. Hindari serangannya atau gunakan Perisai, lalu balas dengan Pulsa saat inti terbuka.

Di **Pengaturan**, pilih **Kurangi gerakan kamera & animasi** untuk menyederhanakan gerak tubuh serta menonaktifkan jejak dan percikan. Warna inti dan penanda bahaya tetap terlihat. Untuk menambah waktu reaksi di A01, buka **Jeda**.

## Paket dan pengujian

Di Windows, ekstrak ZIP dan jalankan `JS/JALANKAN_JELAJAH_SAINS.bat` dengan Node.js 22.12 atau lebih baru. Untuk melanjutkan simpanan lokal, gunakan browser dan alamat yang sama.

SHA-256 ZIP `1d7d9b5e7c5f61ee3b82db9211e4e62facb700ed1781ea3d5b0ea5a6349bbf0c`

- Build produksi berhasil. Vite memberi peringatan ukuran untuk dua berkas JavaScript di atas 500 kB.
- Seluruh 1.170 tes unit dan 19 tes peluncur lulus. Sebelas tes animasi baru mencakup kedua avatar, gerakan Hindar, reaksi sasaran yang terkena, pengurangan gerakan, ketiga musuh Atlas, dan pelepasan sumber daya 3D.
- Klip tanpa suara berdurasi 24 detik direkam dari build yang sama dalam Chromium di Linux. Rekaman memakai simulasi layar sentuh 390 × 700 dan langkah waktu tetap 24 bingkai per detik. Kecepatan ini dipilih untuk video dan tidak mengukur kinerja HP fisik.
- Safari di iPhone fisik dan peluncur BAT di Windows belum diuji langsung.
- Enam uji browser dari ZIP lulus. Cakupannya meliputi A01 sampai A03 di iframe, Mode Kelas, kontrol dua jempol, rotasi layar, jeda, kalah dan coba ulang, Kurangi Gerakan, serta patroli Atlas dengan sentuhan dan keyboard.

[Lihat rencana Tahap 40–43](pengembangan-lanjutan.md)
