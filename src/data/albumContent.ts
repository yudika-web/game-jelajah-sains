import type { Place } from './content';

export const albumTitle = 'Album Kehidupan Rimba';
export const albumGroups = {
  fern: 'Tumbuhan paku', moss: 'Lumut daun', insect: 'Serangga',
  flowering: 'Tumbuhan berbunga', arachnid: 'Araknida', amphibian: 'Amfibi',
} as const;
export const albumTraits = {
  spores: 'Anak daun dan deretan bintik penghasil spora',
  capsules: 'Bantalan hijau dengan kapsul di ujung tangkai',
  legs: 'Enam kaki dan dua pasang sayap',
  petals: 'Mahkota bunga dan benang sari',
  eightLegs: 'Delapan kaki dan dua bagian utama tubuh',
  frogLegs: 'Kulit polos dan tungkai belakang panjang yang terlipat',
} as const;

export const albumIds = ['albumFern', 'albumMoss', 'albumDragonfly', 'albumFlower', 'albumSpider', 'albumFrog'] as const;
export type AlbumId = typeof albumIds[number];
export type AlbumTrait = keyof typeof albumTraits;
export type AlbumGroup = keyof typeof albumGroups;
export const legacyAlbumIds = albumIds.slice(0, 3);
export const legacyAlbumNotes: Partial<Record<AlbumId, readonly string[]>> = {
  albumFern: ['Helaian daun terbagi menjadi anak-anak daun.', 'Daun muda menggulung pada bagian ujung.',
    'Ada baris bintik penghasil spora pada bagian bawah helaian dewasa.'],
  albumMoss: ['Tumbuh sebagai bantalan hijau kecil di permukaan kayu lembap.', 'Bagian hijau tampak seperti daun-daun mungil.',
    'Kapsul kecil terlihat pada ujung beberapa tangkai tipis.'],
  albumDragonfly: ['Tubuh memanjang dengan ruas yang tampak.', 'Enam kaki terpasang pada bagian tengah tubuh.',
    'Dua pasang sayap tipis terbentang saat hinggap.'],
};

export const albumSpecimens = {
  albumFern: { label: 'Pakis', location: 'Ceruk Pakis', x: -66, z: -73.5, color: '#52894d', group: 'fern', reason: 'spores', hint: 'Lihat deret anak daun dan balik helaian untuk memeriksa bagian bawah.' },
  albumMoss: { label: 'Lumut', location: 'Ceruk Akar', x: -71, z: -27, color: '#638044', group: 'moss', reason: 'capsules', hint: 'Bandingkan bantalan hijau dengan benda oval di ujung tangkai.' },
  albumDragonfly: { label: 'Capung', location: 'Ceruk Habitat', x: -28, z: -8, color: '#39928f', group: 'insect', reason: 'legs', hint: 'Hitung kaki di sekitar dada dan sayap di kedua sisi.' },
  albumFlower: { label: 'Tumbuhan berbunga', location: 'Tepi Restorasi', x: 2, z: -77, color: '#aa526b', group: 'flowering', reason: 'petals', hint: 'Lihat susunan mahkota dan benang sari di pusat bunga.' },
  albumSpider: { label: 'Laba-laba', location: 'Jalur Papan Barat', x: -83, z: -54, color: '#79573d', group: 'arachnid', reason: 'eightLegs', hint: 'Hitung kaki di kedua sisi dan periksa bagian tubuh tempat kaki menempel.' },
  albumFrog: { label: 'Katak', location: 'Ceruk Muka Air', x: 10, z: -39, color: '#567d41', group: 'amphibian', reason: 'frogLegs', hint: 'Perhatikan kulit dan bandingkan bentuk tungkai depan dan belakang.' },
} as const satisfies Record<AlbumId, {
  label: string; location: string; x: number; z: number; color: string;
  group: AlbumGroup; reason: AlbumTrait; hint: string;
}>;

export const albumPlaces: Place[] = albumIds.map(id => {
  const { label, location, x, z, color } = albumSpecimens[id];
  return { id, name: `${label} · ${location}`, short: `Amati ${label.toLowerCase()}`, action: 'Amati', x, z, color };
});

export const isAlbumId = (id: unknown): id is AlbumId => typeof id === 'string' && Object.hasOwn(albumSpecimens, id);
