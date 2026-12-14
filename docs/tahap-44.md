# Big Update 2.0 · Tahap 44 · Rimba Liar

[Mainkan di HP atau laptop](https://yudika-web.github.io/game-jelajah-sains/?v=44) · [Unduh ZIP Windows dan HTML](https://raw.githubusercontent.com/yudika-web/game-jelajah-sains/tahap-44/unduhan/Jelajah-Sains-Tahap-44-Windows.zip)

## Menentukan rute

Pilih **Rimba Liar** dari layar awal atau Pusat Misi. Kamu bisa menjelajah jalur W03, memilih urutan tiga suar dan menjauh dari lawan. Musuh menyerang langsung di jalur saat kamu mendekat. Eksperimen dan Mode Kelas tetap terpisah.

Buka **Peta** untuk melihat posisimu. Utara ada di sebelah kanan peta. Ketuk **Ke pos** untuk berpindah ke tempat aman di dekat suar yang belum aktif. Pilih **Lacak** untuk mendekati lawan atau berjalan sendiri. Saat bertarung, menjauh lebih dari 10 meter dari pusat wilayah musuh akan mengakhiri pertempuran dan memulihkan energi lawan.

![Peta dalam posisi mendatar](evidence/tahap-44/mapwide.png)

## Mengendalikan pemain

| Tindakan | HP | Laptop |
| --- | --- | --- |
| Bergerak dan membatalkan Lacak | Joystick atau ketuk tanah | WASD, panah atau klik tanah |
| Memilih pos atau mengikuti jalan | Peta atau Lacak | M atau R |
| Menghindar | Arahkan joystick lalu tekan Hindar | Tahan arah lalu tekan Spasi |
| Menahan satu serangan biasa | Perisai | Q |
| Membalas ketika inti terbuka | Pulsa | F |
| Menjeda atau memperlebar pandangan | Jeda → Perluas pandangan | P → Perluas pandangan |

Jika kamu menekan Hindar tanpa menentukan arah, pemain akan mencoba mencari ruang kosong. Perhatikan waktu tunggu pada tombol. Untuk berlatih dengan waktu reaksi lebih lama, pilih **Pengaturan → Tempo pertarungan 3D → Santai** sebelum masuk Rimba Liar.

| Peta HP | Drone Prisma | Sulur Spora |
| --- | --- | --- |
| ![Peta dan pilihan pos](evidence/tahap-44/map.png) | ![Garis bidik drone](evidence/tahap-44/warn.png) | ![Lingkaran spora](evidence/tahap-44/root0.png) |

## Memulihkan suar dan menghadapi bos

| Wilayah | Cara menghindar | Bonus selama perjalanan |
| --- | --- | --- |
| Lembah Kabut | Geser ke samping dari garis bidik Drone Prisma | Hindar pulih dalam 1,65 detik |
| Ceruk Akar | Keluar dari lingkaran Sulur Spora | Waktu membalas bertambah 0,6 detik |
| Titian Batu | Bergerak melintang saat Kumbang Kristal menerjang | Perisai pulih dalam 4 detik |

![Terjangan Kumbang Kristal](evidence/tahap-44/pass0.png)

Setelah ketiga suar menyala, datangi **Reruntuhan Gema**. Ratu Geoda memiliki tiga inti. Hindari atau tahan terjangan, lalu balas dengan Pulsa. Jika masih ada inti, gema akan muncul di posisimu. Segera keluar dari lingkaran ungu. Perisai biasa tidak dapat menahannya.

| Gema Ratu Geoda | Setelah menang |
| --- | --- |
| ![Gema ungu](evidence/tahap-44/echo0.png) | ![Mahkota Rimba](evidence/tahap-44/crowndone.png) |

Progres disimpan setiap kali satu suar atau bos selesai. Pertempuran yang terputus dimulai ulang. Penyelesaian pertama memberikan 25 XP per suar dan 75 XP untuk bos, total 150 XP Ekspedisi. **Main lagi** mengulang rute tanpa menggandakan XP. Untuk melanjutkan di perangkat atau alamat web lain, ekspor lalu impor cadangan.

## Paket lokal

Ekstrak ZIP, pasang Node.js 24 LTS bila diperlukan dan jalankan `JS/JALANKAN_JELAJAH_SAINS.bat`. Gunakan alamat yang dibuka oleh peluncur. Untuk hosting statis, unggah isi `JS/dist` beserta folder aset. Jangan membuka berkas HTML langsung dari dalam ZIP.

[Rencana pengembangan berikutnya](pengembangan-lanjutan.md#usulan-lanjutan-20)

## Menyematkan game di situs

Gunakan alamat GitHub Pages. Sisakan tinggi yang cukup untuk tombol sentuh. Klik atau ketuk di dalam game agar kontrol menerima masukan.

```html
<iframe
  src="https://yudika-web.github.io/game-jelajah-sains/?v=44"
  title="Jelajah Sains — Rimba Liar"
  allowfullscreen
  style="display:block;width:100%;height:85dvh;min-height:390px;border:0">
</iframe>
```

Sebagian browser memisahkan penyimpanan di dalam sematan dan tab mandiri. Simpan cadangan sebelum berpindah.

## Hasil pemeriksaan

- Kode sumber game `d5af158`. Pemeriksaan TypeScript, build relatif, 1.215 pengujian unit dan 19 pengujian peluncur lulus.
- Sembilan skenario Playwright dari hasil ekstraksi ZIP lulus, termasuk Pusat Misi, Bab I di dalam sematan, profil, perlengkapan bos dan Rimba Liar.
- Simulasi Chromium mencakup perjalanan kaki melewati ketiga suar, pilihan rute lain melalui Peta, lanjut setelah memuat ulang, perubahan orientasi, pertarungan Ratu Geoda, perolehan 150 XP dan mundur dengan WASD.
- Arsip berisi 58 berkas termasuk manifes. CRC ZIP dan SHA-256 untuk 57 berkas dalam manifes telah diperiksa. Isi folder dist sama dengan hasil build.
- SHA-256 ZIP `71e8f42e4d65284f2539b93999104b3d1e6e65f428c43fe60f9a0b168583b2da`.
- Performa perangkat fisik, Safari di iPhone 13 dan peluncuran BAT di Windows masih perlu diuji. Build memberi peringatan ukuran untuk dua bundel JavaScript di atas 500 kB.
