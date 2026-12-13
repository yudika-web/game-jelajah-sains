# Tahap 38 · Serangan silang di kebun

[Mainkan di HP atau laptop](https://yudika-web.github.io/game-jelajah-sains/?v=38) · [Unduh ZIP HTML untuk Windows](https://raw.githubusercontent.com/yudika-web/game-jelajah-sains/tahap-38/unduhan/Jelajah-Sains-Tahap-38-Windows.zip)

Buka **Pusat Misi → A01 · Penjaga Kebun Siaga**. Jika misi sudah selesai, pilih **Tinjau A01**. Aktifkan dok di tengah kebun. Jika melanjutkan dari titik simpan setelah inti pertama padam, kedua drone sudah ada di arena.

## Cara melawan dua drone

1. Hindari tembakan pertama dengan bergerak ke samping. Saat inti menyala hijau, tekan **Pulsa** dua kali mengikuti waktu isi ulang. Setelah inti pertama padam, drone B yang bersirip ungu akan bergabung dengan drone A yang berwarna kuning.
2. Perhatikan kedua garis bidik. Biru berarti bola akan tertahan panel. Jika masih ada garis merah, segera menyingkir. Kedua drone membidik posisi yang sama dan menembak berselang 0,22 detik. Tunggu bola kedua lewat sebelum kembali ke posisi awal.
3. Pilih drone yang ingin dilawan. Huruf yang berwarna terang dengan segitiga di bawahnya menunjukkan pilihanmu. Cincin di sekeliling huruf menunjukkan sisa pelindung. Garis tepi merah menandai ancaman.
4. Saat kedua inti terbuka, arahkan Pulsa ke drone pilihan. Jika kamu beralih saat Pulsa sedang melaju, tembakan itu tetap menuju sasaran semula. Drone terakhir otomatis terpilih dan sisa pelindungnya tetap sama.
5. Setelah tiga inti padam, kembali ke dok dan kalibrasi sensor. Hadiah 100 XP hanya diberikan sekali. Patroli melalui Atlas tetap menghadirkan satu lawan per wilayah.

| Panel hanya menahan A | Beralih ke B | B di luar layar |
| --- | --- | --- |
| ![Garis merah dari B melewati panel](evidence/tahap-38/pair.png) | ![Target B dipilih](evidence/tahap-38/switch.png) | ![Panah B di tepi kiri saat kamera dekat](evidence/tahap-38/focus.png) |

## Kontrol dan kamera

| Aksi | HP | Laptop |
| --- | --- | --- |
| Bergerak | Joystick kiri | WASD atau panah |
| Pilih drone | Ketuk drone atau penanda A/B | Klik drone atau penanda |
| Ganti target | Target | T |
| Hindar cepat | Hindar | Spasi |
| Pulsa atau aktivasi dok | Pulsa atau tombol dok | F |
| Lindungi diri | Perisai | Q |
| Opsi kamera dan waktu reaksi | Jeda | Esc |

Kamera lebar mengikuti pemain dan kedua drone. Pilih **Jeda → Dekatkan kamera ke target pilihan** untuk melihat sasaran lebih besar. Ketuk huruf di tepi layar untuk beralih ke drone yang ditunjuk panah. Matikan pilihan itu untuk melihat kembali seluruh formasi.

![Kedua inti terbuka di layar mendatar](evidence/tahap-38/wide.png)

**Jika terasa sulit**, aktifkan **Waktu reaksi lebih panjang** di Jeda. Perisai pribadi bisa menyelamatkan satu rentetan. Agar inti terbuka, hindari semua bola atau manfaatkan panel kebun. Terkena dua bola dalam satu rentetan mengurangi paling banyak satu hati.

## Paket dan pengujian

Di Windows, ekstrak ZIP lalu jalankan `JS/JALANKAN_JELAJAH_SAINS.bat` dengan Node.js 22.12 atau lebih baru. Gunakan browser dan alamat yang sama untuk melanjutkan simpanan lokal.

SHA-256 ZIP `698fe992cfc39e9dd6ee2b912c400cbb591f66babfab8033106c76d633177460`

- Build produksi berhasil. Vite memberi peringatan ukuran untuk dua berkas JavaScript di atas 500 kB.
- Seluruh 1.159 tes unit dan 19 tes peluncur lulus. Pengujian mencakup dua tembakan pada 4, 30, dan 120 bingkai per detik, kerusakan tiap drone, kedua panel, dan perubahan sasaran saat Pulsa melaju.
- Perhitungan kamera diuji pada 320 × 568, 390 × 700, 844 × 390, 568 × 320, 890 × 470, dan 1366 × 768. Tangkapan layar di atas memakai simulasi sentuh Chromium di Linux. Safari di iPhone fisik dan peluncur BAT di Windows belum diuji langsung.
- Kelima tes browser dari ZIP lulus. Skenario mencakup A01 sampai A03 di iframe, Mode Kelas, pergantian target dengan keyboard dan dua jempol, jeda, rotasi, kalah dan coba ulang, serta patroli Atlas di HP dan laptop.

[Lihat rencana Tahap 39–43](pengembangan-lanjutan.md)
