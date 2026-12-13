# Tahap 35 · Resolusi HD dan kamera Panorama

[Mainkan di HP atau laptop](https://yudika-web.github.io/game-jelajah-sains/) · [Unduh ZIP Windows/HTML](https://raw.githubusercontent.com/yudika-web/game-jelajah-sains/tahap-35/unduhan/Jelajah-Sains-Tahap-35-Windows.zip)

## Melihat lebih jauh di HP

Ketuk **−** dua kali dari 1× untuk melihat sekitar pada **0,6×**. Ketuk sekali lagi untuk membuka **Panorama 0,45×**. Putar HP ke posisi mendatar untuk melihat daerah di kedua sisi karakter.

![Panorama Kota Sains di HP mendatar](evidence/tahap-35/mendatar.png)

| Tujuan | Di HP | Di laptop |
| --- | --- | --- |
| Melihat lebih luas | Ketuk − atau rapatkan dua jari di dunia 3D | Gulir roda mouse ke bawah |
| Mendekat | Ketuk + atau renggangkan dua jari | Gulir ke atas |
| Kembali ke 1× | Ketuk angka di antara − dan + | Pilih Normal di Pengaturan |
| Merapikan arah kamera | Ketuk Kamera di bagian bawah | Tekan R |

Lima jarak yang tersedia adalah Dekat 1,25×, Normal 1×, Jauh 0,8×, Luas 0,6× dan Panorama 0,45×. Luas dan Panorama menaikkan sudut pandang supaya atap di sekitar pemain lebih jarang menghalangi. Kamera tetap menyesuaikan jarak ketika ada dinding. Saat pemeriksaan alat, percakapan, patroli, dan perjalanan khusus, kamera mengembalikan dua jarak terjauh ke Normal untuk sementara.

![Kamera Panorama di HP tegak](evidence/tahap-35/panorama.png)

## Membuat gambar lebih tajam

Buka ikon roda gigi, lalu **Tampilan dunia 3D → Resolusi**. Angka di bawah pilihan menunjukkan ukuran gambar 3D saat itu. Pilihan tersimpan di browser yang sama dan terpisah dari cadangan misi. Biarkan **Efek ringan** aktif di HP jika ingin mengurangi beban bayangan.

| Pilihan | Kapan digunakan |
| --- | --- |
| Otomatis | Pilihan awal. Di layar HP berkepadatan tinggi, game menargetkan 2× dan bisa turun ke 1,5× saat beban meningkat. |
| HD | Untuk detail objek. Mengikuti kepadatan layar hingga 3× dengan batas tiga juta piksel. Bisa menguras baterai dan memperlambat perangkat. |
| Hemat | Untuk HP yang panas atau tersendat. Resolusi maksimum 1× dan dapat turun lagi. |

![Mengatur resolusi di HP](evidence/tahap-35/resolusi.png)

### Contoh iPhone 13

Pada simulasi layar 390 × 844 dengan kepadatan 3×, tampilan lama mulai pada 390 × 844 piksel. Otomatis mulai pada 780 × 1688 piksel. HD menghasilkan 1170 × 2532 piksel saat tegak dan 2532 × 1170 piksel saat mendatar. Ukuran aktual bisa berbeda saat bilah browser terbuka atau game disematkan di dalam halaman web.

[Lihat tangkapan layar HD berukuran penuh](evidence/tahap-35/hd.png)

## Paket dan pemeriksaan

Di Windows, ekstrak ZIP, buka folder `JS`, lalu jalankan `JALANKAN_JELAJAH_SAINS.bat` dengan Node.js 22.12 atau lebih baru. Untuk bermain di HP, buka tautan game di bagian atas.

SHA-256 ZIP `afa6efa53a1a0d93be6d156a3e2875649b3273e7ba1c4a00b53af03aa892f710`

- TypeScript, build produksi, 1.124 tes unit dan 19 tes peluncur lulus. Sembilan skenario browser dari ZIP menguji kontrol, Pusat Misi, percakapan, resolusi, zoom, penyimpanan preferensi, hemat baterai, dan misi A13–A14.
- Uji tata letak memeriksa delapan ukuran layar dari 320 × 568 hingga 1024 × 768, termasuk simulasi area aman HP tegak dan mendatar. Gestur dua jari tidak menggerakkan karakter atau memutar kamera dalam uji tersebut.
- Dua pengujian tambahan pada 390 × 844 dan 1440 × 960 mengonfirmasi bahwa penggantian resolusi dan jarak kamera tidak mengubah progres misi dari cadangan v17.
- CRC dan 58 hash manifest ZIP cocok. Berkas web dalam paket sama dengan berkas yang disiapkan untuk GitHub Pages.
- Tampilan diuji dengan Chromium dan SwiftShader di Linux, termasuk simulasi kepadatan piksel, gerakan dua jari, rotasi dan area aman layar. Hasil tersebut belum mengukur kecepatan gambar, suhu atau konsumsi baterai di Safari pada iPhone fisik. Peluncuran BAT di Windows juga belum diuji.
- Vite memberi peringatan ukuran dua berkas JavaScript utama yang melebihi 500 KB setelah minifikasi.

[Lihat rangkuman pengembangan](pengembangan-lanjutan.md)
