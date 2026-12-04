# Cadangan, profil lokal dan Koin Sains

Cadangan aktif **v40** menyimpan jurnal habitat, kegiatan kebun, pajangan markas dan catatan kedua lokasi pancing. Impor v1–v39 mempertahankan kegiatan bebas pada profil yang sama. Versi v39 menambahkan S22–S24. Impor v1–v38 mempertahankan S22–S24 pada profil yang sama. Versi v38 menambahkan S17–S21. Impor v1–v37 mempertahankan S17–S21 pada profil yang sama. Versi v37 menambahkan S07–S12. Impor v1–v36 mempertahankan S07–S12 pada profil yang sama. Versi v36 menambahkan S01–S06. Impor v1–v35 mempertahankan latihan pada profil yang sama. Versi v35 menambahkan proyek M20. Impor v1–v34 mempertahankan M20 jika profil sama. Versi v34 menambahkan catatan simulasi lingkungan. Impor v1–v33 mempertahankan catatan tersebut jika profil sama. Versi v33 menambahkan M19. Impor v1–v32 mempertahankan M19 jika profil sama. Versi v32 menambahkan M18. Impor v1–v31 mempertahankan M18 jika profil sama. Versi v31 menambahkan M15. Impor v1–v30 mempertahankan M15 jika profil sama. Versi v30 menambahkan M12. Impor v1–v29 mempertahankan M12 jika profil sama. Versi v29 menambahkan M11. Impor v1–v28 mempertahankan M11 jika profil sama. Versi v28 menambahkan M10. Impor v1–v27 mempertahankan M10 jika profil sama. Versi v27 menambahkan M09. Impor v1–v26 mempertahankan M09 jika profil sama. Versi v26 menambahkan M08. Impor v1–v25 mempertahankan M08 jika profil sama. Versi v25 menambahkan M06. Impor v1–v24 mempertahankan M06 jika profil sama. Versi v24 menambahkan enam pengamatan M05. Impor v23 menerima album lama yang selesai maupun yang sedang berjalan. Impor v1–v22 mempertahankan M05 jika profil sama. Impor v1–v21 pada profil yang sama mempertahankan progres dan receipt M04 yang sudah ada. Versi v1–v20 juga mempertahankan M03. Reset M03 atau M04 mempertahankan receipt 100 XP dan transaksi 100 koin. IndexedDB tetap skema 2.

Gim memakai cadangan **v40**, model wallet **2** dan IndexedDB **2**. Cadangan tidak sama dengan versi database. Pembaruan mempertahankan store dan seluruh progres lama.

Untuk menyimpan hasil, buka **Pengaturan → Ekspor cadangan**. Tunggu hingga penyimpanan selesai. Berkas v40 memuat catatan bebas, S01–S12, S17–S24, M20, simulasi lingkungan, M19, M18, M15, M12, M11, M10, M09, M08, M06, M05, M04, M03, pembelian, kepemilikan, misi, penampilan, identitas profil lokal, wallet dan receipt hadiah. Gunakan berkas terbaru dari profil tersebut. ID profil bukan akun daring dan tidak memuat nama siswa.

Untuk memulihkan, buka **Pengaturan → Impor cadangan**. Data diperiksa seluruhnya sebelum perubahan disimpan. Jika ada kesalahan, aplikasi tidak menerapkan sebagian berkas. Batas berkas 5 MB. Misi yang tidak tercakup cadangan lama tetap dipertahankan.

- **v1–v18 tanpa ekonomi:** wallet saat ini dipertahankan. Hak misi sah yang belum tercatat dapat diberikan sekali. Impor berulang tidak menambah hadiah yang sama.
- **v19–v40 profil sama:** riwayat yang lebih lama tidak memangkas transaksi terbaru. Riwayat berurutan direkonsiliasi; saldo tidak dijumlahkan. Dua salinan offline yang bercabang dapat ditolak—gunakan cadangan dari riwayat yang sama dan paling baru.
- **Profil berbeda:** aplikasi menjelaskan bahwa pemulihan mengganti profil dan dompet, bukan mencampur saldo. Ekspor profil aktif dahulu jika ingin menyimpannya. Pilih Pulihkan untuk melanjutkan atau Batal. Checkpoint ledger profil yang pernah dipakai pada browser ini tetap diperiksa ketika profil dipulihkan kembali.

