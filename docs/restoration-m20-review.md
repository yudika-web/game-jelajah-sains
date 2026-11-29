# M20 · Pulihkan Wilayah Jelajah

Proyek akhir IPA kelas IX. Pilih **M20** pada **Misi aktif** dan temui **Bu Nara** di Kota Sains. Untuk memulai dari kelas, buka **Pengaturan → Paket awal M20 → Gunakan paket data awal**. Paket dapat dipakai sejak profil baru dan mengisi data audit yang masih kosong.

| Indikator | Lokasi audit | Awal | Acuan |
| --- | --- | ---: | ---: |
| Sampah tercampur | Baki Audit Sampah di W04 Sungai dan Danau | 800 g | 300 g |
| Cadangan air media | Model Cadangan Air Kebun di W02 Kebun Kehidupan | 250 mL | 400 mL |
| Energi tersimpan | Model Pasokan Energi Pos di W06 Bengkel dan Energi | 2 Wh | 4 Wh |

Buka **Sumber audit dan pembanding** di Jurnal untuk meninjau asal setiap pembacaan. Jalur lapangan mengharuskan pemain mencatat ketiga indikator di lokasi. Di Jurnal, pilih **dua tindakan** lalu jalankan **dua interval, masing-masing 60 menit virtual**. Lembar ringkasan menampilkan keadaan awal dan akhir setiap indikator serta pembacaan per interval. Pemain memilih prioritas, mencocokkan alasannya dengan audit, dan menyebutkan satu keterbatasan. Laporan sah memberi **100 XP dan 100 Koin Sains** sekali.

| Tindakan dalam rencana | Sampah akhir | Air akhir | Energi akhir |
| --- | ---: | ---: | ---: |
| Pilah sampah dan pulihkan pasokan air | 200 g | 550 mL | 0 Wh |
| Pulihkan pasokan air dan jadwalkan ulang beban | 1.000 g | 550 mL | 4 Wh |
| Pilah sampah dan jadwalkan ulang beban | 200 g | 0 mL | 4 Wh |
| Pembanding tanpa tindakan | 1.000 g | 0 mL | 0 Wh |

Model sampah menerima 100 g per interval dan dapat mengalihkan hingga 400 g ke penampung terpilah. Pemulihan pasokan air memakai neraca Kebun dari Tahap 10. Model energi memakai pasokan mendung 2 W. Penjadwalan ulang menunda 3 W dan tetap melayani beban dasar 1 W. Proyek memakai pembacaan awal tersendiri serta neraca yang sama dengan pratinjau. Hasil memperlihatkan dampak parsial sesuai rencana yang dipilih. Semua angka adalah parameter simulasi pembelajaran. Telaah guru masih terbuka. [Fondasi model air dan energi](environment-stage-10-review.md) · [US EPA · Reduce, Reuse, Recycle](https://www.epa.gov/recycle)

Cadangan v35 memuat audit, rencana, pembacaan per interval, dan laporan M20. Setelah muat ulang, buka **Jurnal M20** untuk melanjutkan interval berikutnya. **Ulangi rencana** mengosongkan hasil uji aktif setelah konfirmasi dan tetap membawa data audit. Impor v1–v34 pada profil yang sama mempertahankan proyek. [Panduan cadangan](backup-economy.md)

## Hasil uji

Build produksi, 961 tes unit, dan 16 tes launcher lulus. Tes model memverifikasi ketiga pasangan tindakan, validasi audit dan laporan, pemulihan progres, dan hadiah sekali.

- Jalur paket kelas lulus di Chromium dengan mode IFP tersimulasi. Proyek dilanjutkan setelah muat ulang di tengah uji, alasan yang tidak cocok ditolak, dan laporan sampah–air diterima saat energi memburuk. [Ringkasan sampah–air](evidence/restoration/01-ringkasan-sampah-air.jpg)
- Jalur lapangan lulus di Chromium dengan mode IFP tersimulasi. Uji diblokir saat audit belum lengkap, lalu laporan air–energi diterima sesudah tiga audit dicatat di lokasi. [Audit belum lengkap](evidence/restoration/02-audit-belum-lengkap.jpg) · [Ringkasan air–energi](evidence/restoration/03-ringkasan-air-energi.jpg)
- Uji regresi Tahap 10 lulus di Chromium, mencakup indikator 3D, perjalanan antarkawasan, pemulihan setelah tab ditutup, dan reset skenario. [Dokumentasi Tahap 10](environment-stage-10-review.md)
