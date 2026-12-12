import {parseKit,type Kit} from './explorerKit';
import {initialExpedition,type Expedition} from './trainingArena';
import {hasPatrol,type PatrolRegion} from './patrol';
import type { PlaceId } from '../data/content';
import type { RegionId } from './gameState';
import { cosmetic } from '../data/appearanceCatalog';

export const habitats = {
  town:{place:'sampleB',name:'Tepian hijau kota',detail:'Di tepi saluran terlihat tutupan tumbuhan. Akar membantu menahan tanah saat air hujan mengalir.'},
  garden:{place:'sideShadePlot',name:'Naungan kebun',detail:'Daun di bawah peneduh menerima cahaya tersebar. Permukaan media lebih terlindung dari matahari langsung.'},
  rimba:{place:'forestTower',name:'Tajuk di pelataran menara',detail:'Dari kaki menara terlihat beberapa lapis tajuk. Celah antardaun membiarkan cahaya mencapai lantai hutan.'},
  river:{place:'fishingA',name:'Tepian bervegetasi',detail:'Tumbuhan tepian memberi struktur dan tempat berlindung. Ikan yang terlihat hanya bagian kecil dari penghuni perairan.'},
  coast:{place:'underwaterWindow',name:'Jendela perairan pesisir',detail:'Melalui jendela pos terlihat organisme pada kedalaman berbeda. Cahaya dari permukaan mendukung produsen di perairan dangkal.'},
  workshop:{place:'windTurbine',name:'Lahan terbuka pos energi',detail:'Di halaman terbuka, turbin berada di atas vegetasi pendek. Baling-baling memanfaatkan aliran udara.'},
  geopark:{place:'geoLandscape',name:'Singkapan Geopark',detail:'Singkapan memperlihatkan lapisan batuan. Celah batu dan tanah tipis menyediakan ruang tumbuh yang berbeda.'},
  space:{place:'spaceBook',name:'Habitat buatan stasiun',detail:'Awak bekerja di ruang bertekanan. Di luar ruang itu perlengkapan khusus menyediakan lingkungan yang sesuai bagi tubuh.'},
} as const satisfies Record<RegionId,{place:PlaceId;name:string;detail:string}>;
export const fieldSeeds={beans:{name:'Buncis',light:'Terbuka'},lettuce:{name:'Selada dataran hangat',light:'Naungan ringan'}} as const;
export const displayItems=['pack-mustard','cap-explorer','pack-expedition','hat-widebrim'];
export const baits=['Serangga tiruan','Pelet'] as const;
export type Site='A'|'B';
export interface FieldNotes {
  patrols?:PatrolRegion[];
  kit?:Kit;
  visited:RegionId[]; seed:keyof typeof fieldSeeds|null; growth:number;
  chicken:boolean; rabbit:boolean; compost:number; display:string|null;
  fishing:Record<Site,number[]>;
}
export const initialFieldNotes=():FieldNotes=>({visited:[],seed:null,growth:0,chicken:false,rabbit:false,compost:0,display:null,fishing:{A:[],B:[]}});
export function mayDisplay(id:string,owned:readonly string[]){
  return displayItems.includes(id)&&(cosmetic(id)?.access==='free'||owned.includes(id));
}
export function parseFieldNotes(raw:unknown,owned:readonly string[]=[],expedition:Expedition=initialExpedition()):FieldNotes{
  const p=raw as FieldNotes;
  const step=(n:number,max:number)=>Number.isInteger(n)&&n>=0&&n<=max;
  const site=(v:unknown)=>Array.isArray(v)&&v.length<=2&&v.every(n=>n===0||n===1)&&new Set(v).size===v.length;
  if(!p||!Array.isArray(p.visited)||p.visited.some(id=>typeof id!=='string'||!Object.hasOwn(habitats,id))||new Set(p.visited).size!==p.visited.length||
     !(p.seed===null||typeof p.seed==='string'&&Object.hasOwn(fieldSeeds,p.seed))||!step(p.growth,2)||(!p.seed&&p.growth!==0)||
     typeof p.chicken!=='boolean'||typeof p.rabbit!=='boolean'||!step(p.compost,3)||
     !(p.display===null||mayDisplay(p.display,owned))||!site(p.fishing?.A)||!site(p.fishing?.B))throw Error('Catatan jelajah bebas tidak valid.');
  const stamps=p.patrols;
  if(stamps!==undefined&&(!Array.isArray(stamps)||stamps.some(id=>typeof id!=='string'||!hasPatrol(id))||new Set(stamps).size!==stamps.length))
    throw Error('Catatan patroli tidak valid.');
  const kit=p.kit===undefined?undefined:parseKit(p.kit,stamps??[],expedition);
  return {...(kit?{kit}:{}),...(stamps?{patrols:[...stamps]}:{}),visited:[...p.visited],seed:p.seed,growth:p.growth,chicken:p.chicken,rabbit:p.rabbit,compost:p.compost,display:p.display,fishing:{A:[...p.fishing.A],B:[...p.fishing.B]}};
}
export const fishSamples={A:[['pipih','pipih','memanjang'],['pipih','memanjang','memanjang']],B:[['berkumis','memanjang','berkumis'],['berkumis','pipih','berkumis']]} as const;
export const fieldSites:Partial<Record<RegionId,Partial<Record<PlaceId,string>>>>={
  town:{wardrobe:'Rak markas'},garden:{sideSunnyPlot:'Kebun benih',sideAnimalPens:'Rawat hewan',sideCompost:'Olah kompos'},
  river:{fishingA:'Pancing di tepian A',fishingB:'Pancing di dermaga B'},
};