Reset hanya mengulang pembelajaran misi yang dipilih. Koin dan receipt hadiah pertama tetap ada. Status M16/M17 mengikuti episode yang selesai saat ini; reset satu episode dapat membuat status bab belum tuntas tanpa menarik kembali hadiah yang sudah sah.

Gunakan **satu tab permainan untuk menyimpan**. Jika tab lain sudah mengubah data, tab usang menampilkan tombol muat ulang dan tidak menimpa progres terbaru. Saldo baru muncul setelah transaksi berhasil. Jika penyimpanan gagal, jangan menganggap hadiah sudah masuk; pilih Coba simpan lagi. Jangan menghapus IndexedDB untuk mengatasi pesan ini.

Setelah memasang paket baru, tutup tab versi lama lalu buka ulang **http://localhost:5173**. `localhost`, `127.0.0.1`, IP LAN dan port berbeda memiliki penyimpanan berbeda. Bila berpindah alamat, ekspor pada alamat lama dan impor pada alamat baru.

Sistem ini lokal. Jika seluruh data browser dihapus atau cadangan lama dipakai pada perangkat baru, aplikasi tidak mengetahui transaksi yang tidak tercakup berkas tersebut. Tidak ada pemulihan akun dari server. Tahap 08 mempertahankan riwayat pengeluaran dan kepemilikan ketika mengimpor cadangan lama pada browser yang masih memiliki riwayat tersebut.


Mode Kelas menyimpan pengaturan, giliran, waktu aktif, bukti percobaan, serta dompet kelompok pada basis data lokal `jelajah-sains-kelas` versi 1. Ekspor melalui Pengaturan Petualangan tetap memakai cadangan petualangan v39. Sesi dapat dipilih kembali melalui panel **Kelas** pada perangkat dan alamat browser yang sama. [Panduan Mode Kelas](classroom-stage-16-review.md)

Evaluasi Tahap 17 menambah catatan jawaban terkunci, bukti saat pengiriman, bantuan konsep yang dibuka, dan telaah guru per percobaan. Rubrik disimpan per sesi. Catatan itu memakai basis data lokal yang sama dengan sesi kelas. Reset misi dan perbaikan jawaban mempertahankan percobaan yang sudah terkirim. Rekap CSV merangkum hasil sesuai filter, sedangkan ekspor cadangan v39 tetap mencakup progres Petualangan. [Panduan evaluasi dan rekap](assessment-stage-17-review.md)

Sesi LAN Tahap 18 menyimpan jawaban dan status pengiriman pada browser siswa. Laptop guru menyimpan hasil yang diterima, tanda terima, dan telaah LAN di basis data SQLite tersendiri. Untuk memulihkan seluruh rekap LAN, salin folder basis data sesudah peluncur dihentikan. [Lokasi penyimpanan dan pemulihan LAN](lan-stage-18-review.md)

## Tahap 08: pembelian dan kepemilikan

Tahap 08 memperkenalkan **v20**, model wallet **2**, skema IndexedDB tetap **2**. v19/model 1 dibaca sebagai ledger hadiah dengan kepemilikan berbayar kosong; receipt hadiah dan identitas tidak diganti. Semua format v1–v19 tetap diterima.

Pembelian menambahkan debit dan kepemilikan dalam transaksi yang sama. Saldo adalah jumlah hadiah dikurangi pembelian sah. Daftar `owned` wajib sama dengan ID barang pada receipt pembelian. Mengubah saldo, harga atau daftar barang sendiri membuat validasi menolak data.

Cadangan lama tanpa toko tidak menghapus pembelian yang sudah tersimpan. Untuk profil sama, ledger harus merupakan riwayat yang berurutan: versi lebih panjang dipertahankan, bukan kedua saldo dijumlahkan. Jadi impor backup sebelum belanja tidak mengembalikan koin yang sudah dibelanjakan. Dua riwayat bercabang ditolak sebelum ada perubahan. Pemulihan penampilan tetap harus didukung kepemilikan pada seluruh slot; ID barang yang tidak dikenal memakai pilihan dasar aman. Riwayat harga v1 tetap dipertahankan walaupun ketersediaan katalog kelak berubah.

Reset misi mempertahankan transaksi, barang dan penampilan. Pembelian gagal atau tab usang tidak menerapkan sebagian keadaan. Muat ulang data tersimpan jika tab lain sudah menulis; buka kembali toko untuk mencoba lagi. Tidak ada tombol koin gratis atau pembelian uang nyata.
