# Tahap 43 · Tempo pertarungan dan kinerja perangkat

[Mainkan di HP atau laptop](https://yudika-web.github.io/game-jelajah-sains/?v=43) · [Unduh ZIP Windows/HTML](https://raw.githubusercontent.com/yudika-web/game-jelajah-sains/tahap-43/unduhan/Jelajah-Sains-Tahap-43-Windows.zip)

## Memilih tempo

Tekan **Mulai**, buka ikon roda gigi dan pilih **Tempo pertarungan 3D**. Pilihan tersimpan di browser, terpisah dari cadangan misi dan pengaturan animasi. Untuk pemain yang sebelumnya menggunakan pengurangan gerakan, pilihan awal mengikuti pengaturan lama.

| Tempo | Peringatan sapuan fase pertama | Waktu membalas | Kapan memilihnya |
| --- | --- | --- | --- |
| Santai | 3,72 detik | 4,50 detik | Membiasakan diri dengan joystick atau mempelajari pola |
| Standar | 2,40 detik | 2,90 detik | Melanjutkan dengan tempo versi sebelumnya |
| Tantangan | 1,92 detik | 2,32 detik | Berlatih memilih arah dan waktu serangan lebih cepat |

Angka di atas berlaku sebelum bonus perlengkapan. Tantangan mempersingkat waktu dasar peringatan dan balasan sebesar 20% di patroli wilayah, duel A01, drone di jalur cerita A03, dan pertarungan Penjaga Kanopi. Kecepatan berjalan, durasi teknik, syarat kemenangan dan hadiah tetap sama. Pertemuan drone dua dimensi di jalur mandiri memiliki pengaturan sendiri.

Buka **Pusat Misi → A03 → Latih Penjaga Kanopi** untuk menguji satu pola tanpa mengubah progres. Saat terlihat bidang merah, bergeraklah ke arah aman. Balas ketika inti terbuka. Jika kalah, **Ulangi · Santai** memberi tambahan waktu tanpa mengubah preferensi utama. Pilihan serupa tersedia saat kalah dalam duel A01.

| Hindari bidang merah | Ulangi fase dengan waktu tambahan |
| --- | --- |
| ![Sapuan pada tempo Tantangan](evidence/tahap-43/tantangan.png) | ![Pilihan setelah kalah](evidence/tahap-43/ulangi.png) |

[Panduan teknik dan perlengkapan](tahap-42.md) · [Cara melewati ketiga fase](tahap-41.md)

## Memeriksa kelancaran

Mainkan game setidaknya 10 detik. Buka **Pengaturan → Kinerja perangkat** atau **Jeda → Kinerja perangkat** di arena A01 dan Penjaga Kanopi. Panel ini hanya muncul saat dibuka.

![Laporan HP dari simulasi Chromium](evidence/tahap-43/kinerja.png)

- **FPS** menunjukkan berapa gambar 3D yang digambar game per detik selama sampel terakhir. Penghitungan menggunakan waktu nyata antara frame aktif, termasuk saat game tersendat. Menu dan tab tersembunyi dikecualikan.
- **Jeda P95** adalah batas durasi untuk 95% selang antargambar. Jika nilainya tinggi walaupun FPS rata-rata baik, gerakan sesekali tersendat.
- **Muat awal** dihitung sejak navigasi halaman hingga perintah gambar dunia 3D pertama selesai di sisi aplikasi. Waktu unduh ZIP terpisah.
- **Fase ini** pada Jeda Penjaga Kanopi mencatat keberhasilan menghindar, jumlah serangan yang mengenai pemain, balasan dan kesempatan membalas yang habis. Catatan dimulai ulang pada percobaan berikutnya.

Jika ponsel terasa panas, coba **Efek ringan** dan **Hemat baterai**. Jika gambar kurang tajam, uji **HD** dengan efek ringan. Di iPhone 13 dengan area penuh 390 × 844, ukuran gambar HD mencapai 1170 × 2532 piksel. Otomatis dapat menurunkan resolusi saat beberapa gambar berturut-turut memerlukan waktu lama.

## Protokol uji fisik yang masih terbuka

Gunakan perangkat dan pengaturan kecerahan yang sama untuk membandingkan dua sesi. Catat model, versi browser, orientasi layar, mode daya, dan apakah browser dibuka langsung atau melalui iframe. Hindari mengisi daya selama perbandingan baterai. Mulai tiap sesi pada suhu awal yang sebanding.

1. Mulai dengan resolusi Otomatis. Catat baterai awal dan suhu jika ada alat ukur. Gunakan titik pengukuran suhu yang sama, misalnya permukaan belakang HP.
2. Jelajahi Kota Sains selama dua menit. Buka Kinerja perangkat. Isi **Catatan uji & unduhan** dan pilih **Unduh laporan JSON**.
3. Buka latihan A03. Mainkan tiga fase selama delapan menit dengan tempo Standar dan bekal yang sama. Di tiap fase, catat jumlah percobaan dan nilai kesulitan. Gunakan **Jeda** untuk menyimpan laporan sebelum meninggalkan fase.
4. Catat suhu dan baterai pada menit ke-10. Istirahatkan perangkat jika terasa panas. Ulangi dengan HD. Jangan mengisi kolom suhu atau baterai jika pengukuran tidak tersedia.
5. Bandingkan hasil antarresolusi dan coba tempo lain jika perlu. Laporan hanya diunduh ke perangkat saat tombol ditekan. Laporan tidak berisi nama atau cadangan pemain.

| Perangkat sasaran | Resolusi | FPS dan P95 | Muat awal | Suhu awal dan akhir | Baterai awal dan akhir | Percobaan, kesulitan |
| --- | --- | --- | --- | --- | --- | --- |
| iPhone 13 · Safari | Otomatis / HD | — | — | — | — | — |
| Android · Chrome | Otomatis / HD | — | — | — | — | — |
| Laptop · jendela 940 × 510 | Otomatis / HD | — | — | — | — | — |

## Uji otomatis

Simulasi pemain bergerak dengan kecepatan berjalan, menunggu setengah detik sebelum merespons, menghindar lalu membalas. Ketiga fase Tantangan dapat dituntaskan tanpa kehilangan hati pada 5, 15, 30, 60 dan 120 FPS tanpa bantuan modul atau teknik. Tingkat kesulitan yang dirasakan pemain perlu dinilai melalui uji fisik di atas.

### Pengukuran browser

Hasil satu putaran per versi dicatat pada server lokal di Linux dengan Chromium dan perender perangkat lunak SwiftShader. Pengujian memakai profil browser baru untuk setiap ukuran layar. Nilai ini menunjukkan perilaku mesin uji, sehingga tidak dapat digunakan untuk memperkirakan FPS, suhu atau daya tahan baterai perangkat fisik.

| Pengukuran | HP 390 × 844, DPR 3, tahap 42 → 43 | Laptop 940 × 510, DPR 1, tahap 42 → 43 |
| --- | --- | --- |
| Waktu hingga mulai menggambar dunia 3D (ms) | 2850 → 1268 | 1451 → 889 |
| FPS di Kota Sains | 1,2 → 4,6 | 4 → 10,2 |
| FPS saat bersiap di arena A03 | 2,4 → 6 | 2,9 → 11,1 |
| Jeda P95 di arena (ms) | 1164 → 338 | 1199 → 149 |
| Gambar ulang selama 3,5 detik di Pengaturan | 3 → 0 | 13 → 0 |
| Gambar ulang selama 3,5 detik di Jeda bos | 11 → 0 | 12 → 0 |

Otomatis dapat mengubah jumlah piksel selama permainan. Pada beban berkelanjutan, game menyesuaikan resolusi lebih cepat. Tanda garis pada sapuan bos digambar bersama. Saat Pengaturan dan Jeda terbuka, dunia 3D tetap diam hingga ada perubahan tampilan. Perbandingan singkat ini mencakup variasi beban mesin, kompilasi grafis dan perubahan resolusi. Waktu pada tabel diukur pada awal penggambaran, sedangkan laporan dalam game mencatat waktu setelah proses gambar pertama di aplikasi.

[Data versi 42](evidence/tahap-43/before.json) · [Data versi 43 dari ZIP](evidence/tahap-43/after.json) · [Skrip pengukuran](../scripts/measure-stage43.mjs)

### Paket dan verifikasi

- Seluruh 1.209 uji unit dan 19 uji peluncur lulus.
- Sebanyak 14 skenario Chromium dari ZIP lulus. Cakupannya termasuk dua jempol, zoom, rotasi, HD, jeda, kontrol laptop, bekal, pertarungan A01 dan A03, pengaturan tempo dan unduhan laporan.
- Build produksi berhasil. Vite memperingatkan bahwa dua berkas JavaScript melebihi 500 kB.
- Verifikasi CRC ZIP, SHA-256 untuk 57 berkas di manifes, serta perbandingan hasil ekstraksi dengan folder dist lulus. Peluncur BAT belum diuji langsung di Windows.

Ekstrak seluruh ZIP ke folder lokal. Dengan Node.js 22.12 atau lebih baru, jalankan `JS/JALANKAN_JELAJAH_SAINS.bat`. Jika berpindah antara web dan versi lokal, gunakan ekspor dan impor cadangan di Pengaturan.

SHA-256 ZIP `96c0decc0de7b186d80ec476ad5326a8818747ceee62198a585594fe14393933`
