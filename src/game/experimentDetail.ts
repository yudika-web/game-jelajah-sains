import { corrosionPlaces } from '../data/corrosionContent';
import { seedsPlaces } from '../data/seedsContent';
import { separationPlaces } from '../data/separationContent';
import type { ExperimentBench } from '../engine/experimentBenches';

const captions: Record<ExperimentBench,string> = {
  particleBench: 'Dari kiri ke kanan tampak helium, oksigen, air murni, lalu campuran air dan oksigen. Setiap baki memuat tiga partikel model.',
  separationBench: 'Corong dan kertas saring menggantung di atas penampung. Cawan penguapan berada di atas pemanas virtual di sebelah kanan.',
  reactionBench: 'Wadah A dan B memiliki tanda skala yang sama. Jalankan demonstrasi untuk melihat perbedaan pengamatan.',
  corrosionBench: 'Dua penjepit menggantung kupon besi dengan ukuran yang sama. Baca perubahan permukaan pada panel hari pengamatan.',
  inheritanceBench: 'Model bunga memperlihatkan dua contoh ungu dan satu putih. Gunakan kotak Punnett untuk memperkirakan peluang pada persilangan pilihanmu.',
  fermentationBench: 'Penampang wadah A dan B memperlihatkan dua porsi awal yang sama. Bandingkan volume adonan dan gas pada tabel waktu.',
};

const captionsByTitle = new Map<string,string>();
for (const place of [...corrosionPlaces,...seedsPlaces,...separationPlaces]) {
  if (!Object.hasOwn(captions,place.id)) continue;
  const caption = captions[place.id as ExperimentBench];
  captionsByTitle.set(place.name, `<details class="experiment-detail"><summary>Lihat detail alat</summary>
    <figure><img src="./alat/${place.id}.webp" alt="${caption}" width="800" height="420" loading="lazy">
    <figcaption>${caption}</figcaption></figure><button type="button" class="secondary view-instrument" data-instrument="${place.id}">Putar alat 3D</button></details>`);
}

export function experimentDetail(title: string) {
  return captionsByTitle.get(title) ?? '';
}
