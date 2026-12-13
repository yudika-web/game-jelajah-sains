# Tahap 37 · Kejaran musuh dan panel pelindung

[Mainkan Jelajah Sains](https://yudika-web.github.io/game-jelajah-sains/?v=37) · [Unduh ZIP Windows/HTML](https://raw.githubusercontent.com/yudika-web/game-jelajah-sains/tahap-37/unduhan/Jelajah-Sains-Tahap-37-Windows.zip)

## Coba di Kebun Kehidupan

Dari **Pusat Misi**, pilih **A01 · Penjaga Kebun Siaga**. Jika sudah tamat, cari A01 dan ketuk **Tinjau A01**. Dekati dok di tengah kebun lalu aktifkan. Pemain yang melanjutkan dari titik simpan bisa langsung masuk duel.

1. **Perhatikan garis bidik.** Drone mengikuti gerakanmu sebelum mengunci posisi. Jika garis dan lingkaran berwarna merah, melesatlah ke samping. Walau sudah di luar lingkaran, bola energi masih bisa mengenaimu jika kamu melintas di depannya.
2. **Coba panel biru.** Sebelum drone mengunci sasaran, pindah ke belakang salah satu panel. Jika garis biru berhenti di panel, bola akan tertahan. Panel aktif juga menghalangi Pulsa milikmu.
3. **Balas saat inti terbuka.** Begitu panel turun, tekan Pulsa dua kali mengikuti waktu isi ulangnya. Tembakan yang dilepas ketika drone masih berpindah bisa meleset.
4. **Pindah posisi.** Panel yang menyerap bola perlu dua serangan untuk aktif lagi. Drone akan terbang ke sisi lain. Jaga jarak dari lintasan baru.
5. **Pulihkan sensor.** Setelah tiga inti padam, kembali ke dok untuk kalibrasi. Progres dan hadiah dari Tahap 36 tetap berlaku.

| Aksi | Layar sentuh | Laptop |
| --- | --- | --- |
| Bergerak | Joystick kiri | WASD atau panah |
| Hindar cepat | Hindar | Spasi |
| Gunakan dok atau kirim pulsa | Tombol kanan | F |
| Aktifkan perisai pribadi | Perisai | Q |
| Perpanjang waktu reaksi | Jeda | Esc |

Perisai pribadi menahan satu serangan dan perlu sembilan detik untuk terisi. Untuk membuka inti, hindari bola atau gunakan panel di kebun.

| Jauhi jalur merah | Berlindung di balik panel | Balas dengan Pulsa |
| --- | --- | --- |
| ![Drone mengunci posisi pemain](evidence/tahap-37/bidikan.png) | ![Panel biru memotong jalur serangan](evidence/tahap-37/panel.png) | ![Panel turun dan inti terbuka](evidence/tahap-37/balas.png) |

![Drone membidik dari sisi lain saat panel kanan mengisi ulang](evidence/tahap-37/mendatar.png)

## Patroli dari Atlas

Masuk lewat **Misi → Jelajah bebas → Mulai patroli**. Setiap wilayah memiliki satu musuh.

| Wilayah | Musuh | Perilaku |
| --- | --- | --- |
| Kota Sains | Drone Prisma | Setelah melihatmu, drone dapat memutari penghalang. Hindari jalur bola energi sejak dilepaskan. |
| Bengkel | Kumbang Kristal | Kumbang mencari jalan mendekat, lalu menerjang lurus sepanjang jalur merah. |
| Kebun Kehidupan | Sulur Spora | Sulur tetap berakar. Spora bisa melintas di atas kepala sebelum jatuh di area bertanda. |

Patroli memakai jalur dan batas objek yang terdaftar di peta. Musuh yang kehilangan jangkauan kembali ke wilayahnya. Dua panel biru hanya ada di duel A01. Patroli Atlas tetap menggunakan Perisai dan Pulsa seperti versi sebelumnya.

## Paket dan pengujian

Di Windows, ekstrak ZIP dan jalankan `JS/JALANKAN_JELAJAH_SAINS.bat` dengan Node.js 22.12 atau lebih baru. Untuk bermain di HP, buka tautan game di atas. Gunakan browser dan alamat yang sama untuk melanjutkan simpanan lokal.

SHA-256 ZIP `92dd3e49c64b39f2373182b65dce346ad3b2756a6c32d5dd84921ae0a613ceae`

- Build produksi berhasil. Vite memberi peringatan ukuran untuk dua berkas JavaScript di atas 500 kB.
- Seluruh 1.145 tes unit dan 19 tes peluncur lulus. Simulasi tabrakan mencakup 4, 30, dan 120 bingkai per detik.
- Kelima uji browser dari hasil ekstraksi ZIP lulus. Pengujian mencakup A01 sampai A03 di iframe, pemilihan misi IPA oleh guru, duel dengan dua jempol, jeda, kalah dan coba lagi, rotasi layar, penyimpanan lencana patroli, serta kontrol keyboard.
- Tangkapan layar dan uji browser menggunakan Chromium di Linux dengan simulasi layar sentuh. Safari di iPhone fisik dan peluncur BAT di Windows belum diuji langsung.

[Lihat rencana Tahap 38–43](pengembangan-lanjutan.md)
