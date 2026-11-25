import type { Place } from './content';

export const cellTitle = 'Kota Kecil Bernama Sel';
export const slideIds = ['onion', 'cheek'] as const;
export type SlideId = typeof slideIds[number];
export const cellSlides = {
  onion: { name: 'Epidermis umbi bawang', focus: 1, feature: 'wall-row',
    hint: 'Cari barisan kotak yang berbagi batas tebal. Batas itu menunjukkan dinding sel.' },
  cheek: { name: 'Epitel pipi manusia', focus: -1, feature: 'irregular-nucleus',
    hint: 'Cari garis luar sel yang tidak beraturan dan inti berwarna lebih gelap.' },
} as const;
export const cellFeatures = {
  'wall-row': 'Deretan sel bersudut dengan batas tebal',
  'irregular-nucleus': 'Sel tak beraturan dengan inti gelap',
  'green-discs': 'Banyak cakram hijau pada seluruh bidang',
} as const;

export const cellPartIds = ['wall', 'membrane', 'nucleus', 'cytoplasm'] as const;
export type CellPartId = typeof cellPartIds[number];
export const cellParts = {
  wall: { name: 'Dinding sel', answer: 'support', detail: 'Lapisan penopang yang kaku di luar membran sel tumbuhan.' },
  membrane: { name: 'Membran sel', answer: 'exchange', detail: 'Batas yang mengatur pertukaran zat. Tumbuhan dan hewan sama-sama memilikinya.' },
  nucleus: { name: 'Inti sel', answer: 'information', detail: 'Tempat sebagian besar materi genetik sel eukariotik.' },
  cytoplasm: { name: 'Sitoplasma', answer: 'reactions', detail: 'Ruang di dalam membran dan di luar inti tempat banyak reaksi sel berlangsung.' },
} as const;
export const cellFunctions = {
  exchange: 'Mengatur keluar masuknya zat',
  reactions: 'Tempat banyak reaksi sel berlangsung',
  support: 'Menopang bentuk sel tumbuhan',
  information: 'Menyimpan sebagian besar materi genetik sel',
} as const;

export const cellLabPlaces = [
  { id: 'cellNotes', name: 'Catatan Laboratorium Sekolah', short: 'Catatan Laboratorium', action: 'Baca', x: -11.5, z: -4.8, color: '#927749' },
  { id: 'cellScope', name: 'Mikroskop Laboratorium', short: 'Mikroskop', action: 'Gunakan', x: -6.1, z: -4.8, color: '#508077' },
  { id: 'cellModel', name: 'Model Sel Laboratorium', short: 'Model Sel', action: 'Periksa', x: -3.9, z: -5.6, color: '#6e7299' },
] as const satisfies readonly Place[];
export type CellLabPlace = typeof cellLabPlaces[number]['id'];
export const isCellLabPlace = (id: string): id is CellLabPlace => cellLabPlaces.some(place => place.id === id);
export const cellWorkbenchOffset = .83;
export const cellLabObstacles = cellLabPlaces.map(({x,z}) => ({ x, z: z - cellWorkbenchOffset, width: 1.32, depth: .6 }));
