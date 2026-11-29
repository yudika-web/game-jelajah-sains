# Tahap 10 · Simulasi lingkungan

## Cara membuka dan menggunakan model

1. Pilih **Pengaturan → Pratinjau skenario kelas**. Model juga tersedia di Peta sebagai **Cadangan air kebun** di W02, **Limpasan saluran** di W04, dan **Pasokan energi pos** di W06. Membuka model dari wilayah ketika misi terkait aktif menandai sumbernya sebagai latihan misi.
2. Pilih **Mulai skenario**. Bandingkan pratinjau keadaan tanpa perubahan dengan pratinjau tindakan untuk interval yang sama.
3. Pilih **Tanpa perubahan & maju** atau **Terapkan tindakan & maju**. Tabel mencatat kondisi awal, tindakan, menit virtual, dan pembacaan. Neraca menunjukkan masukan, penggunaan atau keluaran, sisa yang belum dilayani, dan kelebihan. Batang fisik pada alat 3D menunjukkan proporsi kapasitas dari pembacaan tersimpan.
4. Buka kembali model untuk melanjutkan interval terakhir. Menutup dialog atau tab menjeda karena waktu berjalan per tombol. Setelah delapan interval, pilih **Atur ulang skenario** dan konfirmasi untuk kembali ke keadaan awal model itu.

| Skenario | Awal | Tanpa perubahan | Pratinjau tindakan | Interval |
| --- | ---: | ---: | --- | ---: |
| Kebun kekurangan air | 250 mL | 100 mL | Pulihkan pasokan menjadi 300 mL per interval. Cadangan menjadi 400 mL setelah penggunaan dan penguapan. | 60 menit |
| Genangan di saluran | 20 mm | 24 mm | Buka saluran keluar model. Tinggi genangan turun menjadi 16 mm. | 1 menit |
| Pasokan energi pos berkurang | 2 Wh | 0 Wh | Tunda beban tambahan 2 W. Beban dasar 2 W dipenuhi oleh pasokan dan cadangan tetap 2 Wh. | 60 menit |

Angka adalah parameter simulasi pembelajaran. Petak genangan memiliki luas tetap 1 m², sehingga 1 L menambah tinggi 1 mm. Pos memakai penyimpan ideal berkapasitas 8 Wh. Air, tinggi, dan energi memakai skala visual sesuai kapasitas masing-masing. Telaah guru masih terbuka. [USGS · Runoff](https://www.usgs.gov/special-topics/water-science-school/science/runoff-surface-and-overland-water-runoff) · [Model saluran S15](boat-irrigation-review.md) · [Neraca energi M17-E3](workshop-energy-review.md)

## Audit pemakaian ulang

| Model yang tersedia | Keputusan dari audit |
| --- | --- |
| M03 Rumah Semai | Fungsi suhu menerima pengaturan peneduh, ventilasi, waktu, dan suhu awal. Empat skenario lama sudah menjadi variasi data dalam model kalor. Pola pembanding dan waktu tetap menjadi acuan desain. [Model kalor](../src/game/greenhouseModel.ts) |
| M06 Jaring Kehidupan | Model menghasilkan dua cuplikan populasi dan indeks pakan dengan satu perubahan. Cuplikan bisa menjadi variasi data untuk latihan ekologi sejenis. Variabel ekologinya khusus pada jaring makanan Rimba. [Model ekologi](../src/game/forestFoodMission.ts) |
| M14 Kebun Percobaan | Dosis 300 mL dipakai kembali sebagai besaran pasokan pemulihan. Tabel tinggi M14 bergantung pada hari dan kelompok percobaan. Skenario kekurangan air memakai neraca volume media dengan masukan, kebutuhan, dan luapan. [Percobaan Kebun](../src/game/gardenMission.ts) |
| S15 Misteri Saluran Irigasi | Batas aliran 4 dan 12 L/menit memakai data kondisi S15. Model genangan menambahkan simpanan air dengan neraca yang juga dipakai Kebun, lalu mengubah volume menjadi tinggi dari luas petak tetap. [Model debit](../src/data/irrigationContent.ts) |
| M17-E3 Energi untuk Pos Riset | Pasokan mendung 2 W, durasi, cadangan awal, dan kapasitas memakai konfigurasi E3. Skenario pos menggunakan fungsi konversi daya dan neraca penyimpan yang sama. Beban dasar dan beban tambahan menjadi parameter skenario. [Model energi](../src/game/energyModel.ts) |

Data skenario berada di katalog. Pemanggil misi dan kelas menyuplai identitas skenario dan sumber saat memulai. Mesin yang sama menghitung pratinjau, menerapkan tindakan, dan memvalidasi riwayat saat memulihkan data. Format v34 menambahkan catatan tingkat atas `environment`, dan impor v1–v33 pada profil yang sama mempertahankannya. Penyimpanan browser memakai transaksi yang sama dengan cadangan lain. [Katalog skenario](../src/data/environmentScenarios.ts) · [Mesin simulasi](../src/game/environmentSimulation.ts) · [Panduan cadangan](backup-economy.md)

## Hasil uji

- Build produksi, 956 tes unit, dan 16 tes launcher lulus. Tes unit mencakup satuan, neraca, batas kapasitas, penolakan klik ganda, jalur pendekatan, reset satu model, dan impor v33 dengan bukti misi lama.
- Uji Chromium dengan emulasi IFP mencakup peluncuran dari pengaturan kelas dan misi aktif, tiga wilayah, pratinjau tanpa perubahan catatan, indikator 3D sesudah simpan, penutupan dan pembukaan kembali tab, reset genangan, serta ekspor v34. Hasil ekspor memastikan M14, S15, M17-E3, dan riwayat hadiah tetap sama sebelum dan sesudah latihan. [Air kebun](evidence/environment-stage-10/01-air-kebun.jpg) · [Genangan](evidence/environment-stage-10/02-genangan.jpg) · [Energi](evidence/environment-stage-10/03-energi.jpg) · [Model Kebun 3D](evidence/environment-stage-10/04-stasiun-kebun.jpg)
- Tiga uji regresi Chromium lulus untuk cadangan M14, kontrol perahu S15, dan pemulihan interval M17-E3.
