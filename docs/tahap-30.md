# Tahap 30 · Animasi karakter dan interaksi

[Mainkan](https://yudika-web.github.io/game-jelajah-sains/) · [Buka Galeri karakter](https://yudika-web.github.io/game-jelajah-sains/character.html) · [Unduh ZIP Windows](https://raw.githubusercontent.com/yudika-web/game-jelajah-sains/tahap-30/unduhan/Jelajah-Sains-Tahap-30-Windows.zip) · [Video enam gerakan](evidence/tahap-30/gerak.mp4)

## Menyapa di Kota Sains

Arahkan kamera ke warga di sekitar pemain. Jika tombol **Sapa** muncul, ketuk atau tekan **E**. Warga yang namanya tertera menoleh dan membalas setelah jeda singkat. Pemain tetap di tempat jika sedang diam. Mendekatlah hingga tombol berubah menjadi **Bicara** untuk membuka percakapan.

Tombol menggunakan ruang interaksi yang sudah ada. Sasaran sapaan dipilih di dalam bingkai kamera hingga jarak tujuh unit. Interaksi dengan orang dan objek dalam jangkauan langsung tetap diutamakan. Saat mengemudi, menyelam, atau membawa barang yang memakai tangan, selesaikan kegiatan itu dahulu. Sapaan tidak memberi bukti, koin atau XP.

![Percakapan dengan Bu Nara pada HP mendatar](evidence/tahap-30/dialog-hp.png)

Pada layar tegak, dialog warga berada di bawah kedua karakter. Di HP mendatar dengan lebar 500–700 piksel, geser isi dialog di sebelah kanan untuk mencapai pilihan di bawah. Saat dialog ditutup, kontrol jelajah muncul kembali. Pilih **Kurangi gerakan kamera & animasi** di Pengaturan untuk meniadakan ayunan langkah, kedipan dan pembesaran kamera percakapan secara otomatis.

## Galeri karakter

Buka **Pengaturan → Galeri karakter**. Pilih satu dari sebelas karakter, termasuk Bu Ratri. Galeri dibuka dengan pose netral. Ada sembilan gerakan yang bisa diputar dengan model permainan.

| Gerakan | Hal yang bisa diamati |
| --- | --- |
| Berjalan dan berlari | Ayunan lengan berlawanan dengan kaki, pijakan bergantian dan perbedaan panjang langkah |
| Menyapa | Lambaian, anggukan atau salam sesuai karakter |
| Membaca dan cek alat | Arah kepala dan gerakan tangan |
| Cek sampel dan ukur tinggi | Posisi benda saat lengan diangkat |
| Menanam dan menyiram | Tubuh membungkuk dan kemiringan penyiram |

Pilih **Jeda** untuk memeriksa satu pose dan **Putar** untuk melanjutkan. Pilih **0,5×** untuk memperlambat. Pada layar sempit, tombol **Depan**, **Samping**, dan **Belakang** mengganti sudut pandang. Pada layar luas, ketiga tampilan bergerak bersamaan. Galeri hanya membaca penampilan tersimpan.

![Galeri di laptop](evidence/tahap-30/galeri-laptop.png)

[Tampilan galeri di HP](evidence/tahap-30/galeri-hp.png) · [Sapaan di Kota](evidence/tahap-30/sapa.png)

## Pengujian

- Pemeriksaan TypeScript, build produksi, 1.075 uji unit dan 19 uji peluncur lulus.
- Pengujian gerak mencakup 15, 30, dan 60 langkah simulasi per detik, pijakan kaki, stabilitas alat, respons sembilan jenis warga, dan posisi karakter sesudah menyapa.
- Pemeriksaan ZIP memverifikasi CRC serta hash 58 berkas dengan manifest paket. Peluncur Node.js dijalankan dari ZIP yang diekstrak di Linux. Berkas BAT belum diuji langsung di Windows.
- Dari 14 skenario browser pada paket hasil ekstraksi, sembilan lulus saat dijalankan dengan dua pekerja. Tiga uji lainnya lulus saat diulang satu per satu. Dua pengujian lari dengan keyboard dan mode IFP lulus setelah diulang satu per satu pada layar 960 × 680 dengan rasio piksel 0,7 dan perekaman jejak dinonaktifkan. Pada setelan awal, pengujian melewatkan transisi kecepatan sebelum pemain tiba atau berhenti.
- Pengujian sentuh menggunakan Chromium dengan SwiftShader dan simulasi layar HP. Pengujian ini belum mengukur panas atau konsumsi baterai pada HP fisik.

[Lihat rencana Tahap 31–35](pengembangan-lanjutan.md)
