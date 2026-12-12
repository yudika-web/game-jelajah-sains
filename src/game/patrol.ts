import type {PatrolBonuses} from './explorerKit';
import type {RegionId} from './gameState';
import {walkable,type NavigationArea,type Point} from '../engine/navigation';

export const patrols={
  town:{name:'Drone Prisma',kind:'drone',x:1,z:-1.4,range:4.4,radius:1.25,
    hint:'Drone mengejar lalu mengirim bola energi. Keluar dari lingkaran merah atau aktifkan perisai.'},
  garden:{name:'Sulur Spora',kind:'vine',x:0,z:-2,range:6.8,radius:2.05,
    hint:'Sulur berakar di tempat. Hindari lingkaran spora yang lebar atau gunakan perisai.'},
  workshop:{name:'Kumbang Kristal',kind:'beetle',x:12,z:-3.6,range:4.7,radius:1.05,
    hint:'Kumbang menerjang sepanjang jalur merah. Bergerak ke samping atau gunakan perisai.'},
} as const;
export type PatrolRegion=keyof typeof patrols;
export function hasPatrol(region:RegionId):region is PatrolRegion{return Object.hasOwn(patrols,region);}
export function approach(region:PatrolRegion){
  const site=patrols[region];return {x:site.x,z:site.z+5.6};
}
export const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z);
function copy(a:Point,b:Point){a.x=b.x;a.z=b.z;}
function clear(a:Point,b:Point,area:NavigationArea){
  const steps=Math.ceil(distance(a,b)/.12);
  const p={x:0,z:0};
  for(let i=1;i<=steps;i++){
    p.x=a.x+(b.x-a.x)*i/steps;p.z=a.z+(b.z-a.z)*i/steps;
    if(!walkable(p,area))return false;
  }
  return true;
}
type Phase='patrol'|'chase'|'warn'|'strike'|'exposed'|'return'|'won'|'lost';
export type Defence='shield'|'dodge'|'hit'|'aurora'|'mend'|null;

