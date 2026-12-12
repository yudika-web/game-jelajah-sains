# Tahap 28 · Kinerja HP

Buka **Pengaturan** lewat ikon roda gigi. Pilih **Grafis ringan** untuk menyesuaikan resolusi dunia 3D dan mengurangi bayangan. Aktifkan **Hemat baterai** jika ingin membatasi tampilan saat menjelajah hingga 30 FPS. Opsi ini awalnya mati dan tersimpan di browser. Panel eksperimen tetap menggunakan waktu simulasi masing-masing.

![Pengaturan HP](evidence/tahap-28/pengaturan-hp.png)

## Perbandingan Tahap 27 → Tahap 28

Pengujian memakai build produksi, Chromium 156 dengan SwiftShader, layar sentuh simulasi 390 × 844, rasio piksel perangkat 2, Grafis ringan aktif dan Hemat baterai mati. Setiap titik menggunakan jeda tiga detik lalu pengukuran tiga detik dari posisi awal wilayah.

| Lokasi | Buffer WebGL (KiB) | Panggilan gambar per frame | Segitiga per frame | Skala piksel di akhir | FPS simulasi |
| --- | ---: | ---: | ---: | ---: | ---: |
| Kota | 892 → 639 | 148 → 129 | 10522 → 11082 | 0,55 → 0,55 | 18,0 → 32,0 |
| Rimba | 3257 → 1302 | 79 → 63 | 34554 → 20226 | 0,55 → 0,70 | 39,0 → 39,0 |
| Bengkel | 893 → 605 | 105 → 98 | 8978 → 9178 | 0,55 → 0,70 | 37,7 → 30,7 |
| Kembali ke Kota | 892 → 639 | 149 → 130 | 10534 → 11094 | 0,55 → 0,55 | 32,0 → 37,3 |

- Saat panel **Misi** terbuka dan layar stabil, jumlah penggambaran ulang selama tiga detik turun dari 57 menjadi 0. Perubahan orientasi memicu gambar baru.
- Di Kota, jumlah kanvas ukuran 512 × 96 yang dibuat saat memulai game turun dari 27 menjadi 6. Tekstur label dibuat saat diperlukan dan dapat dipakai kembali di wilayah yang sama.
- Bentuk dan warna objek statis disimpan dalam kelompok berdasarkan lokasi. Kamera dapat melewati bagian lingkungan di luar pandangan. Bentuk alat interaktif dan identitas objek untuk pemilihan tetap terpisah. Jumlah segitiga yang terlihat bisa naik atau turun sesuai batas kelompok.
- Ukuran buffer dihitung dari alokasi eksplisit WebGL yang belum dibebaskan. Pengukuran ini tidak mencakup seluruh RAM aplikasi, tekstur, atau memori internal driver. Rasio piksel menyesuaikan beban selama pengukuran. FPS dihitung dari panggilan pembersihan layar dunia per detik pada mode ini. Satu putaran dengan renderer perangkat lunak tidak bisa memprediksi FPS, suhu, atau daya tahan baterai HP sungguhan.

![Penjelajahan dalam posisi mendatar](evidence/tahap-28/jelajah-mendatar.png)

## Cara mengulang pengukuran

Jalankan setiap paket di alamat lokalnya. Dari direktori proyek Tahap 28 yang telah memiliki dependensi pengembangan, jalankan perintah berikut untuk masing-masing alamat. Sesuaikan jalur Chromium dan port.

```sh
CHROMIUM_PATH=/usr/bin/chromium node scripts/measure-mobile.mjs http://127.0.0.1:5173
```

[Data pengukuran](evidence/tahap-28/hasil.json) · [Urutan pengembangan berikutnya](pengembangan-lanjutan.md)

Pengujian lapangan berikutnya perlu memakai Android dan iPhone. Ulangi perjalanan yang sama dengan Hemat baterai aktif lalu mati, dan bandingkan perubahan suhu, daya baterai, dan kestabilan gerakan selama sesi panjang.

## Hasil dan batas pengujian

Pada putaran ini, skala piksel di Bengkel naik dari 0,55 menjadi 0,70. Dunia digambar dengan sekitar 62% lebih banyak piksel pada akhir pengukuran. FPS di Bengkel turun dari 37,7 menjadi 30,7. Di Rimba, perubahan skala yang sama menghasilkan FPS yang tetap di 39. Angka di Kota juga berbeda antara kedatangan pertama dan kunjungan ulang. Untuk perbandingan kecepatan, perhatikan skala gambar dan kondisi awal di setiap baris.

Build produksi dan pemeriksaan TypeScript lulus. Sebanyak 1.056 uji unit, 19 uji peluncur dan 15 uji browser terpilih lulus. Pengujian browser memakai hasil ekstraksi ZIP dengan server Node.js di Linux. Cakupannya meliputi dua putaran kunjungan ke delapan wilayah, perpindahan mode HP dan laptop, jeda panel Misi, pemulihan pengaturan, joystick dan kamera bersamaan, mikroskop M08, serta misi A10–A12. Peluncur BAT belum dijalankan di Windows fisik.
