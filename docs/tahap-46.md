# Big Update 2.0 · Tahap 46 · Bos Wilayah

[Mainkan di browser](https://yudika-web.github.io/game-jelajah-sains/?v=46) · [Unduh ZIP Windows dan HTML](https://raw.githubusercontent.com/yudika-web/game-jelajah-sains/tahap-46/unduhan/Jelajah-Sains-Tahap-46-Windows.zip)

## Mulai bertarung

Pilih **Bos Wilayah** dari layar awal atau Pusat Misi. Semua bos tersedia sejak awal. Pilih tempo di bawah daftar bos. **Santai** memberi waktu lebih panjang untuk mempelajari tanda bahaya dan membalas. **Tantangan** memperpendek waktu tersebut. Pengaturan di menu ini berlaku selama sesi Bos Wilayah.

![Tombol Bos Wilayah dalam jendela laptop 1280 × 585](evidence/tahap-46/laptop.png)

| Tindakan | HP | Laptop |
| --- | --- | --- |
| Bergerak | Geser joystick atau ketuk tujuan | WASD, panah atau klik tujuan |
| Melesat saat peringatan | Hindar | Spasi |
| Membalas saat inti hijau | Pulsa | F |
| Menjeda dan membuka petunjuk | Jeda | P atau Esc |

Saat bidang merah muncul, **bergerak keluar dari jalur serangan**. Garis waktu menunjukkan sisa waktu peringatan. Hindar hanya tersedia sekali setiap peringatan. Tahan arah untuk memilih tujuan. Tanpa arah, pemain mencoba melesat ke tempat yang aman. Jauhi bidang merah sampai serangan berakhir.

Begitu inti berubah hijau, tekan Pulsa sebelum waktunya habis. Pemain otomatis membidik bos. Dua balasan tepat waktu menyelesaikan satu fase. Jika terkena serangan, satu hati berkurang dan bos langsung menyiapkan serangan berikutnya. Setelah energi habis, pilih **Coba lagi** atau **Ulangi · Santai**.

| Pilih bos | Hindari spora | Balas saat inti terbuka |
| --- | --- | --- |
| ![Menu HP](evidence/tahap-46/lobby.png) | ![Lingkaran spora](evidence/tahap-46/orchid1.png) | ![Tombol Pulsa aktif](evidence/tahap-46/orchidopen.png) |

## Mengenali sembilan pola

| Bos | Fase 1 | Fase 2 | Fase 3 |
| --- | --- | --- | --- |
| Ratu Duri di Kebun Kehidupan | Keluar dari lingkaran spora | Bergerak ke atas atau bawah untuk menghindari akar | Jauhi tiga kelompok spora dan jalur akar |
| Pari Badai di Pesisir | Bergeser dari jalur ombak | Masuk ke celah dua ombak | Bertahan di celah sempit sampai ombak lewat |
| Elang Dinamo di Bengkel dan Energi | Bergerak ke samping dari garis laser | Bergerak diagonal dari persilangan | Cari ruang di antara garis kisi |

![Jalur ombak Pari Badai di layar mendatar](evidence/tahap-46/manta1.png)

![Kisi laser Elang Dinamo](evidence/tahap-46/falcon3.png)

## Progres dan XP

Setiap fase yang pertama kali selesai memberikan **50 XP Ekspedisi**. Satu bos memberi 150 XP dan ketiga bos memberi 450 XP. Progres tercatat per bos. Keluar di tengah fase akan mengulang fase itu dari awal. Setelah menyelesaikan tiga fase, pilih **Main lagi** untuk mengulang tanpa menggandakan hadiah.

Untuk berganti lawan, buka **Jeda → Pilih bos**. Untuk melihat total XP, buka **Pusat Misi → Profil penjelajah**. Gunakan alamat dan browser yang sama untuk melanjutkan. Ekspor cadangan sebelum berpindah perangkat.

## Paket dan sematan situs

Ekstrak ZIP, pasang Node.js 24 LTS bila diperlukan dan jalankan `JS/JALANKAN_JELAJAH_SAINS.bat`. Untuk hosting statis mandiri, salin seluruh isi `JS/dist` beserta folder aset. Gunakan alamat GitHub Pages berikut untuk menyematkan game.

```html
<iframe
  src="https://yudika-web.github.io/game-jelajah-sains/?v=46"
  title="Jelajah Sains — Bos Wilayah"
  allowfullscreen
  style="display:block;width:100%;height:85dvh;min-height:390px;border:0">
</iframe>
```

## Verifikasi

- Kode game `ef00e98`. Pemeriksaan TypeScript, build relatif, 1.225 uji unit dan 19 uji peluncur lulus.
- Empat skenario Playwright dari ZIP lulus, mencakup Mode Kelas, layar awal pada 11 ukuran, kalah dan melanjutkan di laptop, serta kontrol sentuh hingga ketiga bos selesai dan satu fase diulang tanpa tambahan XP.
- Pengujian simulasi mencakup 99 posisi awal untuk masing-masing dari sembilan pola, gerak tanpa Hindar, kegagalan, waktu membalas dan penggabungan cadangan lama.
- CRC ZIP dan SHA-256 untuk 57 berkas dalam manifes cocok. Isi folder dist sama dengan hasil build.
- SHA-256 ZIP `9e167fff585a41413334f852c663d3fdde3de3e59b5d42ce95ffb6848692ddd7`.
- Uji browser menggunakan Chromium. Safari pada iPhone fisik dan peluncur BAT di Windows fisik masih perlu diuji. Vite melaporkan dua bundel JavaScript di atas ambang peringatan 500 kB.

[Rencana Tahap 47–48](pengembangan-lanjutan.md#usulan-lanjutan-20)
