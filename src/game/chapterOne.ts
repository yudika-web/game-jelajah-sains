export const chapterOneIds = ['A01','A02'] as const;
export type ChapterMission = typeof chapterOneIds[number];
export const chapterOne = {
  A01: {
    title:'Penjaga Kebun Siaga', region:'garden', keywords:'drone kalibrasi perisai pulsa pos pembibitan',
    story:'Sari meminta bantuan menyelaraskan Drone Patroli. Lampu penunjuk berubah ketika sensor menemukan gangguan.',
    recap:'Drone kembali merespons dan mengirim koordinat tiga relai. Pak Damar menunggu laporan di Rimba.',
    steps:[
      { title:'Periksa dok pengisian', prompt:'Drone diam dan antenanya mengarah ke jalur pembibitan. Periksa panel dok sebelum mengaktifkan drone.', choices:['Buka panel dok'], answer:0, evidence:'Panel mendeteksi mode patroli dengan sinyal terputus.', x:26,y:65 },
      { title:'Pilih tempat berlindung', prompt:'Drone menandai jalur tengah dengan garis bidik. Di timur ada petak bibit terbuka. Ceruk kayu berada di barat.', choices:['Berlindung di ceruk barat','Bertahan di jalur tengah','Masuk petak bibit timur'], answer:0,evidence:'Dari ceruk, garis bidik lewat tanpa mengenai penjelajah.',x:22,y:76 },
      { title:'Kalibrasi pulsa', prompt:'Garis bidik hilang dan inti drone menyala. Kapan pulsa kalibrasi dikirim?', choices:['Saat garis bidik muncul','Saat inti terbuka'],answer:1,evidence:'Pulsa menyelaraskan sensor. Drone kembali berjaga.',x:73,y:57 },
    ],
  },
  A02: {
    title:'Sinyal Hilang di Perbatasan', region:'rimba', keywords:'suar radio relai sinyal antena gangguan pak damar',
    story:'Tiga relai mengirim laporan berbeda. Telusuri jalur kayu dan tentukan di mana sinyal dari suar terputus.',
    recap:'Relai di titian kembali meneruskan sinyal. Terdengar panggilan penjaga dari balik jembatan yang terangkat.',
    steps:[
      { title:'Ukur sinyal di Pos Rimba',prompt:'Kirim ping uji dari relai pos. Bandingkan kiriman dan balasan sebelum menuju titian.',choices:['Kirim ping di Pos Rimba'],answer:0,evidence:'Pos mengirim dan menerima 3 dari 3 ping.',x:21,y:66 },
      { title:'Periksa relai Titian',prompt:'Antena di titian masih mengarah ke pos. Gunakan pengukuran yang sama untuk menguji lintasan berikutnya.',choices:['Kirim ping di Titian'],answer:0,evidence:'Titian menerima 3 ping dari pos, tetapi 0 balasan dari arah suar.',x:51,y:52 },
      { title:'Selaraskan relai',prompt:'Pos dan titian saling menerima pesan. Gangguan terjadi antara titian dan suar. Pilih arah antena untuk memulihkan tautan itu.',choices:['Ke arah Pos Rimba','Ke arah suar di seberang jembatan'],answer:1,evidence:'Setelah antena diputar, suar menjawab 3 ping. Radio penjaga terdengar dari balik jembatan.',x:77,y:70 },
    ],
  },
} as const;
export type ChapterProgress = Partial<Record<ChapterMission,number>>;
export function parseChapterOne(raw:unknown):ChapterProgress {
  if (!raw || typeof raw!=='object' || Array.isArray(raw)) throw Error('Progres Bab I tidak valid.');
  const result:ChapterProgress={};
  for (const [id,value] of Object.entries(raw)) {
    if (!chapterOneIds.includes(id as ChapterMission) || !Number.isInteger(value) ||
        value<0 || value>chapterOne[id as ChapterMission].steps.length) throw Error('Checkpoint Bab I tidak valid.');
    result[id as ChapterMission]=value;
  }
  return result;
}
export function mergeChapterOne(current:ChapterProgress={}, incoming:ChapterProgress={}):ChapterProgress {
  const merged={...current};
  for (const id of chapterOneIds) if (incoming[id]!==undefined) merged[id]=Math.max(current[id]??0,incoming[id]);
  return merged;
}
export const chapterComplete=(progress:ChapterProgress|undefined,id:ChapterMission)=>progress?.[id]===chapterOne[id].steps.length;
export function nextChapterOne(progress:ChapterProgress|undefined):ChapterMission|'A03' {
  return chapterOneIds.find(id=>!chapterComplete(progress,id))??'A03';
}
