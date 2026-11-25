# M05 · Album Kehidupan Rimba

Misi klasifikasi IPA kelas VII di W03 Rimba dan Gambut. Pak Damar menjelaskan cara memilih ciri yang bisa diamati. Kunci di Pondok Riset menghubungkan ciri dengan kelompok organisme.

## Cara bermain

1. Pilih **M05** pada **Misi aktif**. Masuk Rimba dari Kota. Temui Pak Damar di Pos Penjaga dan pilih **Terima album → Pinjam teropong**. Teropong gratis dan tercatat di Tas.
2. Pilih titik pengamatan dari Peta. Avatar berjalan ke titik aman di jalur. Pilih **Pakai Alat → Amati**, cari ciri pada pembesaran model, pilih cirinya, lalu tekan **Catat**. Jika keliru, petunjuk mengarahkan perhatian ke bagian tertentu.
3. Di Pondok Riset, pilih **Catat bacaan kunci**. Setelah keenam pengamatan tercatat, pasangkan setiap organisme dengan kelompok dan ciri pendukungnya.
4. Kembali ke Pak Damar. Bandingkan jumlah kaki capung dan laba-laba untuk menjelaskan pengelompokan, lalu serahkan album. Hadiah pertama adalah **100 XP dan 100 Koin Sains**.

| Titik aman | Model | Ciri yang diperiksa |
| --- | --- | --- |
| Ceruk Pakis | Pakis | Helaian dengan anak daun dan baris bintik penghasil spora pada tampak bawah |
| Ceruk Akar | Lumut | Bantalan hijau dan kapsul di ujung tangkai |
| Ceruk Habitat | Capung | Enam kaki, dua pasang sayap, dan ruas pada bagian tubuh yang memanjang |
| Tepi Restorasi | Tumbuhan berbunga | Mahkota dan benang sari |
| Jalur Papan Barat | Laba-laba | Delapan kaki dan dua bagian utama tubuh |
| Ceruk Muka Air | Katak | Kulit polos dan tungkai belakang panjang yang terlipat |

Pembesaran menampilkan ilustrasi model lokal dengan bentuk dan ukuran yang disederhanakan. Kunci berlaku untuk enam contoh yang dipilih. Identifikasi spesies di lapangan dapat memerlukan ciri dan sumber tambahan. Telaah guru masih terbuka. [OpenStax Biology 2e · Bryophytes](https://openstax.org/books/biology-2e/pages/25-3-bryophytes) · [Seedless Vascular Plants](https://openstax.org/books/biology-2e/pages/25-4-seedless-vascular-plants) · [Angiosperms](https://openstax.org/books/biology-2e/pages/26-3-angiosperms) · [Arthropods](https://openstax.org/books/biology-2e/pages/28-6-superphylum-ecdysozoa-arthropods) · [Amphibians](https://openstax.org/books/biology-2e/pages/29-3-amphibians)

## Pemulihan progres

Teropong, bacaan kunci, dan setiap ciri yang sudah dicatat bertahan saat muat ulang. Pembesaran yang sedang terbuka kembali ke langkah **Pakai Alat** sebelum pencatatan berikutnya. M05 memakai ID mandiri dan transaksi yang sama dengan penyimpanan misi lain serta dompet.

Cadangan v24 menyimpan album enam pengamatan. M05 v23 yang sudah selesai mempertahankan tiga catatan, klasifikasi, tanggal selesai, XP, dan receipt 100 koin. Profil v23 yang masih berjalan melanjutkan dari catatan sah yang sudah tersimpan. Cadangan v1–v22 dari profil yang sama mempertahankan M05 yang sudah ada. IndexedDB tetap skema 2. [Panduan penyimpanan](backup-economy.md)

## Dasar patch

Patch dibuat di atas sumber tag `w03-rimba-adventure` dan patch M04 Tahap 00. Format kompatibilitas diperiksa terhadap build W03–M05 v23. Dua fixture uji dihasilkan dengan menjalankan transisi M05 yang tersedia dalam paket v23, memuat kembali profil, lalu mengekspor melalui menu gim. Cakupan patch adalah M05 di jaringan jalur aman yang tersedia pada tag sumber.

## Hasil uji

Build produksi, 912 tes unit, dan 16 tes peluncur lulus. Pada build produksi, tiga skenario Chromium memeriksa penyelesaian enam pengamatan dengan satu sentuhan, koreksi jawaban, muat ulang, kesimpulan di jurnal, dan pembayaran sekali. Skenario penyimpanan menguji impor dua ekspor v23 serta profil v23 yang sudah ada di IndexedDB. Regresi browser M04 menuntaskan dua rute, pemulihan paket, dan impor cadangan. IFP diuji melalui emulasi browser.

[Pengamatan lumut](evidence/album/01-pengamatan-lumut.jpg) · [Klasifikasi enam organisme](evidence/album/02-klasifikasi.jpg) · [Album diterima](evidence/album/03-album-diterima.jpg)
