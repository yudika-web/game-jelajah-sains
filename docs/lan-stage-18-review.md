# Kelas lewat LAN dan pengumpulan hasil

## Guru

1. Jalankan `JALANKAN_JELAJAH_SAINS.bat` pada laptop guru. Game dapat dimainkan seperti biasa melalui `http://localhost:5173`, termasuk saat internet terputus.
2. Buka `http://localhost:5173/#guru` atau **Kelas → Panel Guru LAN** pada laptop itu. Masukkan kunci guru dari jendela peluncur. Peluncur memperbarui kunci setiap kali server dimulai.
3. Pilih kelas dan bab atau episode, lalu **Buat sesi LAN**. Jika peluncur mendeteksi beberapa alamat IPv4, pilih alamat jaringan sekolah. Tampilkan QR atau bagikan tautan dan kode sesi. QR dibuat di browser dan memuat alamat serta kode sesi.
4. Gunakan **Muat ulang hasil** untuk melihat pengiriman baru. Buka **Telaah alasan dan refleksi** untuk memberi nilai refleksi 0–3. Rekap LAN memakai bobot 30% konsep, 25% data, 25% pemecahan masalah, dan 20% refleksi. **Ekspor CSV LAN** menyertakan status telaah dan ID bukti penerimaan setiap percobaan.

Panel Guru LAN menerima akses dari alamat loopback pada laptop peluncur. Perangkat siswa membuka alamat IPv4 sekolah yang ditampilkan. Dalam jaringan HTTP ini, gunakan kode kelompok dan teks evaluasi seperlunya. Jika alamat siswa berubah, gunakan kembali alamat semula untuk mengakses jawaban dan tanda terima dari browser perangkat itu.

## Siswa

1. Sambungkan perangkat ke jaringan sekolah yang sama. Pindai QR atau buka tautan guru. Masukkan kode kelompok yang diberikan. Satu kode kelompok memakai satu browser pada setiap sesi.
2. Tuntaskan misi dan **Kirim Jawaban** pada formulir evaluasi. Browser menyimpan jawaban dan membuat antrean lokal. Buka **Hasil untuk guru**, lalu pilih **Kirim ke guru**.
3. Buka **Kelas → Hasil untuk guru** setelah memuat ulang untuk melihat status terakhir.

| Status | Arti |
| --- | --- |
| Belum Dikirim | Jawaban telah tersimpan di browser dan siap dikirim. |
| Mengirim | Browser sedang menghubungi peluncur. |
| Terkonfirmasi | Server mengembalikan tanda terima untuk ID percobaan. |
| Gagal | Server menolak permintaan dengan alasan yang dapat diperiksa. |
| Belum Dapat Dipastikan | Koneksi atau balasan terputus. Pilih **Periksa bukti** atau **Kirim ulang**. |

Server memeriksa versi bank, ruang lingkup sesi, struktur jawaban, dan ukuran bukti. Nilai terstruktur dihitung dari bank soal server. Pengulangan dengan pasangan ID sesi dan ID percobaan mengembalikan tanda terima yang sama ketika datanya sama.

## Cadangan dan pemulihan

Hentikan peluncur sebelum menyalin folder database. Pada Windows, folder bawaan berada di `%LOCALAPPDATA%\Jelajah-Sains\kelas-lan`. Pada Linux, foldernya `$XDG_DATA_HOME/Jelajah-Sains/kelas-lan` atau `~/.local/share/Jelajah-Sains/kelas-lan`. Jika ingin membuka salinan cadangan, tentukan folder itu melalui variabel `JELAJAH_LAN_DATA_DIR` sebelum meluncurkan game. Buka panel dengan kunci guru dari peluncuran baru. Untuk kelanjutan di perangkat siswa, gunakan alamat browser yang sama.

Data penerimaan dan catatan telaah terhubung pada satu database di luar folder aset. CSV menyediakan salinan rekap yang bisa dibaca di Excel. Gunakan impor **Dari Teks/CSV** dengan UTF-8 dan pemisah koma.

QR memakai QR Code Generator for JavaScript dengan lisensi MIT. [Pustaka dan lisensi](../public/licenses/qrcode-generator.txt)
