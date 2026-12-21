// A rank represents the whole connected prefix of its branch. Points are
// derived from the expedition level, never awarded or stored as currency.
export const branches=['agile','guard','pulse'] as const;
export type Branch=typeof branches[number];
export type Tree=Record<Branch,number>;
export const blankTree=():Tree=>({agile:0,guard:0,pulse:0});
export const budget=(level:number)=>Math.min(level,5);
export const spent=(tree:Tree)=>branches.reduce((n,key)=>n+tree[key],0);
export const paths={
  agile:{name:'Gesit',color:'#7cf1d1',nodes:[
    ['Refleks','Tanda bahaya muncul 0,5 detik lebih lama.'],
    ['Lompatan','Hindar dua kali tiap peringatan bos. Di Rimba, waktu tunggu Hindar berkurang 35%.'],
    ['Napas baru','Saat terluka, hindari serangan tanpa perisai untuk memulihkan 1 hati. Sekali per fase atau lawan.'],
  ]},
  guard:{name:'Penjaga',color:'#ffd17e',nodes:[
    ['Vitalitas','Mulai dengan 1 hati tambahan. Bisa digabung dengan Inti Kristal.'],
    ['Pemulihan','Saat terluka, balas dengan Pulsa untuk memulihkan 1 hati. Sekali per fase atau lawan.'],
    ['Benteng','Tahan satu serangan secara otomatis tiap fase atau lawan, termasuk gema Ratu Geoda.'],
  ]},
  pulse:{name:'Pemburu',color:'#c8affe',nodes:[
    ['Bidikan','Inti musuh terbuka 0,7 detik lebih lama untuk membalas.'],
    ['Presisi','Zona serangan bos mengecil. Di Rimba, jangkauan Pulsa bertambah 2 satuan.'],
    ['Kilatan','Hindari tanpa perisai. Pecahkan 2 inti dengan Pulsa dalam 1,2 detik sejak inti terbuka.'],
  ]},
} as const;
export function parseTree(raw:unknown,level:number):Tree{
  const t=raw as Tree;
  if(!t||typeof t!=='object'||Array.isArray(t)||Object.keys(t).length!==branches.length||
    branches.some(k=>!Object.hasOwn(t,k)||!Number.isInteger(t[k])||t[k]<0||t[k]>3)||spent(t)>budget(level))
    throw Error('Poin pohon kemampuan tidak valid.');
  return {agile:t.agile,guard:t.guard,pulse:t.pulse};
}
export function treeLabel(t?:Tree){
  if(!t||!spent(t))return 'Belum dipilih';
  return branches.filter(k=>t[k]).map(k=>paths[k].name+' '+t[k]).join(' · ');
}

// Lifetime is one regional phase or one wild opponent, including retries.
export class Talents{
  private dodged=false;
  private drained=false;
  private blocked=false;
  constructor(readonly ranks:Tree=blankTree()){}
  get extraHeart(){return this.ranks.guard>=1?1:0;}
  get warning(){return this.ranks.agile>=1?.5:0;}
  get agile(){return this.ranks.agile>=2;}
  get exposure(){return this.ranks.pulse>=1?.7:0;}
  get precise(){return this.ranks.pulse>=2;}
  quickShot(age:number){return this.ranks.pulse===3&&age<=1.2;}
  shield(){
    if(this.ranks.guard<3||this.blocked)return false;
    this.blocked=true;return true;
  }
  heal(source:'dodge'|'pulse',hp:number,max:number){
    if(hp<=0||hp>=max)return hp;
    if(source==='dodge'&&this.ranks.agile===3&&!this.dodged)this.dodged=true;
    else if(source==='pulse'&&this.ranks.guard>=2&&!this.drained)this.drained=true;
    else return hp;
    return hp+1;
  }
}

export function preset(key:Branch,level:number):Tree{
  const tree=blankTree(),total=budget(level);
  tree[key]=Math.min(3,total);
  const others=branches.filter(k=>k!==key);
  for(let i=3;i<total;i++)tree[others[i-3]]=1;
  return tree;
}
export function editPath(tree:Tree,key:Branch,rank:number,level:number){
  if(!Number.isInteger(rank)||rank<1||rank>3)return null;
  const next={...tree,[key]:tree[key]>=rank?rank-1:rank};
  return spent(next)<=budget(level)?next:null;
}
