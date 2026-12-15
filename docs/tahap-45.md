# Big Update 2.0 · Tahap 45 · Gua Kristal

[Mainkan di browser](https://yudika-web.github.io/game-jelajah-sains/?v=45) · [Unduh ZIP Windows dan HTML](https://raw.githubusercontent.com/yudika-web/game-jelajah-sains/tahap-45/unduhan/Jelajah-Sains-Tahap-45-Windows.zip)

## Layar awal laptop

Saat jendela browser pendek, pengantar berada di sebelah kiri dan kontrol di sebelah kanan. **Lanjutkan petualangan**, **Rimba Liar**, **Gua Kristal**, **Pusat Misi** dan **Mode Kelas** dapat dipilih dalam tampilan jendela biasa. Pada HP tegak, tombol tersusun di bawah pengantar.

![W03 pada jendela laptop 1280 × 585 dengan skala 150 persen](evidence/tahap-45/laptop.png)

## Menjelajahi gua

Pilih **Gua Kristal** di layar awal atau Pusat Misi. Dari Simpang Kristal, pilih gerbang yang ingin kamu kunjungi. Tombol **Simpang** membawamu kembali untuk memilih cabang lain. Gua dapat dimainkan secara mandiri sejak awal.

| Ruang | Cermin | Syarat masuk | XP pertama |
| --- | ---: | --- | ---: |
| Galeri Azur | 2 | Langsung terbuka | 50 |
| Lorong Kecubung | 3 | Langsung terbuka | 50 |
| Jantung Surya | 4 | Nyalakan salah satu kristal cabang | 100 |

![Lorong Kecubung pada laptop](evidence/tahap-45/amethyst.png)

Cahaya berasal dari sisi kiri. Setiap cermin membelokkan sinar 90° karena sinar datang membentuk sudut 45° terhadap garis normal cermin. Putar cermin untuk mengubah arah pantulan. Tujuannya adalah mengarahkan cahaya ke kristal jingga. Ikuti titik cahaya yang bergerak atau telusuri garis dari sumbernya. **Petunjuk** menunjukkan nomor cermin terakhir yang dilewati sinar.

| Tindakan | HP | Laptop |
| --- | --- | --- |
| Bergerak | Joystick atau ketuk lantai | WASD, panah atau klik lantai |
| Mendekati gerbang atau cermin | Ketuk label atau nomor | Klik label atau tekan angka 1–4 |
| Memutar cermin di dekat pemain | Putar | F atau E |
| Membuka bantuan | Jeda | P atau Esc |
| Memilih cabang lain | Simpang | Klik Simpang |

| Simpang | Azur sebelum diputar | Setelah memuat ulang |
| --- | --- | --- |
| ![Tiga gerbang](evidence/tahap-45/hall.png) | ![Pantulan awal](evidence/tahap-45/azur.png) | ![Cermin pertama tetap berubah](evidence/tahap-45/restore.png) |

## Melanjutkan permainan

Permainan menyimpan ruang dan posisi cermin setelah setiap perpindahan ruang dan putaran. Saat kembali, pemain memulai dari pintu masuk ruang tersebut. Gunakan browser dan alamat game yang sama. Jika berpindah perangkat, ekspor lalu impor cadangan.

![Cahaya mencapai kristal Jantung Surya](evidence/tahap-45/sunlit.png)

Satu cabang dan Jantung Surya memberi total **150 XP Ekspedisi**. Kembali dan nyalakan cabang lainnya untuk mencapai **200 XP**. Masuk ke ruang yang sudah selesai dan pilih **Jeda → Latih ulang** untuk mengulang tanpa mengubah profil. Progres latihan hanya berlaku selama berada di ruang tersebut.

## Paket dan sematan

Ekstrak seluruh ZIP, pasang Node.js 24 LTS bila diperlukan dan jalankan `JS/JALANKAN_JELAJAH_SAINS.bat`. Untuk hosting statis, unggah isi `JS/dist` beserta folder aset. Contoh sematan untuk situs web dapat menggunakan alamat GitHub Pages berikut.

```html
<iframe
  src="https://yudika-web.github.io/game-jelajah-sains/?v=45"
  title="Jelajah Sains — Gua Kristal"
  allowfullscreen
  style="display:block;width:100%;height:85dvh;min-height:390px;border:0">
</iframe>
```

## Verifikasi

- Kode game `79d4ec6`. Pemeriksaan TypeScript, build relatif, 1.220 uji unit dan 19 uji peluncur lulus.
- Lima skenario Playwright dari hasil ekstraksi ZIP lulus, mencakup layar awal, Gua Kristal, Pusat Misi, Mode Kelas dan Rimba Liar.
- Chromium dengan W03 tersimpan pada 1280 × 585 piksel CSS dan rasio piksel 1,5 memperlihatkan seluruh tombol awal tanpa gulir. Pengujian otomatis juga memeriksa letak dan akses klik pada 11 ukuran tampilan.
- Kedua cabang telah dicoba sebagai titik awal. Pengujian meliputi pantulan, buka ulang di tengah teka-teki, rotasi layar, latihan, XP dan penggabungan cadangan.
- Arsip berisi 58 berkas termasuk manifes. CRC ZIP serta SHA-256 untuk seluruh 57 berkas dalam manifes cocok. Isi folder dist sama dengan hasil build.
- SHA-256 ZIP `53b6dce549d2efd062a5bdc63a9ace1d29cb3d61e8ae170b1f3b0cc96ac2a32d`.
- Pengujian layar menggunakan simulasi Chromium. Safari pada iPhone fisik dan peluncur BAT pada Windows fisik masih perlu diuji. Dua bundel JavaScript melebihi ambang peringatan Vite 500 kB.

[Rencana Tahap 46–48](pengembangan-lanjutan.md#usulan-lanjutan-20)
