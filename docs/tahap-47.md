# Big Update 2.0 · Tahap 47 · Pohon kemampuan

[Mainkan di HP atau laptop](https://yudika-web.github.io/game-jelajah-sains/?v=47) · [Unduh ZIP Windows dan HTML](https://raw.githubusercontent.com/yudika-web/game-jelajah-sains/tahap-47/unduhan/Jelajah-Sains-Tahap-47-Windows.zip)

Pilih **Pusat Misi → Pohon kemampuan**. Untuk mencoba pertempuran pertama, tekan **Penjaga** di bagian **Gaya cepat**, lalu **Simpan**. Pilih Bos Wilayah dan hadapi Ratu Duri. Karakter mulai dengan empat hati. Jika ingin belajar menghindar dulu, pilih tempo Santai.

![Pohon kemampuan dalam jendela laptop 1280 × 585](evidence/tahap-47/laptop.png)

## Mengatur gaya bermain

Setiap pemain punya satu poin sejak awal. Level 2, 3, 4 dan 5 masing-masing menambah satu poin pada 100, 250, 400 dan 550 XP Ekspedisi. Batasnya lima poin. Pemain lama mendapat jatah sesuai level yang sudah dicapai.

| Gaya | Tingkat pertama | Tingkat kedua | Tingkat ketiga |
| --- | --- | --- | --- |
| Gesit | **Refleks** menambah waktu peringatan 0,5 detik. | **Lompatan** memberi dua kali Hindar tiap peringatan bos. Di Rimba, jeda Hindar berkurang 35%. | **Napas baru** memulihkan satu hati saat menghindar tanpa perisai dalam keadaan terluka. |
| Penjaga | **Vitalitas** menambah satu hati. Inti Kristal bisa menambah satu lagi. | **Pemulihan** mengembalikan satu hati saat membalas dengan Pulsa dalam keadaan terluka. | **Benteng** otomatis menahan satu serangan, termasuk gema Ratu Geoda. |
| Pemburu | **Bidikan** memberi tambahan 0,7 detik untuk membalas. | **Presisi** memperkecil zona serangan bos. Di Rimba, jangkauan Pulsa bertambah dua satuan. | **Kilatan** memecahkan dua inti sekaligus. Hindari serangan tanpa perisai lalu tekan Pulsa dalam 1,2 detik setelah inti terbuka. |

Napas baru, Pemulihan dan Benteng masing-masing bisa terpicu sekali per fase bos atau per lawan di Rimba Liar. Pilihan berlaku di dua mode ini. Modul, kemampuan patroli dan teknik A03 tetap menempati slot masing-masing. Mode Kelas dapat diakses tanpa mengatur pohon.

### Kombinasi khusus

1. Tekan **Atur ulang** jika ingin memulai dengan semua poin tersedia.
2. Ketuk ikon untuk meninjau efek. Pilih **Ambil** atau **Ambil jalur**. Mengambil tingkat ketiga sekaligus membuka tingkat pertama dan kedua di cabang itu.
3. Untuk mengembalikan poin, ketuk kemampuan bertanda centang lalu tekan **Lepas**. Semua tingkat berikutnya di cabang yang sama ikut dilepas.
4. Pilih **Simpan** untuk menerapkan susunan atau **Kembali** untuk membatalkan. Pilihan tersimpan di browser dan ikut dalam ekspor cadangan.

Pada level 5, coba **Gesit 2 + Pemburu 3**. Hindar kedua memberi kesempatan memperbaiki posisi sebelum menembakkan Kilatan. Gaya cepat mengutamakan cabang pilihan sampai tingkat ketiga, lalu membagi sisa poin ke cabang lain. Mengganti susunan tidak memakai koin atau bahan dan tidak mengubah XP.

| Pusat Misi | Pemburu di HP | Pintasan dari menu bos |
| --- | --- | --- |
| ![Akses dari Pusat Misi](evidence/tahap-47/center.png) | ![Gaya cepat Pemburu](evidence/tahap-47/phone.png) | ![Pilihan aktif di menu bos](evidence/tahap-47/lobby.png) |

| Panel pada 320 × 568 | Benteng menahan laser |
| --- | --- |
| ![Panel di layar pendek](evidence/tahap-47/compact.png) | ![Perlindungan otomatis saat melawan Elang Dinamo](evidence/tahap-47/shield.png) |

## Memasang di situs atau laptop

```html
<iframe
  src="https://yudika-web.github.io/game-jelajah-sains/?v=47"
  title="Jelajah Sains — Petualangan 2.0"
  allowfullscreen
  style="display:block;width:100%;height:85dvh;min-height:390px;border:0">
</iframe>
```

Untuk hosting mandiri, unggah seluruh isi folder `JS/dist` dari ZIP. Untuk bermain lokal di Windows, ekstrak ZIP, pasang Node.js 24 LTS bila diperlukan dan jalankan `JS/JALANKAN_JELAJAH_SAINS.bat`. Gunakan alamat dan browser yang sama untuk meneruskan progres atau pindahkan cadangan lewat Pengaturan.

## Verifikasi

- Kode game `6e62b20`. Pemeriksaan TypeScript, build dengan alamat aset relatif, 1.234 uji unit dan 19 uji peluncur lulus. Tiga uji navigasi Bengkel melewati batas waktu bawaan lima detik. Rangkaian lengkap lulus dengan `npm test -- --testTimeout=60000`.
- Empat skenario Playwright dari ZIP lulus, meliputi akses Mode Kelas, perlengkapan lama, penyimpanan dan pembatalan pilihan, efek di kedua mode serta pengulangan fase tanpa tambahan XP. Tombol Simpan dan Kembali terlihat pada delapan ukuran dari 320 × 568 hingga 1280 × 585.
- CRC ZIP dan SHA-256 untuk 57 berkas cocok. Isi folder dist identik dengan hasil build.
- SHA-256 ZIP `6279c8f71d4c4fae195052327a8e2f4b2a973269d39d73b90f6ed5dc85ca1298`.
- Uji browser menggunakan Chromium. Pengujian perangkat fisik di Safari iPhone, Android dan Windows masih diperlukan. Vite melaporkan dua bundel JavaScript di atas ambang peringatan 500 kB.

[Rencana Tahap 48](pengembangan-lanjutan.md#usulan-lanjutan-20) · [Panduan Bos Wilayah](tahap-46.md)
