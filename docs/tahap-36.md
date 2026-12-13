# Tahap 36 · Duel Drone Patroli di Kebun Kehidupan

[Mainkan di HP atau laptop](https://yudika-web.github.io/game-jelajah-sains/?v=36) · [Unduh ZIP Windows/HTML](https://raw.githubusercontent.com/yudika-web/game-jelajah-sains/tahap-36/unduhan/Jelajah-Sains-Tahap-36-Windows.zip)

| Hindari serangan | Balas sambil bergerak |
| --- | --- |
| ![Bidikan drone mengunci posisi penjelajah](evidence/tahap-36/bidikan.png) | ![Penjelajah keluar dari lingkaran dan mengirim pulsa ke drone](evidence/tahap-36/pulsa.png) |

## Cara bermain

Pilih **Pusat Misi → A01 · Penjaga Kebun Siaga**. Ketik **A01** di kolom pencarian jika misi utama sudah melewati Bab I. Pilih **Tinjau A01** untuk mengulang misi yang sudah selesai.

1. Gerakkan penjelajah ke dok dengan cincin hijau di tengah kebun. Tekan **Aktifkan dok**. Drone mulai membidik.
2. Tunggu lingkaran merah muncul di tanah. Geser joystick atau tekan **Hindar**. Saat bola energi jatuh, posisi kaki penjelajah harus di luar lingkaran. Kembali terlalu cepat tetap mengurangi energi.
3. Terus bergerak sambil menekan **Pulsa**. Pulsa biasa mengikis pelindung. Saat inti hijau terbuka, dua pulsa cukup untuk menetralkan satu inti. **Perisai** bisa menyelamatkanmu saat terdesak, tetapi perlu sembilan detik untuk terisi kembali. Inti hanya terbuka saat serangan meleset.
4. Setelah ketiga inti padam, ikuti drone ke dok dan pilih **Kalibrasi**. Sensor kembali menerima sinyal. Lanjutkan ke A02 untuk mencari relai yang putus.

| Aksi | HP | Laptop |
| --- | --- | --- |
| Bergerak | Joystick kiri | WASD atau panah |
| Hindar cepat | Hindar | Spasi |
| Serang atau gunakan dok | Pulsa, Aktifkan dok, Kalibrasi | F |
| Tahan satu serangan | Perisai | Q |
| Jeda, bantuan, keluar | Jeda | Esc |

Hindar mengikuti arah joystick. Lepaskan joystick sebelum menekan Hindar untuk melesat otomatis ke samping. Pilih **Jeda → Waktu reaksi lebih panjang** bila perlu. Kamera menyesuaikan jarak selama duel dan mengembalikan pengaturan jelajah setelah keluar.

## Progres dan cakupan

Titik simpan lama A01 tetap berlaku. Langkah pertama memulai duel setelah aktivasi dok. Langkah kedua menyisakan dua inti. Saat kehabisan energi, pilih **Coba lagi** untuk mengulang dari titik simpan. Menyelesaikan ulang misi yang sudah tuntas tidak menambah 100 XP lagi. Data A02 dan bab berikutnya tetap tersimpan.

Tahap ini berlaku untuk A01. Patroli di Atlas tetap memakai aturan patroli. Interaksi A02, bos dan misi lain masih memakai sistem sebelumnya. Drone menjatuhkan bola energi ke titik yang dikunci. Tabrakan di sepanjang lintasan proyektil dan musuh yang mencari jalan memutari penghalang masuk [rencana Tahap 37–43](pengembangan-lanjutan.md).

## Instalasi dan verifikasi

Di Windows, ekstrak ZIP, buka folder `JS`, lalu jalankan `JALANKAN_JELAJAH_SAINS.bat` dengan Node.js 22.12 atau lebih baru. Di HP, buka tautan game. Gunakan alamat yang sama dengan sebelumnya agar browser menemukan simpanan lokal.

SHA-256 ZIP `149d1bb450abcc167aba6d4f9086a1eaea5f6d0964528b7355d3a96d96626526`

- Build produksi dan pemeriksaan TypeScript lulus. Vite memperingatkan ukuran dua berkas JavaScript yang melebihi 500 KB setelah minifikasi.
- 1.132 tes unit dan 19 tes peluncur lulus. Tes duel mencakup 4, 30 dan 120 langkah per detik, gerak di dekat penghalang, bidikan terkunci, kalah saat diam, pemulihan progres dan kemenangan.
- Pemeriksaan CRC ZIP dan 57 hash berkas dalam manifest lulus. Isi folder `dist` dari ZIP sesuai dengan build produksi.
- Enam skenario browser dari ZIP lulus di Chromium dengan SwiftShader. Pengujian mencakup A01 dalam iframe hingga A03, Mode Kelas, dua jari di layar sentuh, kalah dan coba lagi, Pusat Misi di laptop serta patroli lama di HP dan keyboard.
- Uji tambahan di tampilan 390 × 700 dan 844 × 390 mengonfirmasi bahwa setelah satu inti dinetralkan, memuat ulang A01 melanjutkan duel dengan dua inti. Uji sentuh juga memeriksa penempatan kontrol di 320 × 568.
- Simulasi tidak mengukur performa Safari di iPhone fisik. Berkas BAT belum dijalankan di Windows fisik.

![Kamera saat pemain berpindah ke samping pada layar mendatar](evidence/tahap-36/mendatar.png)
