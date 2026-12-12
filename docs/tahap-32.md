# Tahap 32 · Patroli di dunia terbuka

[Mainkan di HP atau laptop](https://yudika-web.github.io/game-jelajah-sains/) · [Unduh ZIP Windows/HTML](https://raw.githubusercontent.com/yudika-web/game-jelajah-sains/tahap-32/unduhan/Jelajah-Sains-Tahap-32-Windows.zip)

## Temui Drone Prisma

Mulai bermain di Kota Sains. Di HP, ketuk **Misi**. Pilih **Jelajah bebas** untuk membuka Atlas, lalu **Mulai patroli → Hadapi Drone Prisma**. Jika ingin lebih banyak waktu untuk bereaksi, centang **Waktu reaksi lebih panjang** sebelum mulai. Opsi ini sudah dicentang jika pengaturan pengurangan gerakan aktif.

Karakter berjalan menuju lokasi patroli di peta yang sedang dimainkan. Kamu bisa berbelok, menjauh, atau mengitari musuh. Jika kehilangan arah, pilih **Lacak** untuk kembali ke jalur dan menghadapkan kamera ke lokasi patroli.

![Patroli melawan Drone Prisma di Kota Sains](evidence/tahap-32/kota.jpg)

## Pecahkan tiga inti

1. Saat tanda merah muncul, sasaran serangan sudah ditentukan. Keluar dari lingkaran atau jalur merah. Kamu juga bisa memakai **Perisai** untuk menahan satu serangan.
2. Setelah lawan menyerang, intinya berubah hijau kebiruan. Tekan **Pulsa** sebelum waktu habis. Satu pulsa memecahkan satu inti. Jika muncul pesan **Dekati lawan**, bergeraklah lebih dekat tanpa penghalang di antaranya.
3. Pecahkan tiga inti sebelum kehabisan tiga energi. Jika kalah, pilih **Coba lagi**. Koin dan jawaban eksperimen tetap aman.

| Aksi | HP | Laptop |
| --- | --- | --- |
| Bergerak | Joystick atau ketuk tanah | WASD, panah, atau klik tanah |
| Perisai | Ketuk Perisai | Q |
| Pulsa | Ketuk Pulsa | F |
| Kembali ke jalur | Ketuk Lacak | R |
| Menjeda atau keluar | Ketuk Jeda | Esc |

![Perisai di HP](evidence/tahap-32/perisai-hp.jpg) ![Inti terbuka di HP](evidence/tahap-32/pulsa-hp.jpg)

[Tampilan HP mendatar 568 × 320](evidence/tahap-32/hp-mendatar.jpg)

## Tiga wilayah

| Wilayah | Lawan | Perilaku |
| --- | --- | --- |
| Kota Sains | Drone Prisma | Berpatroli, mengejar pemain lalu meluncurkan bola energi ke titik yang ditandai. |
| Kebun Kehidupan | Sulur Spora | Tetap berakar dan melontarkan spora dengan area dampak lebih luas. |
| Bengkel dan Energi | Kumbang Kristal | Mengejar lalu menerjang di sepanjang jalur merah. Bergerak menyamping untuk menghindar. |

Untuk mendatangi lawan berikutnya, pilih wilayahnya di Atlas dan ikuti petunjuk menuju gerbang. Buka Atlas lagi setelah tiba. Pertarungan hanya dimulai saat kamu memilihnya. Selama patroli, interaksi misi dinonaktifkan. Pilih **Jeda → Keluar ke Atlas → Kembali ke misi** untuk melanjutkan kegiatan sains.

![Sulur Spora di Kebun](evidence/tahap-32/kebun.jpg)
![Jalur terjangan Kumbang Kristal](evidence/tahap-32/bengkel.jpg)

Atlas menyimpan satu tanda kemenangan per wilayah. Tanda itu ikut dalam cadangan v40. Patroli dapat dimainkan lagi tanpa menggandakan tanda. Jika keluar di tengah pertarungan, patroli berikutnya dimulai dari awal. Patroli Tahap 32 belum memberi XP atau perlengkapan baru.

## Paket dan pengujian

Di Windows, ekstrak ZIP, masuk ke folder `JS` dan jalankan `JALANKAN_JELAJAH_SAINS.bat` dengan Node.js 22.12 atau lebih baru.

SHA-256 ZIP `77cf8011368d9dea528030ac30916663b0919980ca8b480ca8b725c4a94634fc`

- TypeScript, build produksi, 1.095 uji unit dan 19 uji peluncur lulus. Vite masih memberi peringatan ukuran dua berkas JavaScript utama di atas 500 kB setelah minifikasi.
- Pengujian ketiga lawan mencakup pergerakan, penghalang, penghindaran, perisai, serangan balik, kemenangan dan kekalahan. Simulasi juga memeriksa urutan perisai dan pulsa pada 5, 15 dan 60 langkah per detik.
- Peluncur Node.js diuji di Linux. Simulasi HP menggunakan Chromium dan SwiftShader. Uji perangkat fisik dan peluncuran BAT di Windows belum dilakukan.
- Pada simulasi HP mendatar 568 × 320, kalah dan memilih **Coba lagi** memulihkan tiga energi dan tiga inti. Keluar tanpa menang tidak menambah tanda di Atlas.
- Pemeriksaan CRC dan 58 hash pada manifest ZIP lulus. Isi web dalam paket cocok dengan berkas yang disiapkan untuk GitHub Pages.
- Sembilan skenario browser pada ZIP hasil ekstraksi lulus. Pengujian mencakup kemenangan di HP, rotasi layar, jeda, pemulihan setelah memuat ulang, pintasan laptop, perjalanan antardaerah, catatan lama, pembaca luring, gerak karakter, cuaca, alat eksperimen dan ROV.

[Lihat rencana Tahap 33–35](pengembangan-lanjutan.md)
