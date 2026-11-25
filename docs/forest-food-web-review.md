# M06 · Jaring Kehidupan

Misi ekologi IPA kelas VII di W03 Rimba dan Gambut. Pak Damar meminta pemain menyelidiki penurunan belalang di petak restorasi.

## Cara bermain

1. Pilih **M06 · Jaring Kehidupan**, masuk Rimba, lalu terima tugas dari Pak Damar. Catat bacaan di **Log Pos Penjaga**. Log membedakan produsen, konsumen, dan pengurai.
2. Buka alat pengamatan virtual di **Jalur Papan**. Amati daun, belalang, dan ulat. Di **Lahan Restorasi**, catat sumber petak, lalu amati katak dan jamur dengan alat yang tersedia. Pilih peran dan catat setiap bukti. Kedua alat gratis dan terletak di tepi jalur.
3. Di **Pondok Riset**, pilih sumber makanan kemudian pemakannya untuk memasang satu panah. Dua rantai yang terhubung berbagi tumbuhan dan katak. Serasah memiliki panah terpisah menuju jamur pengurai.
4. Buka simulasi, periksa kondisi awal, kurangi populasi belalang satu langkah, lalu catat hasil. Pilih kesimpulan dan tindakan restorasi berdasarkan jalur dan angka. Hadiah pertama adalah **100 XP dan 100 Koin Sains**.

| Indikator model | Awal | Sesudah satu langkah |
| --- | ---: | ---: |
| Belalang (individu) | 12 | 4 |
| Ulat (individu) | 8 | 8 |
| Indeks ketersediaan mangsa katak | 20 | 12 |

Perubahan langsung dalam skenario adalah penurunan jumlah belalang. Dampak pada petak adalah berkurangnya indeks mangsa katak, dengan jalur ulat masih tersedia. Indeks model menjumlahkan kedua mangsa dengan bobot sama. Nilai ini tidak memprediksi perubahan jumlah katak, musim, kemampuan reproduksi, aliran energi yang sebenarnya, atau respons seluruh ekosistem. Pemain memilih mempertahankan keragaman tumbuhan dan ceruk yang mendukung lebih dari satu jalur makanan. Telaah guru masih terbuka. [OpenStax Biology 2e · Aliran energi melalui ekosistem](https://openstax.org/books/biology-2e/pages/46-2-energy-flow-through-ecosystems)

## Simpan dan pulihkan

Bacaan, setiap pengamatan sah, panah, dan fase simulasi disimpan bersama progres misi. Muat ulang kembali ke posisi awal Rimba. Peta dapat membawa pemain kembali ke Pondok Riset dan melanjutkan fase yang telah disimpan. Jurnal menampilkan hasil simulasi setelah pemain mengesahkan data.

Cadangan v25 menambahkan M06. Impor v1–v24 mempertahankan M06 untuk profil yang sama. M05 dan W03-LOG01 tetap memiliki rekaman tersendiri. IndexedDB tetap skema 2. [Panduan cadangan](backup-economy.md)

## Hasil uji

Build produksi, 915 tes unit, dan 16 tes peluncur lulus. Chromium menuntaskan M06 dari ZIP yang diekstrak ke jalur dengan spasi dan karakter non-ASCII, melalui kontrol IFP emulasi. Pengujian memeriksa penolakan panah saat bukti masih kurang, pembalikan panah, koreksi klasifikasi dan kesimpulan, pemulihan simulasi setelah muat ulang, serta satu receipt hadiah. Permainan memakai berkas lokal selama uji. [Pengamatan restorasi](evidence/forest-food/01-pengamatan-restorasi.jpg) · [Jaring makanan](evidence/forest-food/02-jaring-makanan.jpg) · [Data dan penyelesaian](evidence/forest-food/03-data-dan-hadiah.jpg)
