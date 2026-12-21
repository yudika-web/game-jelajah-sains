#!/usr/bin/env python3
"""Create a short-path ready-to-play ZIP. Python is only required by the packager."""
from pathlib import Path, PurePosixPath
import argparse, hashlib, json, re, subprocess, zipfile

ROOT = Path(__file__).resolve().parent.parent
PREFIX = 'JS/'
MAX_MEMBER = 64

def package(output):
    files = {}
    for name in ['JALANKAN_JELAJAH_SAINS.bat', 'DIAGNOSTIK_JELAJAH_SAINS.bat']:
        data = (ROOT / name).read_bytes()
        assert data.count(b'\r\n') == data.count(b'\n') > 0, name
        files[name] = data
    for name in ['common.mjs', 'launch.mjs', 'static-server.mjs', 'lan-server.mjs', 'lan-storage.mjs']:
        files['scripts/local/' + name] = (ROOT / 'scripts/local' / name).read_bytes()
    files['scripts/local/diagnose.mjs'] = (ROOT / 'scripts/local/diagnose-runtime.mjs').read_bytes()
    for name in ['index.html', 'character.html']:
        if not (ROOT / 'dist' / name).is_file():
            raise RuntimeError('Run npm run prepare:local before packaging; dist is incomplete.')
    for file in sorted((ROOT / 'dist').rglob('*')):
        if file.is_file():
            if file.is_symlink():
                raise RuntimeError('Symlink not allowed: ' + str(file))
            files['dist/' + file.relative_to(ROOT / 'dist').as_posix()] = file.read_bytes()
    files['package.json'] = b'{"name":"jelajah-sains-ready","private":true,"type":"module","engines":{"node":">=22.12.0"}}\n'
    files['PENGEMBANGAN.md'] = (ROOT / 'docs' / 'pengembangan-lanjutan.md').read_bytes()
    files['BACA_DULU.txt'] = (
        'JELAJAH SAINS - PAKET SIAP MAIN\r\n\r\n'
        '1. Ekstrak seluruh ZIP ke folder pendek, misalnya C:\\Game.\r\n'
        '   Buka folder JS yang dihasilkan. Jangan menjalankan dari dalam ZIP.\r\n'
        '2. Jika Node.js belum ada, pasang Node.js 24 LTS dari https://nodejs.org/\r\n'
        '3. Klik ganda JALANKAN_JELAJAH_SAINS.bat.\r\n'
        '   Build sudah disertakan: tidak perlu npm ci, build atau persiapan.\r\n'
        '4. Biarkan jendela server terbuka selama bermain. Ctrl+C menghentikannya.\r\n'
        '   Jika bermasalah, buka DIAGNOSTIK_JELAJAH_SAINS.bat.\r\n\r\n'
        '2.0 Tahap 48 memperbarui Bos Wilayah, Rimba Liar dan Gua Kristal.\r\n'
        'Di Pengaturan, pilih Resolusi Otomatis, HD atau Hemat. Pilihan Hemat baterai\r\n'
        'membatasi gambar hingga 30 FPS saat bermain.\r\n\r\n'
        '2.0 Pohon kemampuan ada di Pusat Misi, Profil penjelajah dan Bos Wilayah.\r\n'
        'Pilih Gesit, Penjaga atau Pemburu di Gaya cepat, lalu tekan Simpan.\r\n'
        'Gabungkan cabang atau atur ulang gratis. Efek aktif di Bos Wilayah dan Rimba Liar.\r\n\r\n'
        '2.0 Bos Wilayah tersedia di layar awal dan Pusat Misi. Pilih bos dan tempo.\r\n'
        'Gerak dengan WASD atau ketuk arena, Spasi untuk Hindar, F untuk Pulsa saat\r\n'
        'inti hijau. Tekan P untuk jeda. Setiap fase selesai disimpan otomatis.\r\n\r\n'
        '2.0 Gua Kristal tersedia di layar awal dan Pusat Misi. Pilih Azur atau Kecubung.\r\n'
        'Ketuk nomor cermin, lalu Putar atau F. Arahkan sinar ke kristal jingga untuk\r\n'
        'membuka Jantung Surya. Progres tersimpan otomatis. P membuka Jeda.\r\n\r\n'
        '2.0 Rimba Liar tersedia di layar awal dan Pusat Misi. M membuka Peta, R untuk Lacak.\r\n'
        'Hindar dengan Spasi, tahan serangan dengan Q, balas dengan F. P membuka Jeda.\r\n'
        'Pulihkan tiga suar untuk melawan Ratu Geoda. Keluar dari lingkaran ungu.\r\n\r\n'
        'Buka Pusat Misi dan pilih A00 Arena Latihan Rimba untuk berlatih melawan\r\n'
        'Drone Patroli dan Sulur Pelontar. Gunakan F untuk pulsa dan G untuk perisai.\r\n\r\n'
        'Mulai rangkaian Bab I dari A01 di Pusat Misi. Checkpoint memulihkan langkah.\r\n'
        'A02: dekati tiga relai dengan joystick, WASD atau Lacak (R). Tekan F untuk berinteraksi.\r\n'
        'A03: pilih jalur, hindari bola drone atau tekan Q, lalu balas dengan F saat inti hijau.\r\n'
        'Di stasiun angin, perhatikan pita dan posisi penjaga. Buka Info untuk jeda.\r\n'
        'A03 > Latih Penjaga Kanopi: pilih satu dari tiga fase di titian 3D.\r\n'
        'Buka Bekal sebelum mulai. Coba semua pilihan di latihan tanpa mengubah profil.\r\n'
        'Tekan T saat diserang untuk Melesat, Fokus atau Pusaran. Selesaikan cerita A03\r\n'
        'untuk membuka Pusaran di profil. Rakit modul di Pusat Misi > Profil penjelajah.\r\n'
        'Gerak dengan WASD atau ketuk lantai. F untuk Pulsa atau kipas, Q untuk Perisai.\r\n'
        'Pengaturan > Tempo pertarungan 3D: Santai, Standar atau Tantangan.\r\n'
        'Pengaturan > Kinerja perangkat: lihat FPS dan unduh laporan uji lokal.\r\n'
        'P untuk Jeda dan pengaturan waktu reaksi. Progres cerita disimpan per fase.\r\n'
        'A03 Suar Padam di Rimba tersedia dari Pusat Misi atau Pak Damar. Pilih\r\n'
        'Ikuti cerita untuk menyelamatkan penjaga dan membuka Jembatan Kanopi.\r\n\r\n'
        'Bab II tersedia dari Pusat Misi: kawal kapal A04, pindai alur A05 dan\r\n'
        'hadapi Kepiting Derek A06. Setelah suar pulih, naik feri dari dermaga.\r\n\r\n'
        'Bab III: buka A07 untuk menyetel relai dan A08 untuk melintasi titian.\r\n'
        'Di A09 pilih pijakan aman dan redam gema di tiga ruang untuk membuka lift.\r\n\r\n'
        'Bab IV: mulai A10 untuk menjelajah luar stasiun, atur energi di A11,\r\n'
        'dan pulihkan Orbita-0 di A12. Lihat Peta suar di Observatorium Kota.\r\n'
        'Pada mode HP, ketuk Misi untuk progres dan panduan. Tutup dengan X.\r\n\r\n'
        'Di Pengaturan, pilih Grafis ringan untuk mengurangi beban tampilan.\r\n'
        'Buka Pusat Misi lalu Galeri alat 3D untuk memutar dan memperbesar model.\r\n'
        'Bukti pengamatan tetap diambil di lokasi misi.\r\n'
        'Pengaturan > Tampilan dunia 3D > Resolusi. Pilih HD, Otomatis, atau Hemat.\r\n'
        'Zoom di HP dengan tombol - / + atau dua jari. Di laptop gunakan roda mouse.\r\n'
        'Pusat Misi > A13 Kubah Pasang. Ketuk petak atau gunakan WASD, F untuk Pulsa.\r\n'
        'Kumpulkan dua mutiara dan kalahkan Rajapit untuk membuka misi rahasia A14.\r\n'
        'Pusat Misi > Profil penjelajah menampilkan level, modul, dan kemampuan patroli.\r\n'
        'Rakit modul dari kemenangan pertama tiap wilayah. Pilih satu modul dan satu kemampuan.\r\n'
        'Jelajah bebas > Mulai patroli tersedia di Kota Sains, Kebun Kehidupan, dan Bengkel.\r\n'
        'Saat ada tanda merah, hindari atau tekan Q untuk Perisai. Tekan F saat inti terbuka. R untuk Lacak.\r\n'
        'Pengaturan > Suasana jelajah mengatur waktu dan cuaca secara terpisah.\r\n'
        'Pilih Otomatis dan Dinamis untuk mengikuti siklus. Satu hari berlangsung 8 menit saat menjelajah.\r\n'
        'Ketuk Sapa atau tekan E untuk menyapa warga yang terlihat.\r\n'
        'Buka Galeri karakter di Pengaturan untuk menjeda atau memperlambat gerakan.\r\n'
        'Hemat baterai membatasi dunia 3D hingga 30 FPS saat menjelajah.\r\n\r\n'
        'Di Bengkel, pilih M12 atau M18. Di Kebun, pilih M19. Dekati meja lalu pilih\r\n'
        'Lihat detail alat untuk memeriksa gambar. Jalankan uji untuk memperoleh data.\r\n'
        'Catat hasil di Jurnal. Prioritas setelah rilis ada di PENGEMBANGAN.md.\r\n\r\n'
        'Pengumpulan kelas opsional: buka http://localhost:5173/#guru dan masukkan\r\n'
        'kunci dari jendela peluncur. Buat sesi, lalu pilih alamat dan tampilkan QR.\r\n'
        'Bagikan QR dan kode sesi kepada kelompok pada jaringan sekolah yang sama.\r\n\r\n'
        'Alamat laptop tetap http://localhost:5173 . Jangan membuka index.html langsung.\r\n'
        'Jika server lama masih aktif dari folder lain, tutup jendela server lama sendiri.\r\n'
        'Tutup tab permainan versi lama setelah pembaruan; gunakan satu tab untuk menyimpan.\r\n'
        'Jangan hapus data browser. Progres mengikuti alamat, bukan lokasi folder game.\r\n'
        'Jika sebelumnya memakai 127.0.0.1, port lain atau IP LAN: ekspor progres dari\r\n'
        'alamat lama lalu impor pada alamat baru sebelum melanjutkan.\r\n\r\n'
        'Ini bukan EXE mandiri: Node.js tetap diperlukan. Python tidak diperlukan pemain.\r\n'
        'Untuk pembaruan, unduh paket siap main terbaru dan ekstrak ke folder pendek.\r\n'
        'Kode sumber dan laporan: https://github.com/yudika-web/game-jelajah-sains\r\n'
    ).encode('utf-8')
    commit = subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=ROOT, text=True).strip()
    manifest = {'gameSourceCommit': commit, 'prefix': PREFIX, 'node': '>=22.12.0',
                'backupFormat': int(re.search(r'export const BACKUP_VERSION\s*=\s*(\d+)', (ROOT/'src/game/gameState.ts').read_text(encoding='utf-8')).group(1)), 'files': {n: hashlib.sha256(b).hexdigest() for n,b in sorted(files.items())}}
    files['PAKET.json'] = (json.dumps(manifest, indent=2) + '\n').encode()
    for name in files:
        member = PREFIX + name
        if len(member) > MAX_MEMBER or not member.isascii() or '..' in PurePosixPath(member).parts:
            raise RuntimeError('Unsafe/long archive member: ' + member)
    output.parent.mkdir(parents=True, exist_ok=True)
    # Standard DEFLATE, deterministic timestamps, no symlinks or platform-specific extra fields.
    with zipfile.ZipFile(output, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
        for name, data in sorted(files.items()):
            entry = zipfile.ZipInfo(PREFIX + name, date_time=(2026, 1, 1, 0, 0, 0))
            entry.compress_type = zipfile.ZIP_DEFLATED
            entry.create_system = 0
            archive.writestr(entry, data)
    with zipfile.ZipFile(output) as archive:
        assert archive.testzip() is None
        longest = max(archive.namelist(), key=len)
    print(json.dumps({'output': str(output), 'bytes': output.stat().st_size, 'members': len(files),
                      'longestMember': longest, 'maxMemberLength': len(longest), 'CRC': 'passed',
                      'gameSourceCommit': commit}, indent=2))

if __name__ == '__main__':
    parser=argparse.ArgumentParser();parser.add_argument('--output',type=Path,default=ROOT/'unduhan/JS-Windows.zip')
    package(parser.parse_args().output)
