# Evaluasi akhir dan rekap guru lokal

Ekstrak ZIP ke folder pendek, buka `JS`, lalu jalankan `JALANKAN_JELAJAH_SAINS.bat`. Build HTML sudah tersedia di dalam paket. Peluncur memerlukan Node.js 22.12 atau lebih baru. [Paket siap main Tahap 17](../unduhan/Jelajah-Sains-Tahap-17-Windows.zip)

## Evaluasi siswa

1. Buka **Kelas → Siapkan sesi baru** dan pilih bab atau episode. Sesudah misi tuntas, pilih **Evaluasi akhir** pada kartu misi atau lewat panel **Kelas**. Pada bab berepisode, evaluasi tiap episode terbuka setelah episode selesai. Evaluasi bab terbuka setelah seluruh syarat bab terpenuhi.
2. Baca bukti yang ditarik dari jurnal misi. Jawab soal konsep dan data. Gunakan tombol untuk menyusun urutan atau menjodohkan pilihan. Isi alasan singkat dan refleksi.
3. Tekan **Kirim Jawaban**. Jawaban, bukti, dan petunjuk konsep yang sempat dibuka disimpan untuk percobaan tersebut. Kategori yang perlu penguatan tampil berdasarkan jawaban terstruktur.
4. Pilih **Mulai perbaikan** untuk membuat percobaan berikutnya. Percobaan pertama tetap dapat dibuka setelah pindah sesi atau muat ulang. Petualangan menyediakan latihan dengan riwayat per profil. Sesi kelas memungkinkan guru menelaah alasan dan refleksi.

## Rekap guru

1. Pada **Kelas → Rekap guru lokal**, gunakan filter kelas, sesi, dan bab. Tabel mencantumkan kode kelompok, bukti, nilai percobaan pertama dan terakhir, serta status telaah. Sesi yang masih mengerjakan misi juga tampil.
2. Buka **Lihat percobaan → Telaah alasan dan refleksi**, pilih tingkat 0–3, dan isi catatan bila diperlukan. Selama telaah menunggu, label **Nilai Sementara** menampilkan poin dari soal terstruktur. Sesudah telaah, nilai memasukkan komponen refleksi.
3. Pilih satu sesi, lalu buka **Atur rubrik sesi**. Bobot awal adalah 30% konsep, 25% data, 25% pemecahan masalah, dan 20% penjelasan serta refleksi. Jumlah bobot harus 100%. Nilai dihitung dari jumlah bobot dikalikan tingkat masing-masing komponen dibagi tiga. Bobot sesi diterapkan pada semua percobaan dalam sesi itu. Rumus hanya memakai keempat komponen rubrik.
4. **Ekspor CSV** mengekspor hasil yang lolos filter, satu baris untuk setiap percobaan atau misi tanpa jawaban. File memakai UTF-8 dengan BOM, pemisah koma, dan teks bebas yang dikutip serta diperlakukan sebagai literal. Jika Excel memakai pemisah regional lain, pilih **Data → Dari Teks/CSV**, lalu pilih UTF-8 dan koma.

Jawaban, bukti, serta rubrik tersimpan pada perangkat dan alamat browser yang sama. Riwayat jawaban mengikuti kode sesi atau profil yang sedang digunakan. Satu kode yang dipakai untuk dua sesi tetap memiliki dua ID sesi. [Kontrak penyimpanan](backup-economy.md)

## Cakupan dan status telaah

**Rekap guru lokal → Cakupan dan telaah soal** menampilkan ID per butir, pertanyaan, acuan jawaban, dan sumber misi. Bank versi 1 mencakup 20 evaluasi bab dan 14 evaluasi episode. Setiap evaluasi mempunyai empat butir dengan sufiks K (konsep), D (data), P (pemecahan masalah), dan R (alasan serta refleksi). Seluruh 136 butir berstatus **Draf** sampai ditelaah guru. Telaah butir bank berbeda dari telaah jawaban siswa.

| Bab | Evaluasi episode |
| --- | --- |
| M01–M08 | Evaluasi masing-masing bab |
| M09 | E1 Pencernaan, E2 Pernapasan, E3 Peredaran Darah, E4 Ekskresi |
| M10–M14 | Evaluasi masing-masing bab |
| M15 | E1 Sinyal Saraf, E2 Struktur Reproduksi, E3 Pengaturan Suhu |
| M16 | E1 ROV, E2 Lift Hidraulik, E3 Pijakan, E4 Ponton |
| M17 | E1 Rangkaian, E2 Elektromagnet, E3 Energi |
| M18–M20 | Evaluasi masing-masing bab |

Sumber model tersedia pada panduan tiap misi. Tiga percontohan memeriksa jaringan makanan dan indeks mangsa, pencatatan laju napas, serta indikator proyek pemulihan. [M06](forest-food-web-review.md) · [M09](health-m09-review.md) · [M20](restoration-m20-review.md)

[Rekap percobaan awal dan perbaikan setelah telaah guru](evidence/assessment/01-rekap-guru.jpg)

## Verifikasi paket

Build produksi, 1.022 uji unit, dan 16 uji peluncur lulus. Paket yang diekstrak di Linux lulus uji Chromium dengan emulasi IFP untuk menyimpan percobaan, melanjutkan setelah muat ulang, mengubah bobot rubrik, menelaah jawaban, memfilter sesi, dan mengunduh CSV. Skenario Mode Kelas sebelumnya juga lulus pada paket yang sama.
