# S22–S24 · Antariksa

Pilih **Misi aktif → Misi sampingan · Antariksa**. Dari Kota, kunjungi Observatorium, naik kendaraan ekspedisi, lalu turun di interior stasiun setelah docking. Gunakan kartu misi atau **Jurnal → Ke langkah aktif** untuk menuju instrumen.

| Misi | Instrumen interior | Bukti yang dicatat |
| --- | --- | --- |
| S22 · Siang dan Malam pada Penanda | **Rotasi Bumi** | Pilih Pos A atau B dan arah lampu. Catat sudut untuk siang dan malam pada penanda serta arah lampu yang sama. Jelaskan mengapa rotasi mengubah arah hadap lokasi terhadap cahaya. |
| S23 · Fase Bulan dari Bumi | **Fase Bulan** | Amati empat posisi relatif terhadap Matahari. Beralih ke **Penampakan dari Bumi** sebelum mencatat. Urutan model memperlihatkan Bulan baru, perbani awal, purnama, dan perbani akhir dengan sekitar 0%, 50%, 100%, dan 50% bagian terang. |
| S24 · Daya untuk Stasiun Antariksa | **Konsol daya** | Hubungkan panel dan baterai serta jalankan tiga interval virtual. Jurnal menampilkan energi dari panel, kebutuhan, dan cadangan baterai sebelum dan sesudah tiap interval. |

Untuk S22 dan S23, penanda dan pencahayaan bergerak pada model 3D instrumen M07. Penampakan Bulan dan angka iluminasi dihitung dari geometri yang sama. Model memakai skala visual untuk membantu pengamatan. [Panduan astronomi M07](space-observatory-review.md)

Pada S24, kebutuhan tetap **4 Wh per 60 menit virtual**. Dua interval terang memberi **6 Wh** dari panel. Panel menghasilkan **0 Wh** saat stasiun berada dalam bayangan. Pada rangkaian yang memenuhi semua kebutuhan, baterai menunjukkan **2 → 4 → 0 → 2 Wh**. Pemain dapat meninjau neraca sebelum menekan **Jalankan satu interval dan catat**. [Model energi Bengkel](workshop-energy-review.md)

S22–S24 menyimpan bukti dan hadiah pertama per ID dalam cadangan **v39**. Setiap misi memberi **50 XP + 30 Koin Sains** pada penyelesaian pertama. [Panduan cadangan](backup-economy.md)

## Hasil uji

Build produksi, 1.012 tes unit, dan 16 tes launcher lulus. Tes unit memeriksa lampu dan penanda pada adegan 3D, perhitungan fase, pilihan aliran dalam bayangan, serta impor v38.

- Uji sentuh IFP tersimulasi di Chromium melewati Observatorium, kendaraan, docking, dan interior. Pemain mencatat Pos B dengan lampu kanan pada rotasi 90° dan 270°, lalu mencocokkan empat fase dari sudut pandang Bumi. [Rotasi Pos B](evidence/space-side-lessons/01-rotasi-pos-b.jpg) · [Purnama dari Bumi](evidence/space-side-lessons/02-purnama-dari-bumi.jpg)
- Uji konsol daya memulihkan baterai dari 4 Wh setelah muat ulang, melayani fase bayangan, lalu mengisi kembali pada interval terang. Ekspor v39 mencatat penyelesaian ketiga misi dan membuktikan pemisahan catatan dari M07 serta M17-E3. [Neraca daya](evidence/space-side-lessons/03-neraca-daya-stasiun.jpg)
- Regresi M07 di laptop lulus untuk kontrol keyboard, jeda, pemulihan, dan pengaturan kamera instrumen. [Panduan M07](space-observatory-review.md)
