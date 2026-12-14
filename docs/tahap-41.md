# Tahap 41 · Penjaga Kanopi 3D

[Mainkan di HP atau laptop](https://yudika-web.github.io/game-jelajah-sains/?v=41) · [Unduh ZIP Windows/HTML](https://raw.githubusercontent.com/yudika-web/game-jelajah-sains/tahap-41/unduhan/Jelajah-Sains-Tahap-41-Windows.zip)

## Langsung bertarung

Buka **Pusat Misi → A03 → Latih Penjaga Kanopi**. Pilih satu fase lalu tekan **Mulai fase**. Latihan tersedia sejak awal dan tidak mengubah XP, catatan misi, atau jembatan.

Untuk melanjutkan petualangan, pilih **Ikuti cerita** atau **Lanjutkan · cerita**. Arena berada di titian Rimba setelah percobaan angin. Jika sudah tamat, pilih **Lihat hasil · cerita → Ulangi cerita 3D**.

![Pertarungan di jendela laptop](evidence/tahap-41/laptop.png)

## Tiga fase

| Fase | Cara menghindar | Cara membalas |
| --- | --- | --- |
| 1 · Lengan penyapu | Saat lengan terangkat, tinggalkan bidang merah bergaris. Baca petunjuk kiri atau kanan di atas layar. | Tunggu inti berubah hijau lalu tekan **Pulsa**. |
| 2 · Sulur dan kipas | Masuk ke lingkaran kipas bercahaya dan pertahankan posisi. Kipas aktif berpindah sisi setiap putaran. | Saat sulur mereda, tekan **Aktifkan kipas** dari dalam lingkaran. |
| 3 · Inti kanopi | Sapuan dan kapsul bergantian. Saat lingkaran merah muncul di kaki, maju atau mundur untuk keluar dari lintasannya. | Gunakan **Pulsa** saat inti terbuka. |

| Sapuan dari kanan | Inti terbuka | Kapsul mengunci posisi |
| --- | --- | --- |
| ![Arah aman di kiri](evidence/tahap-41/warn00.png) | ![Pulsa siap dipakai](evidence/tahap-41/open00.png) | ![Keluar dari area jatuh kapsul](evidence/tahap-41/warn21.png) |

![Kipas kanan menyala di layar mendatar](evidence/tahap-41/safe11.png)

Dua ruas emas menunjukkan sisa balasan yang diperlukan. Setiap bukaan memberi kesempatan satu kali. Jika terkena serangan, kamu kehilangan satu hati dan harus menunggu putaran berikutnya. **Perisai** menahan satu serangan dan perlu satu putaran untuk terisi lagi. Kamu tetap harus mendekati kipas untuk mengaktifkannya.

## Kendali dan titik simpan

| Aksi | HP | Laptop |
| --- | --- | --- |
| Bergerak | Geser joystick atau ketuk lantai | WASD, panah atau klik lantai |
| Membalas | Pulsa atau Aktifkan kipas | F |
| Bertahan | Perisai | Q |
| Membaca panduan atau mengulang fase | Jeda | P atau Esc |

Pilih **Jeda → Perpanjang waktu reaksi** untuk memperpanjang peringatan dan waktu membalas. Kamera mengikuti ukuran layar agar arena tetap terlihat saat HP diputar.

Jika tiga hati habis, tekan **Ulangi checkpoint**. Dalam cerita dan mode mandiri, permainan menyimpan fase baru saat fase sebelumnya selesai. Saat kembali dari titik simpan, kamu memulai fase tersebut dengan tiga hati. Setelah fase ketiga dalam cerita, datangi konsol untuk menurunkan jembatan. Hasil mode mandiri disimpan terpisah.

## Paket dan pengujian

Ekstrak ZIP di Windows dan jalankan `JS/JALANKAN_JELAJAH_SAINS.bat` dengan Node.js 22.12 atau lebih baru. Gunakan browser dan alamat yang sama untuk melanjutkan progres. Jika berpindah dari web ke versi lokal, ekspor cadangan di Pengaturan lalu impor ke versi lokal.

SHA-256 ZIP `2e9b17728892a2ff0aab074577b636554299068b2dfe446394dd8be9e0ab9cb5`

- Build produksi berhasil. Vite memberi peringatan ukuran untuk dua berkas JavaScript di atas 500 kB.
- Pemeriksaan CRC ZIP, SHA-256 untuk 57 berkas dalam manifes dan perbandingan folder dist dengan build berhasil.
- Tangkapan layar berasal dari Chromium di Linux. Pengujian tampilan mencakup simulasi sentuh 390 × 700, 844 × 390 dan jendela laptop 940 × 510. Safari pada iPhone fisik dan peluncur BAT di Windows belum diuji langsung.
- Seluruh 1.187 uji unit dan 19 uji peluncur lulus. Sembilan uji unit baru mencakup batas titian, waktu benturan, siklus Perisai, posisi kipas, sasaran kapsul, kekalahan, dan pelepasan objek 3D.
- Sepuluh skenario Chromium dari ZIP lulus. Cakupannya meliputi joystick dan ketukan saat rotasi layar, kalah dan ulang fase, latihan dari profil baru, pemulihan cerita sampai jembatan terbuka, mode mandiri, kedua jalur, akses dari Pak Damar, iframe dan Mode Kelas.