// Combat uses world coordinates and the region's actual walkable surfaces.
// All transient state is discarded on exit. Only a successful first clear goes in field notes.
export class Patrol {
  readonly site;
  readonly enemy:Point;
  readonly aim={x:0,z:0};
  readonly origin={x:0,z:0};
  private waypoint:Point;
  phase:Phase='patrol';
  defence:Defence=null;
  readonly maxHealth:number;
  health:number;
  autoGuard:boolean;
  healed=false;
  echoed=false;
  get doublePulse(){return this.bonuses.skill==='echo'&&!this.echoed&&this.defence==='shield'&&this.cores>1;}
  private get reach(){return this.bonuses.gear==='lens'?10.5:8.5;}
  cores=3;
  blocked=0;
  dodged=0;
  elapsed=0;
  time=0;
  shield=false;
  pulse=0;
  inRange=false;
  private contact=false;
  constructor(public readonly region:PatrolRegion,private area:NavigationArea,private relaxed=false,
    readonly bonuses:PatrolBonuses={gear:null,skill:null,extraTime:0}){
    this.health=this.maxHealth=bonuses.gear==='crystal'?4:3;
    this.autoGuard=bonuses.gear==='aurora';
    this.site=patrols[region];
    this.enemy={x:this.site.x,z:this.site.z};
    this.waypoint={x:this.site.x+1.45,z:this.site.z};
  }
  get done(){return this.phase==='won'||this.phase==='lost';}
  get duration(){
    switch(this.phase){
      case 'warn':return (this.relaxed?3.6:2.1)+(this.bonuses.skill==='alert' ? .8 : 0);
      case 'strike':return this.site.kind==='beetle'?.62:.78;
      case 'exposed':return (this.relaxed?4:2.45)+this.bonuses.extraTime+(this.bonuses.gear==='bloom'?1.2:0);
      default:return 0;
    }
  }
  get fraction(){return this.duration?Math.min(1,this.elapsed/this.duration):0;}
  get canShield(){return (this.phase==='warn'||this.phase==='strike')&&!this.shield&&!this.contact;}
  get canPulse(){return this.phase==='exposed'&&this.inRange&&this.pulse===0;}
  protect(){
    if(!this.canShield)return false;
    this.shield=true;return true;
  }
  counter(){
    if(!this.canPulse)return false;
    this.pulse=.46;
    if(this.doublePulse){this.cores-=2;this.echoed=true;}
    else this.cores--;
    this.change(this.cores===0?'won':'return');
    return true;
  }
  private change(phase:Phase){
    this.phase=phase;this.elapsed=0;
  }
  private move(to:Point,amount:number){
    const d=distance(this.enemy,to);
    if(!d)return;
    const t=Math.min(1,amount/d);
    const next={x:this.enemy.x+(to.x-this.enemy.x)*t,z:this.enemy.z+(to.z-this.enemy.z)*t};
    if(clear(this.enemy,next,this.area)&&clear(this.site,next,this.area))copy(this.enemy,next);
  }
  step(dt:number,player:Point){
    if(!Number.isFinite(dt)||dt<=0||dt>.25)return;
    // Substeps keep the charging beetle from skipping the player at low frame rates.
    const count=Math.ceil(dt*60);
    for(let i=0;i<count;i++)this.tick(dt/count,player);
  }
  private tick(dt:number,player:Point){
    this.pulse=Math.max(0,this.pulse-dt);
    if(this.done)return;
    this.time+=dt;this.elapsed+=dt;
    const enemy=this.enemy,site=this.site;
    const d=distance(player,enemy),near=distance(player,site)<=8;
    const mobile=site.kind!=='vine';
    switch(this.phase){
      case 'patrol':
        if(mobile){
          if(distance(enemy,this.waypoint)<.08)this.waypoint.x=2*site.x-this.waypoint.x;
          this.move(this.waypoint,dt*1.25);
        }
        if(near&&d<=(mobile?7.4:site.range)&&clear(enemy,player,this.area)&&clear(site,player,this.area))this.change('chase');
        break;
      case 'chase':
        if(!near||!clear(enemy,player,this.area)||!clear(site,player,this.area)){this.change('return');break;}
        if(d>site.range){
          if(mobile){
            this.move(player,dt*2.25);
            if(this.elapsed>4)this.change('return');
          }
          else this.change('return');
        }else if(this.elapsed>=.55){
          copy(this.aim,player);copy(this.origin,enemy);
          this.defence=null;this.contact=false;this.change('warn');
        }
        break;
      case 'warn':
        if(this.fraction===1)this.change('strike');
        break;
      case 'strike':
        if(site.kind==='beetle'){
          const travel=this.fraction*.86;
          enemy.x=this.origin.x+(this.aim.x-this.origin.x)*travel;
          enemy.z=this.origin.z+(this.aim.z-this.origin.z)*travel;
          if(distance(enemy,player)<=site.radius)this.contact=true;
        }
        if(this.fraction===1){
          if(site.kind!=='beetle')this.contact=distance(this.aim,player)<=site.radius;
          if(!this.contact){
            this.defence='dodge';this.dodged++;
            if(this.bonuses.skill==='mend'&&!this.healed&&this.health<this.maxHealth){
              this.defence='mend';this.health++;this.healed=true;
            }
          }
          else if(this.shield){this.defence='shield';this.blocked++;}
          else if(this.autoGuard){this.defence='aurora';this.autoGuard=false;this.blocked++;}
          else {this.defence='hit';this.health--;}
          this.shield=false;
          this.inRange=distance(player,enemy)<=this.reach&&clear(player,enemy,this.area);
          this.change(this.health===0?'lost':'exposed');
        }
        break;
      case 'exposed':
        if(site.kind==='beetle'&&this.elapsed<.36)this.move(this.origin,dt*6.5);
        this.inRange=distance(player,enemy)<=this.reach&&clear(player,enemy,this.area);
        if(this.fraction===1)this.change('return');
        break;
      case 'return':
        if(this.pulse>0)break;
        this.move(site,dt*3.6);
        if(distance(enemy,site)<.05&&this.elapsed>.8)this.change('patrol');
        break;
    }
  }
}
