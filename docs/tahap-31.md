# Tahap 31 · Cuaca dan siklus siang-malam

[Mainkan di HP atau laptop](https://yudika-web.github.io/game-jelajah-sains/) · [Unduh ZIP Windows/HTML](https://raw.githubusercontent.com/yudika-web/game-jelajah-sains/tahap-31/unduhan/Jelajah-Sains-Tahap-31-Windows.zip)

## Coba jalan-jalan malam

Mulai bermain, buka **Pengaturan** lalu gulir ke **Suasana jelajah**. Pilih **Malam** dan **Cerah**, kemudian tutup panel. Di Kota Sains, perhatikan lampu jalan dan kedua lentera di pintu sekolah. Kedua sisi jam menara sekolah menunjukkan waktu yang sama dengan panel. Seret layar ke atas untuk melihat lebih banyak langit. Di HP gunakan mode **HP** agar kamera dapat diputar.

![Malam di Kota Sains](evidence/tahap-31/malam.jpg)

Jam dan cuaca dapat diatur sendiri-sendiri. Misalnya, pilih **Senja** dan **Dinamis** untuk melihat pergantian cuaca dengan cahaya senja yang tetap. Jam dan kondisi langit dapat dibaca di panel yang sama tanpa menambah kartu di layar permainan.

![Pengaturan di layar 360 × 640](evidence/tahap-31/pengaturan.png)

| Pilihan | Cara kerja |
| --- | --- |
| Waktu otomatis | Mulai pukul 08.00. Satu hari berlangsung delapan menit selama menjelajah di permukaan. |
| Waktu tetap | Fajar pukul 06.00, siang 12.00, senja 18.00 atau malam 22.00. |
| Cuaca dinamis | Langit berangsur berawan, hujan, berawan kembali, lalu berkabut dan cerah. Satu putaran berlangsung tiga menit 30 detik. |
| Cuaca tetap | Pilih cerah, berawan, hujan atau berkabut. |

Pengaturan disimpan di browser. Kembali ke **Otomatis** dan **Dinamis** untuk melanjutkan siklus yang dijeda. Jika halaman dimuat ulang, pilihan tetap tersimpan dan siklus otomatis dimulai dari awal. Mengimpor cadangan misi tidak mengubah pilihan ini.

## Saat belajar dan bermain di HP

- Saat alat diperiksa, pencahayaan kembali netral dan hujan disembunyikan agar warna, skala, dan penanda alat terlihat. Simulasi eksperimen menggunakan data misi masing-masing.
- Jam jelajah berhenti saat permainan dijeda, saat tab kehilangan fokus, di bawah air, saat mengendalikan ROV, dan di wilayah Antariksa. Efek luar ruangan mengikuti pemain ketika berpindah wilayah di darat.
- **Grafis ringan** atau **Hemat baterai** mengurangi kepadatan hujan. **Kurangi gerakan kamera & animasi** menyembunyikan garis hujan dan menghentikan pergeseran awan. Untuk pencahayaan tetap, pilih waktu dan cuaca tetap.

[Lihat fajar berkabut](evidence/tahap-31/kabut.jpg) · [Siang saat hujan](evidence/tahap-31/hujan.jpg) · [Langit senja](evidence/tahap-31/senja.jpg)

## Paket Windows

Ekstrak ZIP, masuk ke folder `JS` lalu klik dua kali `JALANKAN_JELAJAH_SAINS.bat`. Gunakan Node.js 22.12 atau lebih baru. Di HP, gunakan tautan permainan di atas.

SHA-256 ZIP `e1676eecd584d3bb0df797c008d9e465f09157d63a0ccfbccc31df4737b94334`

## Hasil pemeriksaan

- TypeScript dan build produksi berhasil. Sebanyak 1.082 uji unit serta 19 uji peluncur lulus. Dua berkas JavaScript utama masih berukuran lebih dari 500 kB setelah minifikasi.
- Kedua sisi jam menara diuji pada waktu yang sama. Gambar kota di halaman ini diambil dengan panel status dan kontrol permainan disembunyikan agar perubahan cahaya terlihat.
- Pemeriksaan CRC dan seluruh 58 hash pada manifest paket lulus. Berkas web di dalam ZIP cocok dengan versi yang disiapkan untuk GitHub Pages.
- Pengujian menggunakan peluncur Node.js di Linux dan Chromium dengan SwiftShader. Layar HP disimulasikan. Pengujian belum mencakup daya tahan baterai di HP fisik atau peluncuran BAT langsung di Windows.
- Tujuh skenario browser dari ZIP hasil ekstraksi lulus. Pengujian mencakup layar 360 × 640, 568 × 320, dan 960 × 540, penyimpanan pilihan, tampilan eksperimen perubahan wujud, ROV, Antariksa, sapaan, galeri, penghematan baterai, serta dua putaran ke delapan wilayah.

[Lihat rencana Tahap 32–35](pengembangan-lanjutan.md)
