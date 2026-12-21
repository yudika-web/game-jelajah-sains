import {Talents} from './talentTree';
import {combatWindow,type CombatTempo} from './combatTempo';
import type {PatrolBonuses} from './explorerKit';
import type {Point} from '../engine/navigation';

export const bossIds=['orchid','manta','falcon'] as const;
export type BossId=typeof bossIds[number];
export const bosses={
  orchid:{name:'Ratu Duri',place:'Kebun Kehidupan',color:'#ff9778',hint:'Jauhi lingkaran spora dan jalur akar.',tips:['Keluar dari lingkaran spora!','Geser ke atas atau bawah, jauhi akar!','Hindari ketiga lingkaran dan akar!'],phases:['Spora jatuh','Akar menjalar','Mekar serentak']},
  manta:{name:'Pari Badai',place:'Pesisir',color:'#65ecff',hint:'Cari celah dan biarkan gelombang lewat.',tips:['Geser ke samping dari jalur ombak!','Berlindung di celah dua ombak!','Masuk ke celah sempit dan bertahan!'],phases:['Arus deras','Ombak kembar','Selat sempit']},
  falcon:{name:'Elang Dinamo',place:'Bengkel dan Energi',color:'#ffd06e',hint:'Keluar dari garis laser sebelum menyala.',tips:['Langkahi garis laser ke samping!','Gerak diagonal, jauhi persilangan!','Cari ruang kosong di antara laser!'],phases:['Bidikan listrik','Laser silang','Kisi tegangan']},
} as const;

// Each number is the highest cleared phase. It doubles as a first-clear receipt.
export type BossRecord=Record<BossId,number>;
export const newRecord=():BossRecord=>({orchid:0,manta:0,falcon:0});
export function parseRecord(raw:unknown){
  const record=newRecord();
  if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('Catatan bos tidak valid.');
  for(const id of bossIds){
    const n=(raw as BossRecord)[id];
    if(!Number.isInteger(n)||n<0||n>3)throw Error('Fase bos tidak valid.');
    record[id]=n;
  }
  return record;
}
export function mergeRecord(current:BossRecord|undefined,incoming:BossRecord){
  const merged=parseRecord(incoming);
  for(const id of bossIds)merged[id]=Math.max(current?.[id]??0,merged[id]);
  return merged;
}
export const bossXP=(record?:BossRecord)=>record?bossIds.reduce((sum,id)=>sum+50*record[id],0):0;
export const field={minX:-5.7,maxX:5.7,minZ:-1.7,maxZ:5.7};
export const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n));
export const limit=(p:Point)=>({x:clamp(p.x,field.minX,field.maxX),z:clamp(p.z,field.minZ,field.maxZ)});
export const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z);
export type Zone=Point&({kind:'spore';radius:number}|{kind:'root'|'wave'|'laser';width:number;depth:number});
// Signed distance is shared by touch assistance, hit tests and the arena tests.
export function clearance(p:Point,zones:Zone[]){
  return Math.min(...zones.map(z=>z.kind==='spore'?distance(z,p)-z.radius:
    Math.max(Math.abs(p.x-z.x)-z.width/2,Math.abs(p.z-z.z)-z.depth/2)));
}
export function attack(id:BossId,phase:number,p:Point,round:number,lens=false,precise=false){
  const zones:Zone[]=[],extra=(lens?.22:0)+(precise?.35:0);
  const side=p.x===0?(round%2?1:-1):p.x>0?-1:1;
  if(id==='orchid'){
    zones.push({kind:'spore',x:p.x,z:p.z,radius:1.74+phase*.15-extra});
    if(phase>=2)zones.push({kind:'root',x:0,z:p.z,width:12,depth:1.95-extra});
    if(phase===3){
      for(const s of [-1,1])zones.push({kind:'spore',x:p.x+s*3.65,z:p.z,radius:1.82-extra});
    }
  }else if(id==='manta'){
    if(phase===1)zones.push({kind:'wave',x:p.x,z:2,width:3.8-extra,depth:8});
    else{
      const gap=clamp(p.x+side*3.1,-4.35,4.35),half=(phase===2?1.7:1.21)+extra;
      const left=gap-half,right=gap+half;
      if(left> -6)zones.push({kind:'wave',x:(-6+left)/2,z:2,width:left+6,depth:8});
      if(right<6)zones.push({kind:'wave',x:(6+right)/2,z:2,width:6-right,depth:8});
    }
  }else{
    zones.push({kind:'laser',x:p.x,z:2,width:2.3-extra,depth:8});
    if(phase>=2)zones.push({kind:'laser',x:0,z:p.z,width:12,depth:2.1-extra});
    if(phase===3)for(const s of [-1,1])zones.push({kind:'laser',x:p.x+s*4.6,z:2,width:1.75-extra,depth:8});
  }
  return zones;
}

