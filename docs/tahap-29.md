# Tahap 29 · Lingkungan dan galeri alat 3D

[Mainkan di browser](https://yudika-web.github.io/game-jelajah-sains/) · [ZIP Windows](https://raw.githubusercontent.com/yudika-web/game-jelajah-sains/tahap-29/unduhan/Jelajah-Sains-Tahap-29-Windows.zip)

## Mengamati alat

Buka **Pusat Misi → Galeri alat 3D**. Pilih model, seret mendatar untuk memutar atau seret vertikal untuk melihat dari atas. Gunakan **+** dan **−** untuk memperbesar dan memperkecil. Tombol **Awal** memulihkan tampilan. Pengguna keyboard bisa memfokuskan area model dengan Tab dan menggunakan tombol panah. Tutup dengan **×** atau Esc.

![Mikroskop pada HP mendatar](evidence/tahap-29/mendatar.png)

| Misi | Model | Yang bisa dicari |
| --- | --- | --- |
| M01 | Dua botol sampel | Label A dan B, tabung berskala |
| M08 | Mikroskop | Lensa objektif, okuler, kaca preparat, roda fokus |
| M12 | Partikel dan penyaringan | Susunan partikel, kertas saring, wadah penampung |
| M18 | Reaksi dan korosi | Skala wadah dan penjepit kupon besi |
| M19 | Pewarisan sifat dan fermentasi | Kelopak bunga dan penampang adonan |

Pemain juga bisa membuka galeri dari panel alat yang sesuai, termasuk lewat **Lihat detail alat → Putar alat 3D**. Galeri menampilkan model awal dan tidak menambah bukti. Tetap gunakan panel percobaan untuk mengukur, mencatat, dan menyelesaikan misi. Warna botol sampel hanya ilustrasi.

[Mikroskop di layar tegak](evidence/tahap-29/mikroskop-hp.png) · [Model penyaringan](evidence/tahap-29/penyaringan.png)

## Detail di delapan wilayah

| Wilayah | Perubahan |
| --- | --- |
| Kota | Kanopi sekolah, lentera, kompas plaza, pengunci dan pegangan wadah es, mikroskop serta botol berlabel |
| Kebun | Bibir pot, penanda per tanaman, bingkai petak dan roda katup tandon |
| Rimba | Gerbang berdaun, lentera, pijakan kayu dan kompas di halaman pos |
| Sungai | Pelampung di pagar, kanopi pos riset dan pandangan awal melewati gerbang |
| Pesisir | Pos berjendela bundar, meja berkaki, mercusuar dengan lensa aktif dan balkon, kamera menghadap dermaga |
| Bengkel | Roda gigi, pipa dan atap pintu bergaris |
| Geopark | Kolom batuan, lapisan kaki tiang dan kompas di persimpangan |
| Antariksa | Jalur lampu di lantai, bingkai observasi dan kamera yang menghindari pintu dalam |

Tangkapan layar saat tiba di [Pesisir](evidence/tahap-29/pesisir.jpg) dan [Antariksa](evidence/tahap-29/antariksa.jpg) menyembunyikan panel permainan agar posisi pemain terlihat jelas.

## Dampak pada simulasi HP

Pengukuran memakai Chromium 156 dan SwiftShader, layar sentuh simulasi 390 × 844, rasio piksel perangkat 2 dan Grafis ringan aktif. Setiap sampel dicatat selama tiga detik setelah jeda tiga detik pada build produksi. Kolom menunjukkan Tahap 28 → Tahap 29.

| Lokasi | Buffer WebGL (KiB) | Panggilan gambar per frame | Segitiga per frame |
| --- | ---: | ---: | ---: |
| Kota | 639 → 740 | 129 → 131 | 11082 → 13462 |
| Rimba | 1302 → 1358 | 63 → 63 | 20226 → 21382 |
| Bengkel | 605 → 661 | 98 → 98 | 9178 → 10614 |
| Kembali ke Kota | 639 → 740 | 130 → 132 | 11094 → 13474 |

Detail baru menambah penggunaan buffer paling banyak di Kota, sekitar 101 KiB. Jumlahnya kembali sama setelah perjalanan lintas wilayah. Panel Misi yang stabil mencatat nol gambar ulang selama tiga detik. Galeri menggunakan kanvas game dan menggambar ulang saat tampilan berubah.

Angka buffer mengukur alokasi WebGL yang terlacak oleh skrip, di luar tekstur dan memori sistem. Pengujian perangkat fisik masih diperlukan untuk menilai FPS, panas, dan daya tahan baterai pada HP sasaran.

[Data per sampel](evidence/tahap-29/hasil.json) · [Skrip pengukuran](../scripts/measure-mobile.mjs) · [Rencana tahap berikutnya](pengembangan-lanjutan.md)

## Pemeriksaan paket

- 1.062 uji unit dan 19 uji peluncur lulus.
- Isi 58 berkas ZIP cocok dengan hash dalam manifest. Peluncur Node.js diuji dari hasil ekstraksi di Linux. Berkas BAT belum dijalankan pada Windows fisik.
- Uji browser mencakup penyelesaian M08, pemulihan mercusuar M11, pencarian misi di jendela laptop 900 × 490, misi Antariksa, kontrol HP dan dua putaran kunjungan ke delapan wilayah.
- Galeri diuji pada layar simulasi 320 × 568, 360 × 640 dan 568 × 320. Setelah tiga kali buka, putar, ganti model dan tutup, jumlah buffer WebGL aktif kembali ke angka awal dan kolom pencarian tetap berisi M08.
- Tombol tutup juga diuji segera setelah usapan cepat. Galeri menerima sentuhan yang berakhir di dalam tombol meski browser menahan klik setelah usapan.
