# Tahap 40 · Ekspedisi di Rimba 3D

[Mainkan di HP atau laptop](https://yudika-web.github.io/game-jelajah-sains/?v=40) · [Unduh ZIP Windows/HTML](https://raw.githubusercontent.com/yudika-web/game-jelajah-sains/tahap-40/unduhan/Jelajah-Sains-Tahap-40-Windows.zip)

## A02 · Sinyal Hilang di Perbatasan

Buka **Pusat Misi**, cari **A02** dan pilih misi. Di Pos Rimba, cari antena dengan tanda kuning. Datangi sendiri atau tekan **Lacak**. Tombol aksi muncul saat penjelajah sudah dekat. Kirim ping di pos dan di titian. Di antena terakhir, pilih arah berdasarkan lokasi yang belum membalas. Buka **Info** untuk membaca kembali hasil pengukuran.

| Menuju relai | Menguji sinyal |
| --- | --- |
| ![Panah, jarak dan tombol Lacak di Pos Rimba](evidence/tahap-40/initial.png) | ![Tombol kirim ping muncul di dekat relai](evidence/tahap-40/relay0.png) |

## A03 · Suar Padam di Rimba

Pilih **Lanjut ke A03** atau buka langsung dari Pusat Misi maupun Pak Damar. Pilih **Ikuti cerita**. Di jalur kanopi, periksa jejak roda. Di jalur tanah, dengarkan radio dekat ceruk akar.

Saat drone membidik, gerakkan penjelajah ke samping hingga keluar dari jalur dan lingkaran merah. Kamu juga bisa mengaktifkan **Perisai**. Saat inti terbuka, balas dengan **Pulsa**. Jika kehabisan hati, ulangi pertemuan dari titik simpan.

| Menghindar atau memakai Perisai | Saatnya membalas |
| --- | --- |
| ![Drone menandai lokasi jatuhnya bola energi](evidence/tahap-40/warn.png) | ![Inti drone terbuka dan Pulsa aktif](evidence/tahap-40/pulse.png) |

Cari penjaga yang membawa lentera. Di stasiun angin, bandingkan arah dua pita dengan posisi penjaga. Buat prediksi, nyalakan kipas dan amati gerakan kapsul. Jika kapsul mendekati penjaga, balik arah kipas. Posisi penjaga berbeda di kedua rute. Jurnal menyimpan prediksi pertama, arah yang aman dan apakah kamu mengubah jawaban atau setelan kipas.

| Kapsul mendekati penjaga | Lintasan aman |
| --- | --- |
| ![Kapsul kuning di sisi penjaga](evidence/tahap-40/test.png) | ![Kapsul menjauh dari penjaga setelah arah kipas diubah](evidence/tahap-40/safe.png) |

Pilih **Dampingi penjaga menyeberang**. Tiga fase Penjaga Kanopi masih berlangsung di arena. Setelah menang, datangi konsol jembatan di Rimba 3D dan pilih **Turunkan jembatan**. Kamu dapat menyeberangi jalur yang baru terbuka.

Saat HP mendatar, petunjuk berpindah ke bawah agar kedua pita dan kipas tetap terlihat.

![Stasiun angin dengan petunjuk di antara joystick dan pilihan prediksi](evidence/tahap-40/landscape.png)

## Kendali saat di Rimba

| Aksi | HP | Laptop |
| --- | --- | --- |
| Bergerak atau mengambil alih dari Lacak | Joystick | WASD atau panah |
| Mengikuti jalur menuju sasaran | Lacak | R |
| Berinteraksi atau membalas saat inti terbuka | Tombol aksi | F atau E |
| Menahan serangan drone | Perisai | Q |
| Memilih arah antena atau kipas | Ketuk pilihan | 1 atau 2 |
| Mengatur jarak kamera | − atau +, atau gunakan dua jari | Roda mouse |
| Menjeda dan membuka catatan | Info | Esc |

Titik simpan mengikuti langkah terakhir yang selesai. Untuk mencoba ulang tanpa mengganti hasil atau menambah XP, pilih **Tinjau A02** atau **A03 → Lihat hasil · cerita → Ulangi cerita 3D**. Keluar dari tinjauan mengakhiri percobaan tersebut. Mode mandiri A03 tetap memakai arena dan progres tersendiri. Guru dapat membuka misi IPA langsung dari Mode Kelas.

## Paket Windows

Ekstrak ZIP, lalu jalankan `JS/JALANKAN_JELAJAH_SAINS.bat` dengan Node.js 22.12 atau lebih baru. Gunakan browser dan alamat yang sama untuk melanjutkan progres. Jika pindah dari web ke versi lokal, ekspor cadangan dari Pengaturan di web lalu impor di versi lokal.

SHA-256 ZIP `ee66aa47fde4714ae8e4232f897fa769eaed47ff08b9bf3d1cf9c69b79e72a6c`

## Pengujian

- Build produksi berhasil. Vite memberi peringatan ukuran untuk dua berkas JavaScript di atas 500 kB.
- Pemeriksaan CRC ZIP dan SHA-256 seluruh 57 berkas dalam manifes berhasil. Isi folder dist cocok dengan hasil build.
- Tangkapan layar berasal dari Chromium Linux dengan simulasi sentuh 390 × 700 dan 844 × 390. Safari pada iPhone fisik dan peluncur BAT pada Windows belum diuji langsung.
- Sebanyak 1.178 uji unit dan 19 uji peluncur lulus. Delapan uji unit baru memeriksa rute, jarak interaksi, serangan drone, posisi penjaga, bukti pengamatan dan pelepasan objek saat keluar.
- Delapan skenario browser lulus selama pengujian rilis. Cakupannya meliputi Bab I di iframe, akses langsung Mode Kelas, jalur tanah dan kanopi, rotasi HP, jeda dan muat ulang, tinjauan hasil, latihan bos, pemulihan jembatan serta ekspor dan impor progres.