type Beat='approach'|'warn'|'strike'|'exposed'|'hurt'|'pulse'|'lost'|'clear';
const dashTime=.22;
export class RegionalDuel{
  pos={x:0,z:3.45};
  enemy={x:0,z:-4.4};
  zones:Zone[]=[];
  beat:Beat='approach';
  age=0;
  round=0;
  health:number;
  readonly maxHealth:number;
  cores=2;
  dashAge=Infinity;
  dashOrigin={x:0,z:0};
  dashEnd={x:0,z:0};
  readonly talents:Talents;
  private dashes=0;
  private guarded=false;
  private damage=1;
  get dashesLeft(){return (this.talents.agile?2:1)-this.dashes;}
  get quickShot(){return this.canShoot&&this.cores>1&&!this.guarded&&this.talents.quickShot(this.age);}
  get twinPulse(){return this.damage===2;}
  get shielded(){return this.guarded;}
  shot={x:0,z:0};
  target?:Point;
  private hit=false;
  private spentGuard=false;
  private healed=false;
  private start={x:0,z:-4.4};
  private destination={x:0,z:-4.4};
  constructor(readonly id:BossId,readonly phase:number,public tempo:CombatTempo,
    readonly bonuses:PatrolBonuses={gear:null,skill:null,extraTime:0}){
    this.talents=new Talents(bonuses.tree);
    this.health=this.maxHealth=(bonuses.gear==='crystal'?4:3)+this.talents.extraHeart;
    this.aim();
  }
  get done(){return this.beat==='lost'||this.beat==='clear';}
  get duration(){
    const slow=this.tempo==='relaxed',fast=this.tempo==='challenge';
    switch(this.beat){
      case 'approach':return this.round?.85:1.3;
      case 'warn':return combatWindow(2.52-this.phase*.16,3.65,slow,fast)+this.talents.warning+(this.bonuses.skill==='alert'?.8:0);
      case 'strike':return this.id==='manta'?1.05:.52;
      case 'exposed':return combatWindow(2.6,4.2,slow,fast)+this.talents.exposure+this.bonuses.extraTime+(this.bonuses.gear==='bloom'?1.2:0);
      case 'hurt':return .78;
      case 'pulse':return .68;
      default:return 0;
    }
  }
  get fraction(){return this.duration?Math.min(1,this.age/this.duration):0;}
  get waveZ(){return -2.7+9.4*this.fraction;}
  get canDash(){return this.beat==='warn'&&this.dashesLeft>0&&this.dashAge>=dashTime;}
  get canShoot(){return this.beat==='exposed';}
  private change(beat:Beat){this.age=0;this.beat=beat;}
  private aim(){
    this.start={...this.enemy};
    const s=this.round%2?1:-1;
    this.destination={x:this.id==='orchid'?s*1.25:this.id==='manta'?s*2.45:-s*2.85,z:this.id==='falcon'?-4.1:-4.55};
  }
  private next(){
    this.round++;this.aim();this.change('approach');
  }
  // Without directional input, sample reachable landings and prefer open ground.
  dash(input:Point){
    if(!this.canDash)return false;
    const length=Math.hypot(input.x,input.z);
    const landing=(x:number,z:number,r:number)=>limit({x:this.pos.x+x*r,z:this.pos.z+z*r});
    if(length>.01)this.dashEnd=landing(input.x/length,input.z/length,3.35);
    else{
      this.dashEnd={...this.pos};
      let best=clearance(this.pos,this.zones);
      for(let i=0;i<32;i++)for(const r of [2.7,3.2,3.6]){
        const a=Math.PI*i/16,p=landing(Math.cos(a),Math.sin(a),r);
        const score=clearance(p,this.zones)-.08*Math.abs(p.z-2);
        if(score>best){best=score;this.dashEnd=p;}
      }
    }
    this.dashOrigin={...this.pos};this.dashAge=0;this.dashes++;this.target=undefined;return true;
  }
  shoot(){
    if(!this.canShoot)return false;
    this.damage=this.quickShot?2:1;
    this.health=this.talents.heal('pulse',this.health,this.maxHealth);
    this.shot={...this.pos};this.change('pulse');return true;
  }
  private step(dt:number,input:Point){
    this.age+=dt;
    const len=Math.hypot(input.x,input.z);
    if(len>.01)this.target=undefined;
    if(this.dashAge<dashTime){
      this.dashAge+=dt;
      const f=1-(1-Math.min(1,this.dashAge/dashTime))**2;
      this.pos.x=this.dashOrigin.x+(this.dashEnd.x-this.dashOrigin.x)*f;
      this.pos.z=this.dashOrigin.z+(this.dashEnd.z-this.dashOrigin.z)*f;
    }else{
      this.dashAge+=dt;
      const to=this.target;
      const x=to?to.x-this.pos.x:input.x,z=to?to.z-this.pos.z:input.z;
      const d=Math.hypot(x,z),k=to?Math.min(1,dt*5.7/(d||1)):dt*5.7/Math.max(1,d);
      this.pos=limit({x:this.pos.x+x*k,z:this.pos.z+z*k});
      if(to&&d<=dt*5.7)this.target=undefined;
    }
    const f=this.fraction;
    if(this.beat==='approach'){
      const move=f*f*(3-2*f);
      this.enemy.x=this.start.x+(this.destination.x-this.start.x)*move;
      this.enemy.z=this.start.z+(this.destination.z-this.start.z)*move+(this.id==='manta'?Math.sin(f*Math.PI)*1.1:0);
      if(f===1){
        this.zones=attack(this.id,this.phase,this.pos,this.round,this.bonuses.gear==='lens',this.talents.precise);
        this.hit=this.guarded=false;this.dashes=0;this.change('warn');
      }
    }else if(this.beat==='warn'&&f===1)this.change('strike');
    else if(this.beat==='strike'){
      const contact=this.id==='manta'?Math.abs(this.waveZ-this.pos.z)<.46:f>=.6&&f<=.77;
      if(contact&&clearance(this.pos,this.zones)<=0)this.hit=true;
      if(f===1){
        this.guarded=this.hit;
        if(this.hit&&this.talents.shield())this.hit=false;
        if(this.hit&&this.bonuses.gear==='aurora'&&!this.spentGuard){this.hit=false;this.spentGuard=true;}
        if(this.hit){
          this.health--;this.change(this.health?'hurt':'lost');
        }else{
          if(this.bonuses.skill==='mend'&&this.health<this.maxHealth&&!this.healed){this.healed=true;this.health++;}
          else if(!this.guarded)this.health=this.talents.heal('dodge',this.health,this.maxHealth);
          this.change('exposed');
        }
      }
    }else if((this.beat==='hurt'||this.beat==='exposed')&&f===1)this.next();
    else if(this.beat==='pulse'&&f===1){
      this.cores-=this.damage;
      if(this.cores===0)this.change('clear');else this.next();
    }
  }
  advance(dt:number,input:Point){
    if(!Number.isFinite(dt)||dt<=0||dt>.25||this.done)return;
    const steps=Math.ceil(dt*90);
    for(let i=0;i<steps&&!this.done;i++)this.step(dt/steps,input);
  }
}
