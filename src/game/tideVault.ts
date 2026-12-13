// A13 saves the next room or boss phase. Pearls are independent discoveries,
// so a player can revisit just the missing chamber after defeating Rajapit.
export type VaultProgress={stage:number;pearls:number;secret:boolean};
export const newVault=():VaultProgress=>({stage:0,pearls:0,secret:false});
export const secretOpen=(v:VaultProgress)=>v.stage===5&&v.pearls===3;
export function parseVault(raw:unknown):VaultProgress{
  const v=raw as VaultProgress;
  if(!v||!Number.isInteger(v.stage)||v.stage<0||v.stage>5||
     !Number.isInteger(v.pearls)||v.pearls<0||v.pearls>3||
     (v.stage===0&&v.pearls>1)||typeof v.secret!=='boolean'||(v.secret&&!secretOpen(v)))
    throw Error('Catatan Kubah Pasang tidak valid.');
  return {stage:v.stage,pearls:v.pearls,secret:v.secret};
}
export function mergeVault(a:VaultProgress=newVault(),b:VaultProgress):VaultProgress{
  return {stage:Math.max(a.stage,b.stage),pearls:a.pearls|b.pearls,secret:a.secret||b.secret};
}
export const vaultXP=(v?:VaultProgress)=>v?.stage===5?150+(v.secret?75:0):0;
export const vaultNames=['Gerbang Kerang','Lentera Arus','Capit silang','Gelombang pasang','Pusaran karang','Nyanyian Karang'];
export const cells=Array.from({length:25},(_,i)=>i);
export const col=(i:number)=>i%5;
export const row=(i:number)=>Math.floor(i/5);
export const startCell=22;
export const pearlCells=[4,0];
export const seals=[20,2,14];
export const switches=[5,12,19];
export const lightMasks=[3,6,4];
export const melody=[21,16,11,12,7,8,3];
const voids=[[6,8,11,13,18],[1,3,8,16,21],[],[],[],[0,4,10,14,20,24]];
export function floorAt(room:number,i:number){
  return Number.isInteger(i)&&i>=0&&i<25&&!voids[room].includes(i);
}
export function adjacent(a:number,b:number){
  return Math.abs(col(a)-col(b))+Math.abs(row(a)-row(b))===1;
}
// Route to the chosen tile without walking across a gap or triggering switches en route.
export function routeTo(room:number,start:number,end:number){
  const paths=[[start]],seen=new Set([start]);
  for(const path of paths){
    const tail=path[path.length-1];
    if(tail===end)return path.slice(1);
    for(const i of [tail-5,tail+1,tail+5,tail-1]){
      if(!seen.has(i)&&floorAt(room,i)&&adjacent(tail,i)){
        paths.push([...path,i]);seen.add(i);
      }
    }
  }
  return [];
}
export function danger(phase:number,target:number,turn:number){
  return cells.filter(i=>{
    const x=col(i)-col(target),z=row(i)-row(target);
    if(phase===2)return x===0||z===0;
    if(phase===3)return Math.abs(turn%2?z:x)!==1;
    return (x+z)%2===0;
  });
}
export type Beat='ready'|'warn'|'open'|'hit'|'won'|'lost';
export class Guardian{
  beat:Beat='ready';
  health=3;
  cores=2;
  turn=0;
  elapsed=0;
  marked:number[]=[];
  impacts:number[]=[];
  constructor(readonly phase:number,readonly bonus:number,public untimed=false){}
  get duration(){
    if(this.beat==='warn')return [3.5,3,2.6][this.phase-2];
    if(this.beat==='open')return 3+this.bonus;
    return .85;
  }
  warn(position:number){
    this.marked=danger(this.phase,position,this.turn++);
    this.elapsed=0;this.beat='warn';
  }
  resolve(position:number){
    if(this.beat!=='warn')return;
    this.elapsed=0;
    this.beat=this.marked.includes(position)?(--this.health?'hit':'lost'):'open';
    this.impacts=this.marked;this.marked=[];
  }
  advance(dt:number,position:number){
    if(!Number.isFinite(dt)||dt<=0||dt>.25||this.beat==='ready'||this.beat==='won'||this.beat==='lost')return;
    if(this.untimed&&this.beat!=='hit')return;
    this.elapsed+=dt;
    if(this.elapsed<this.duration)return;
    if(this.beat==='warn')this.resolve(position);
    else this.warn(position);
  }
  pulse(position:number){
    if(this.beat!=='open')return false;
    if(--this.cores===0)this.beat='won';
    else this.warn(position);
    return true;
  }
}

export class Chamber{
  position=startCell;
  progress=0;
  message='';
  preview=true;
  constructor(readonly room:number){}
  get solved(){
    return this.progress===(this.room===0?3:this.room===1?7:melody.length);
  }
  activate(){
    const i=this.position;
    if(this.solved)return;
    if(this.room===0&&seals.includes(i)){
      const n=seals.indexOf(i);
      if(n===this.progress){this.progress++;this.message='Segel '+this.progress+' menyala.';}
      else this.message='Cari segel '+(this.progress+1)+' dahulu.';
    }
    if(this.room===1&&switches.includes(i)){
      this.progress^=lightMasks[switches.indexOf(i)];

    }
    if(this.room===5){
      this.preview=false;
      if(i===melody[this.progress]){
        this.progress++;this.message='Nada '+this.progress+' / '+melody.length;
      }else{
        this.progress=0;this.position=startCell;this.message='Nada meleset. Coba lagi atau lihat jejak.';
      }
    }
  }
}
