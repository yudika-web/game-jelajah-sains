# S17–S21 · Pesisir dan Geopark

Pilih **Misi aktif → Misi sampingan · Pesisir dan Geopark**. Gunakan langkah pada kartu misi atau **Jurnal → Ke langkah aktif** untuk menuju stasiun. Pesisir dicapai lewat dermaga Sungai dan Danau. Geopark dicapai melalui terminal Bengkel dan Energi.

| Misi | Mulai di | Bukti yang dicatat |
| --- | --- | --- |
| S17 · Tekanan pada Dua Kedalaman | Pesisir, **Pos kendali ROV** | Konsol darat memakai sensor virtual. Nol relatif di permukaan adalah 0 kPa. Pada kolom air laut yang sama, sensor membaca tekanan tambahan 20,5 kPa pada 2 m dan 41 kPa pada 4 m. |
| S18 · Cahaya Menembus Air | Pesisir, **Jendela bawah air** | Fotometer virtual berada pada 2 m dengan lampu dan posisi yang sama. Air jernih menghasilkan 4.000 lux dan air berpartikel 1.500 lux pada model. |
| S19 · Batuan di Rak Geopark | Geopark, **Sampel batuan** | Pemain mengamati dan mencatat tiga tekstur. A berbutir membundar dalam lapisan, B memiliki pita mineral terang–gelap, dan C berkristal saling mengunci. |
| S20 · Celah Rel Saat Suhu Berubah | Geopark, **Maket rel** | Celah sambungan berukuran 8 mm pada 20 °C dan 2 mm pada 70 °C. Ruas baja model memanjang 6 mm. Tampilan celah diperbesar agar perubahan mudah dibandingkan. |
| S21 · Rute Aman ke Titik Kumpul | Geopark, **Peta situasi** | Pada skenario sesudah hujan, pemain membaca kondisi tiga jalur, memilih B karena kering dan terbuka, mencatat penanda B di lokasi, lalu melapor di titik kumpul. |

S17 memakai rumus tekanan tambahan dari M16-E1. Pemain memakai sensor dari darat dan mengatur kedalamannya lewat tombol besar. S18 memakai jendela pengamatan Pesisir dan parameter iluminansi model. Data S20 memakai ruas baja awal 10 m, satu ujung tetap, dan koefisien linear 0,000012 per °C. [Model tekanan M16-E1](underwater-pressure-review.md)

Latihan S21 memakai koridor tengah Geopark dengan peta kondisi sesudah hujan. Pemain harus mencatat bukti di setiap lokasi. S21 menyimpan statusnya sendiri, termasuk fase setelah memilih rute dan sebelum tiba. [Model dan rute Geopark](geopark-review.md)

Cadangan **v38** menyimpan S17–S21 per ID. Setiap misi memberi **50 XP + 30 Koin Sains** pada penyelesaian pertama. [Panduan cadangan](backup-economy.md)

## Hasil uji

Build produksi, 1.001 tes unit, dan 16 tes launcher lulus. Tes unit memverifikasi pembacaan model, pendekatan ke seluruh stasiun, penutupan dua koridor S21, validasi bukti per ID, dan pemulihan profil dari v37.

- Uji Chromium dengan sentuhan IFP tersimulasi mengunjungi titik cahaya saat menyelam bebas dan menemukan bukti S17–S18 masih kosong. Setelah kembali ke darat, pemain menuntaskan kedua sesi instrumen. Ekspor menunjukkan rekaman M16-E1 dan S16 yang sama dengan data awal. [Tekanan relatif](evidence/coast-geopark-lessons/01-tekanan-relatif.jpg) · [Cahaya pada kedalaman tetap](evidence/coast-geopark-lessons/02-cahaya-tetap.jpg)
- Uji Geopark menuntaskan S19–S21. Pemain tiba terlalu awal tanpa mendapat bukti, ditolak saat memilih jalur C, lalu memulihkan pilihan B setelah muat ulang dan mengonfirmasi kedatangan. Ekspor mencatat kemajuan S19–S21 secara terpisah dari M13. [Perbandingan celah rel](evidence/coast-geopark-lessons/03-pemuaian-rel.jpg) · [Titik kumpul](evidence/coast-geopark-lessons/04-titik-kumpul.jpg)
- Uji regresi M13 lulus dari keberangkatan ke Geopark hingga pengamatan, rute evakuasi, laporan, dan pemulihan cadangan. [Panduan M13](geopark-review.md)
