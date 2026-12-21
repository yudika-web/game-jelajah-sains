import {sweepAxis,type Point,type NavigationArea} from '../engine/navigation';
import {Patrol,distance,type PatrolRegion} from './patrol';
import {gateOpen,wildIds,type WildId} from './wildProgress';
import type {PatrolBonuses} from './explorerKit';
import type {CombatTempo} from './combatTempo';

interface Site extends Point{
  kind:PatrolRegion;name:string;foe:string;gift:string;hint:string;
}
export const sites={
  mist:{kind:'town',x:-82,z:-18,name:'Lembah Kabut',foe:'Drone Prisma',gift:'Hindar pulih lebih cepat',hint:'Geser ke samping dari garis bidik'},
  root:{kind:'garden',x:-71.5,z:-27,name:'Ceruk Akar',foe:'Sulur Spora',gift:'Waktu balas +0,6 dtk',hint:'Keluar dari lingkaran spora'},
  pass:{kind:'workshop',x:-82,z:-43,name:'Titian Batu',foe:'Kumbang Kristal',gift:'Perisai pulih lebih cepat',hint:'Hindari lintasan terjangan'},
  crown:{kind:'workshop',x:-69,z:-74,name:'Reruntuhan Gema',foe:'Ratu Geoda',gift:'Mahkota Rimba',hint:'Hindari terjangan dan gema ungu'},
} as const satisfies Record<WildId,Site>;
export const landing=(id:WildId,near=false):Point=>{
  const s=sites[id],gap=near?3.6:9.7;
  return id==='root'||id==='crown'?{x:s.x-gap,z:s.z}:{x:s.x,z:s.z+gap};
};
export const tower=(id:WildId)=>({x:sites[id].x+2.8,z:sites[id].z-2.4});
export const pillars=[-1,1].flatMap(side=>[0,1,2].map(i=>({
  x:sites.crown.x+5.4*side,z:sites.crown.z-6+i*3.7,width:1.62,depth:1.62,i
})));
export function wildArea(base:NavigationArea){
  return {...base,obstacles:[...base.obstacles,...pillars,...wildIds.map(id=>({...tower(id),width:1.2,depth:1.2}))]};
}
export const echoRadius=3.35;
export const canVisit=(id:WildId,clears:WildId[])=>id!=='crown'||gateOpen(clears);
export const nextSite=(clears:WildId[])=>wildIds.find(id=>!clears.includes(id))??'crown';

