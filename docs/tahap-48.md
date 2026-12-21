# Big Update 2.0 · Tahap 48 · Lingkungan dan kinerja

[Mainkan di HP atau laptop](https://yudika-web.github.io/game-jelajah-sains/?v=48) · [Unduh ZIP Windows dan HTML](https://raw.githubusercontent.com/yudika-web/game-jelajah-sains/tahap-48/unduhan/Jelajah-Sains-Tahap-48-Windows.zip)

Pilih **Bos Wilayah → Pari Badai**. Saat jalur merah muncul, geser joystick ke samping atau tekan A atau D. Jika terdesak, gunakan **Hindar** (Spasi). Tunggu inti hijau, lalu tekan **Pulsa** (F). Putar HP untuk melihat kapal riset di luar arena. Garis emas tetap menandai batas gerak pemain.

![Pari Badai dan kapal riset di Pesisir](evidence/tahap-48/mantawide.png)

## Tiga arena

| Ratu Duri | Pari Badai | Elang Dinamo |
| --- | --- | --- |
| ![Dua air mancur dan jembatan](evidence/tahap-48/orchid.png) | ![Mercusuar, riak air, pelampung dan perahu](evidence/tahap-48/manta.png) | ![Turbin, kisi logam dan kumparan](evidence/tahap-48/falcon.png) |
| Keluar dari lingkaran spora. | Cari jalur yang bebas ombak. | Menyampinglah untuk menghindari laser. |

[Tampilan mendatar Ratu Duri](evidence/tahap-48/orchidwide.png) · [Tampilan mendatar Elang Dinamo](evidence/tahap-48/falconwide.png) · [Strategi tiap bos](tahap-46.md) · [Pohon kemampuan](tahap-47.md)

## Jalur penjelajahan

| Rimba Liar | Gua Kristal |
| --- | --- |
| ![Jalur tanah menuju suar pertama](evidence/tahap-48/wild.png) | ![Simpang dengan gugus mineral](evidence/tahap-48/cave.png) |
| Cari jejak satwa, bayangan dedaunan dan bunga di sepanjang jalan. Gunakan **Jeda → Perluas pandangan** untuk melihat area yang lebih luas. | Gugus mineral biru dan ungu mengelilingi simpang. Ketuk **Azur** atau **Kecubung** untuk memulai teka-teki cermin. |

Tangkapan layar diambil dari permainan dalam Chromium pada ukuran 390 × 844 dan 844 × 390 piksel CSS. Detail baru bersifat visual. Aturan benturan, progres dan hadiah tetap sama.

## Memilih pengaturan

Buka **Pengaturan → Resolusi** dari Kota Sains. Pengaturan berlaku juga di Bos Wilayah, Gua Kristal dan Kubah Pasang.

| Tujuan | Pilihan | Dampak |
| --- | --- | --- |
| Menjaga respons saat beban berubah | **Otomatis** | Game menurunkan resolusi 3D setelah beberapa gambar lambat berturut-turut, lalu menaikkannya kembali saat beban turun. Ukuran tombol tetap. |
| Mengutamakan detail di HP | **HD** | Ketajaman tetap hingga 3× kerapatan piksel CSS dengan batas tiga juta piksel. Pada layar 390 × 844 dengan kerapatan 3×, dunia utama memakai 1170 × 2532 piksel. Arena menyesuaikan luas ruang di antara kontrol. |
| Mengurangi beban perangkat | **Hemat** | Maksimal satu piksel per piksel CSS dan 1,65 juta piksel untuk seluruh tampilan 3D. |
| Membatasi pembaruan gambar | **Hemat baterai** | Target maksimal 30 gambar per detik selama permainan aktif. Dapat digabung dengan HD. |
| Mengurangi animasi | **Kurangi gerakan kamera & animasi** | Gua Kristal berhenti menggambar ulang saat diam. Gerakan pemain, perubahan teka-teki dan rotasi layar memperbarui tampilan kembali. |

## Memasang di situs atau laptop

```html
<iframe
  src="https://yudika-web.github.io/game-jelajah-sains/?v=48"
  title="Jelajah Sains — Petualangan 2.0"
  allowfullscreen
  style="display:block;width:100%;height:85dvh;min-height:390px;border:0">
</iframe>
```

![Layar awal di dalam iframe 1280 × 497](evidence/tahap-48/embed.png)

Dalam uji lokal dengan halaman induk dan game di dua port berbeda, semua tombol layar awal terlihat dan bisa dijangkau tanpa menggulir. Ukuran area sematan yang diuji adalah 940 × 434, 1024 × 435, 1280 × 497 dan 1366 × 553.

![Arena Ratu Duri dalam sematan laptop 1366 × 553](evidence/tahap-48/laptop.png)

Untuk hosting mandiri, unggah seluruh isi folder `JS/dist` dari ZIP. Di Windows, ekstrak ZIP, pasang Node.js 24 LTS bila diperlukan dan jalankan `JS/JALANKAN_JELAJAH_SAINS.bat`. Gunakan alamat dan browser yang sama untuk melanjutkan progres. Ekspor cadangan di Pengaturan sebelum berpindah alamat.

## Verifikasi

### Beban grafis tambahan

Game menggabungkan bagian dekorasi statis sebelum menggambar arena. Tabel ini menghitung geometri dekorasi baru secara terpisah. Lantai latar memakai satu bidang bertekstur tambahan di setiap lokasi.

| Lokasi | Bagian sebelum digabung | Kelompok setelah digabung | Segitiga |
| --- | ---: | ---: | ---: |
| Ratu Duri | 591 | 4 | 13.880 |
| Pari Badai | 291 | 4 | 11.240 |
| Elang Dinamo | 632 | 4 | 17.604 |
| Gua Kristal | 293 | 4 | 5.110 |

Pengujian memeriksa posisi dekorasi terhadap batas arena, alokasi ulang gambar saat rotasi, pemulihan resolusi Otomatis, mode HD dan batas 30 gambar per detik pada simulasi layar 60, 90, 120 dan 144 Hz.

### Uji pada perangkat fisik

Pengujian Safari di iPhone 13, Chrome di HP Android dan peluncur Windows pada laptop fisik masih terbuka. Mainkan dua menit di Kota Sains, dua menit di Rimba Liar, dua menit di Gua Kristal dan empat menit di Bos Wilayah. Putar HP atau kecilkan jendela di setiap lokasi. Catat ketajaman, respons kontrol, keterbacaan peringatan serta suhu dan baterai awal dan akhir bila tersedia. [Lembar pengukuran](tahap-43.md#protokol-uji-fisik-yang-masih-terbuka).

### Hasil otomatis

- Kode game `eaedfea`. TypeScript dan build dengan alamat aset relatif lulus. Vite melaporkan dua bundel JavaScript di atas ambang peringatan 500 kB.
- CRC ZIP dan 57 nilai SHA-256 cocok. Isi `JS/dist` identik dengan hasil build. Diagnostik Node.js 24 di Linux menemukan game dan galeri karakter.
- SHA-256 ZIP `d2ff134746d045dfb5db9bc4ee3a771d25830697dfbe0ee4c03cfdd4cf28cc12`.
- Sebanyak 1.247 uji unit dalam 77 berkas lulus dengan `npm test -- --testTimeout=120000 --maxWorkers=1`. Seluruh 19 tes peluncur juga lulus.
- [Data uji 10 menit](evidence/tahap-48/soak.json) mencakup tiga sesi Chromium dengan SwiftShader. Tiap sesi memiliki sepuluh pengamatan satu menit. Seluruh 30 pengamatan mencatat gambar baru, tanpa kehilangan konteks WebGL pada kanvas aktif, tab tersembunyi atau galat halaman.
- Dua profil HP bergantian antara tegak dan mendatar pada 390 × 844 (3×) dan 360 × 800 (2×). Profil laptop berpindah antara 940 × 510 dan 1280 × 585. Enam menit awal menggunakan Otomatis di Kota Sains, Rimba Liar dan Gua Kristal. Empat menit terakhir memakai HD di Bos Wilayah. Pada profil 390 × 844, area pertarungan HD memakai 1170 × 1839 saat tegak dan 2532 × 879 saat mendatar.
- Tiga browser berbagi CPU dengan proses pengujian lain dan menggambar lewat perangkat lunak. Laju gambar rata-rata per menit hanya 0,62–2,03 FPS. Angka ini menggambarkan beban lingkungan uji. Kelancaran pada perangkat fisik belum terukur. Untuk mengulang pengujian, sajikan folder `dist` di port 5280 dan jalankan `CHROMIUM_PATH=/usr/bin/chromium node scripts/measure-stage48.mjs http://127.0.0.1:5280`.
- Enam skenario Playwright di Chromium lulus dari hasil ekstraksi ZIP. Cakupannya meliputi 11 ukuran layar awal, HD dan rotasi di dunia utama, kendali dan jeda Bos Wilayah, rotasi dan penghematan gambar Gua Kristal, percobaan ulang di Kubah Pasang serta gerakan dan zoom Rimba Liar. Skenario kekalahan bos di laptop melewati batas 45 detik saat tiga simulasi lain berjalan. Skenario yang sama lulus setelah simulasi selesai, tanpa mengubah kode atau batas waktu.
