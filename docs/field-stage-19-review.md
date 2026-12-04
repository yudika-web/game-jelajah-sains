# Tahap 19 · Jelajah bebas

Pilih **Jelajah bebas** pada kartu misi untuk membuka Atlas. Pilih sebuah wilayah untuk melihat foto dari permainan, rute antardaerah dan tempat keberangkatan berikutnya. Tombol tujuan mengajak avatar berjalan. Di gerbang atau dermaga, pemain mengonfirmasi keberangkatan. Antariksa memakai kendaraan dan ruang persiapan. **Peta setempat** menampilkan tujuan lain dan **Kembali ke misi** menampilkan kembali kartu misi.

| Di mana | Yang dapat dicoba |
| --- | --- |
| Kebun Kehidupan | Tanam buncis atau selada, pilih cahaya dan majukan hari virtual. Air bersih dan pakan sesuai hewan mengisi kandang ayam dan kelinci. Campur, balik dan periksa bahan di baki kompos. |
| Sungai dan Danau | Pilih satu dari dua umpan, lalu amati dan lepaskan tiga ikan model di tepian A atau dermaga B. Tabel menyandingkan kedua lokasi untuk umpan yang sama. Pemain mengendalikan waktu pengamatan. |
| Kota Sains | Pajang tas atau topi milik pemain pada rak markas di lemari. Pilihan berbayar mengikuti bukti kepemilikan dari butik. |
| Delapan wilayah | Datangi titik habitat, baca ciri yang tampak dan pilih **Catat habitat di Jurnal**. Pelataran bawah Menara Pandang menjadi titik pengamatan Rimba. Di Antariksa, catatan membahas kebutuhan habitat buatan. |

Kegiatan bebas menggunakan catatan tersendiri di IndexedDB dan di cadangan v40. Pemain dapat melanjutkan S05, S06, S13 atau percobaan M14 dengan data pengukuran sebelumnya. Mengimpor cadangan v1–v39 pada profil yang sama mempertahankan jurnal bebas. Mode Kelas menggunakan sesi terpisah.

## Peninjauan visual dari kamera pemain

| Wilayah | Temuan dan perubahan |
| --- | --- |
| Kota | Dari alun-alun, gerbang lama memiliki siluet mirip. Menara jam di atap sekolah memberi titik orientasi. Nat batu, bayangan bangunan dan awan memberi kedalaman pada plaza. |
| Kebun | Papan hijau tampak kosong ketika label kamera menghilang. Tulisan arah kini melekat pada papan. Permukaan jalan, rumpun daun dan tanaman bebas membedakan bedengan dari jalur. |
| Rimba | Pos penjaga memiliki fasad datar. Pondok mendapat kerangka jendela, papan nama, ambang dan detail kayu. Siluet pepohonan dan warna kabut membantu membaca jarak. |
| Sungai | Dari dermaga, tepian belakang berakhir di langit. Relief, kelompok pohon dan tekstur jalan membingkai kedua lokasi pancing. |
| Pesisir | Tajuk berbentuk kotak dan akar lurus mendominasi pandangan dari pos. Pohon diganti dengan akar tunjang, percabangan dan lapisan tajuk. Horizon tetap terbuka ke arah air. |
| Bengkel | Halaman dan perlintasan tampak seragam. Perkerasan, bayangan dan punggung bukit membedakan lorong alat dari lanskap di luarnya. |
| Geopark | Tepian tanah datar terlihat di belakang maket. Relief berlapis dan singkapan latar menggunakan warna batu setempat. |
| Antariksa | Kabin, pintu udara dan instrumen sudah membentuk identitas ruang. Atlas menampilkan kabin asli. Lingkungan di dalam stasiun tetap memakai pencahayaan instrumennya sendiri. |

Gambar diambil dari Chromium yang menjalankan build lokal. Dua lembar memakai wilayah, ukuran layar dan langkah kamera yang sama. [Sebelum, Tahap 18](evidence/field-stage-19/wilayah-18.jpg) · [Sesudah, Tahap 19](evidence/field-stage-19/wilayah-19.jpg)

## Akses dan kinerja

Buku lapangan 2D memberi pilihan delapan bab, bagan berurutan, tabel pengamatan dan keterangan kegiatan yang membutuhkan WebGL 2. Pengaturan musik dan efek tersimpan di browser. Musik dan efek dibuat secara lokal, dan hasil setiap tindakan juga tampil sebagai teks.

Geometri latar digabung berdasarkan warna simpul. Bayangan arsitektur dihitung saat wilayah atau kualitas berubah. Pada bingkai lambat yang berulang, gim menurunkan resolusi kanvas 3D secara bertahap. Teks antarmuka dan ukuran sasaran sentuh tetap memakai resolusi layar. Kualitas Rendah menyembunyikan pepohonan jauh dan mematikan bayangan arsitektur.

Pengambilan sampel memakai Chromium Linux dengan SwiftShader, kanvas 1120 × 650 piksel CSS, dan 24 interval gambar per wilayah sesudah kamera berhenti. Berikut median durasi bingkai dalam milidetik. Angka lebih kecil berarti pembaruan lebih cepat. Pengukuran ini mencakup tampilan jelajah pada Tahap 19 dan tampilan misi pada Tahap 18.

| Wilayah | Tahap 18 | Tahap 19 |
| --- | ---: | ---: |
| Kota | 50 | 67 |
| Kebun | 33 | 50 |
| Rimba | 33 | 33 |
| Sungai | 33 | 50 |
| Pesisir | 33 | 33 |
| Bengkel | 33 | 50 |
| Geopark | 33 | 33 |
| Antariksa | 83 | 50 |

Di mesin ini resolusi adaptif mencapai faktor 0,55 pada Tahap 19. Kota memiliki waktu bingkai tertinggi, dengan persentil ke-95 sebesar 133 ms. Kelancaran pada GPU laptop, HP dan IFP fisik masih perlu diukur dalam Tahap 20.

Warna tulisan dan latar papan petunjuk Kebun memiliki rasio kontras 5,30∶1 pada tekstur. Pilihan wilayah aktif dan biasa di Atlas memiliki rasio 7,66∶1 dan 7,91∶1. Pengukuran warna dasar ini melengkapi pemeriksaan keterbacaan dari kamera pemain.

## Paket Windows/HTML

[Unduh ZIP Tahap 19](../unduhan/Jelajah-Sains-Tahap-19-Windows.zip?raw=true). Ekstrak seluruhnya, buka folder `JS`, lalu jalankan `JALANKAN_JELAJAH_SAINS.bat` dengan Node.js 22.12 atau lebih baru.

Paket berisi 34 entri. Pengujian launcher memeriksa CRC arsip, SHA-256 setiap berkas pada manifest, ekstraksi ke folder berspasi, dan server lokal tanpa dependensi proyek. SHA-256 ZIP adalah `37a718449ace21517e0b040805d536ea4c374f7cceb700de0fcf93cc537cb916`.

Lima uji Chromium lulus dari ZIP yang sudah diekstrak. Uji mencakup perjalanan melalui gerbang Kota dan Kebun, pemulihan pilihan dan catatan setelah impor lama dan muat ulang, kontrol HP potret dan lanskap, navigasi keyboard, pembatalan sentuhan, suara mati, delapan bab tanpa WebGL, cadangan M14, serta pembatalan dan pemulihan pancing S13. Build produksi, 1.025 uji unit, dan 19 uji peluncur juga lulus.