// A single attacker owns the telegraph. Other inhabitants continue their
// idle movement even when the player runs between two territories.
export class WildRun{
  readonly foes=new Map<WildId,Patrol>();
  active?:WildId;
  target:WildId;
  guardLeft=0;
  dashLeft=0;
  dashAge=Infinity;
  dashOrigin={x:0,z:0};
  direction={x:0,z:0};
  echoLeft=0;
  echoPoint={x:0,z:0};
  private echoPending=false;
  readonly echoDuration:number;
  constructor(readonly area:NavigationArea,readonly clears:WildId[],readonly bonuses:PatrolBonuses,
    readonly tempo:CombatTempo){
    this.target=nextSite(clears);
    this.echoDuration=tempo==='relaxed'?3.2:tempo==='challenge'?1.6:2;
    this.populate();
  }
  get current(){return this.active?this.foes.get(this.active):undefined;}
  private spawn(id:WildId){
    const s=sites[id];
    const foe=new Patrol(s.kind,this.area,this.tempo==='relaxed',
      {...this.bonuses,extraTime:this.bonuses.extraTime+(this.clears.includes('root')?.6:0)},s,this.tempo==='challenge');
    foe.cores=id==='crown'?3:2;
    this.foes.set(id,foe);
  }
  private populate(){
    for(const id of wildIds)if(canVisit(id,this.clears)&&!this.clears.includes(id)&&!this.foes.has(id))this.spawn(id);
  }
  private reset(){
    this.active=undefined;this.dashAge=Infinity;
    this.guardLeft=this.dashLeft=this.echoLeft=0;this.echoPending=false;
  }
  travel(id:WildId){
    if(this.active||!this.foes.has(id))return;
    // Discard the old motion samples so a jump between camps never simulates
    // walking through every territory between the two points.
    this.foes.clear();this.populate();this.target=id;
    return landing(id);
  }
  retreat(){
    if(!this.active)return;
    this.target=this.active;
    this.spawn(this.active);this.reset();
  }
  restore(){
    if(!this.active||this.current?.phase!=='won')return;
    const id=this.active;
    this.clears.push(id);this.foes.delete(id);this.reset();
    if(id==='root')for(const foe of this.foes.values())foe.bonuses.extraTime=this.bonuses.extraTime+.6;
    this.populate();
    this.target=nextSite(this.clears);
    return id;
  }
  protect(){
    if(this.guardLeft>0||!this.current?.protect())return false;
    this.guardLeft=this.clears.includes('pass')?4:7.5;return true;
  }
  counter(){
    if(!this.current?.counter())return false;
    this.echoPending=this.active==='crown'&&!this.current.done;return true;
  }
  dash(p:Point,input:Point){
    if(!this.current||this.current.done||this.dashLeft>0)return false;
    let {x,z}=input;
    if(!Math.hypot(x,z)){
      // Choose a clear sidestep, preferring a landing still within counter range.
      const foe=this.current,origin=this.echoLeft?this.echoPoint:foe.enemy;
      const angle=Math.atan2(p.z-origin.z,p.x-origin.x);
      let best=-Infinity;
      for(let i=0;i<12;i++){
        const a=angle+i*Math.PI/6,dx=Math.cos(a),dz=Math.sin(a);
        const end={x:p.x,z:p.z};
        for(let j=0;j<10;j++){
          end.x=sweepAxis(end,'x',dx*.38,this.area);
          end.z=sweepAxis(end,'z',dz*.38,this.area);
        }
        const side=this.echoLeft?distance(end,origin):Math.abs(Math.sin(a-angle))*2;
        const score=distance(end,p)+side-.32*distance(end,foe.site);
        if(score>best){x=dx;z=dz;best=score;}
      }
    }
    const length=Math.hypot(x,z);
    this.dashOrigin={x:p.x,z:p.z};
    this.direction={x:x/length,z:z/length};
    this.dashLeft=(this.clears.includes('mist')?1.65:2.6)*(this.current.talents.agile?.65:1);this.dashAge=0;
    return true;
  }
  step(dt:number,p:Point){
    if(!Number.isFinite(dt)||dt<=0||dt>.25)return;
    const enemy=this.current;
    if(enemy?.done){enemy.step(dt,p);return;}
    this.guardLeft=Math.max(0,this.guardLeft-dt);this.dashLeft=Math.max(0,this.dashLeft-dt);
    if(this.dashAge<.2){
      const d=Math.min(dt,.2-this.dashAge)*19;
      p.x=sweepAxis(p,'x',d*this.direction.x,this.area);
      p.z=sweepAxis(p,'z',d*this.direction.z,this.area);
    }
    this.dashAge+=dt;
    if(enemy&&distance(p,enemy.site)>10){this.retreat();return;}
    if(enemy&&this.echoPending&&enemy.pulse<=0){
      this.echoPending=false;this.echoPoint={x:p.x,z:p.z};this.echoLeft=this.echoDuration;
    }
    if(enemy&&this.echoLeft>0){
      this.echoLeft=Math.max(0,this.echoLeft-dt);
      if(!this.echoLeft&&distance(p,this.echoPoint)<=echoRadius){
        if(enemy.talents.shield())enemy.defence='aurora';
        else if(enemy.autoGuard){enemy.autoGuard=false;enemy.defence='aurora';}
        else {if(--enemy.health<=0)enemy.phase='lost';enemy.defence='hit';}
      }
      return;
    }
    for(const [id,b] of this.foes){
      if(distance(p,b.site)>28)continue;
      b.step(dt,p,!this.active||id===this.active);
      if(!this.active&&b.phase==='chase'){this.target=this.active=id;}
    }
  }
}
