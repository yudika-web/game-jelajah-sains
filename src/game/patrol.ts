import {Talents} from './talentTree';
import {combatWindow} from './combatTempo';
import type {PatrolBonuses} from './explorerKit';
import type {RegionId} from './gameState';
import {characterConfig} from '../engine/characterConfig';
import {along,contact,entry,Orb} from './flight';
import {findPath,walkable,type NavigationArea,type Point} from '../engine/navigation';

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
  const radius=(area.radius??characterConfig.navigationRadius)-1e-7;
  return walkable(b,area)&&!area.obstacles.some(box=>entry(a,b,box,radius)<=1);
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
  readonly orb:Orb;
  readonly shot={x:0,z:0};
  private readonly previous={x:0,z:0};
  private readonly probe={x:0,z:0};
  private readonly priorEnemy={x:0,z:0};
  private lastPlayer:Point|null=null;
  private waypoint:Point;
  private route:Point[]=[];
  private planAt=0;
  private readonly goal={x:0,z:0};
  private readonly localArea:NavigationArea;
  get pursuing(){return this.phase==='chase'&&this.route.length>0;}
  phase:Phase='patrol';
  defence:Defence=null;
  readonly talents:Talents;
  readonly maxHealth:number;
  get quickShot(){
    return this.canPulse&&this.cores>1&&(this.defence==='dodge'||this.defence==='mend')&&this.talents.quickShot(this.elapsed);
  }
  health:number;
  autoGuard:boolean;
  healed=false;
  echoed=false;
  get doublePulse(){return this.bonuses.skill==='echo'&&!this.echoed&&this.defence==='shield'&&this.cores>1;}
  private get reach(){return (this.bonuses.gear==='lens'?10.5:8.5)+(this.talents.precise?2:0);}
  cores=3;
  blocked=0;
  dodged=0;
  elapsed=0;
  time=0;
  shield=false;
  pulse=0;
  twinPulse=false;
  lastPulseAt:number|null=null;
  inRange=false;
  private contact=false;
  constructor(public readonly region:PatrolRegion,private area:NavigationArea,private relaxed=false,
    readonly bonuses:PatrolBonuses={gear:null,skill:null,extraTime:0},origin?:Point,readonly challenge=false){
    this.talents=new Talents(bonuses.tree);
    this.health=this.maxHealth=(bonuses.gear==='crystal'?4:3)+this.talents.extraHeart;
    this.autoGuard=bonuses.gear==='aurora';
    this.site=origin?{...patrols[region],x:origin.x,z:origin.z}:patrols[region];
    this.enemy={x:this.site.x,z:this.site.z};
    this.orb=new Orb(this.origin,this.aim,this.site.radius,this.site.kind==='vine');
    const {x,z}=this.site,limits=area.bounds;
    this.localArea={...area,bounds:{
      minX:Math.max(x-11,limits.minX),maxX:Math.min(x+11,limits.maxX),
      minZ:Math.max(z-11,limits.minZ),maxZ:Math.min(z+11,limits.maxZ),
    }};
    this.waypoint={x:this.site.x+1.45,z:this.site.z};
  }
  get done(){return this.phase==='won'||this.phase==='lost';}
  get duration(){
    switch(this.phase){
      case 'warn':return combatWindow(2.1,3.6,this.relaxed,this.challenge)+this.talents.warning+(this.bonuses.skill==='alert' ? .8 : 0);
      case 'strike':return this.site.kind==='beetle'?.62:.78;
      case 'exposed':return combatWindow(2.45,4,this.relaxed,this.challenge)+this.talents.exposure+this.bonuses.extraTime+(this.bonuses.gear==='bloom'?1.2:0);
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
    copy(this.shot,this.lastPlayer!);
    this.lastPulseAt=this.time;
    this.twinPulse=this.quickShot;
    this.health=this.talents.heal('pulse',this.health,this.maxHealth);
    this.pulse=.46;
    if(this.doublePulse){this.cores-=2;this.echoed=true;}
    else this.cores-=this.twinPulse?2:1;
    this.change(this.cores===0?'won':'return');
    return true;
  }
  private change(phase:Phase){
    this.phase=phase;this.elapsed=0;
    this.route.length=0;this.planAt=0;
  }
  private move(to:Point,amount:number){
    const d=distance(this.enemy,to);
    if(!d)return;
    const t=Math.min(1,amount/d);
    const next={x:this.enemy.x+(to.x-this.enemy.x)*t,z:this.enemy.z+(to.z-this.enemy.z)*t};
    if(clear(this.enemy,next,this.area))copy(this.enemy,next);
  }
  // Only pursue a previously spotted player. Cache the local detour and drop
  // redundant grid corners as soon as a shorter segment becomes walkable.
  private follow(to:Point,amount:number){
    if(clear(this.enemy,to,this.area)){
      this.route.length=0;this.move(to,amount);return;
    }
    if(this.time>=this.planAt&&(!this.route.length||distance(this.goal,to)>.7)){
      copy(this.goal,to);this.planAt=this.time+.5;
      this.route=findPath(this.enemy,to,this.localArea);
    }
    while(this.route.length&&distance(this.enemy,this.route[0])<.035)this.route.shift();
    if(!this.route.length)return;
    for(let i=this.route.length-1;i>0;i--){
      if(clear(this.enemy,this.route[i],this.area)){this.route.splice(0,i);break;}
    }
    this.move(this.route[0],amount);
  }
  step(dt:number,player:Point,engage=true){
    if(!Number.isFinite(dt)||dt<=0||dt>.25)return;
    // Substeps keep the charging beetle from skipping the player at low frame rates.
    const count=Math.ceil(dt*60);
    const last=this.lastPlayer??={x:player.x,z:player.z};
    copy(this.probe,last);
    for(let i=1;i<=count;i++){
      copy(this.previous,this.probe);
      this.tick(dt/count,along(this.probe,last,player,i/count),engage);
    }
    copy(last,player);
  }
  private tick(dt:number,player:Point,engage:boolean){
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
        if(engage&&near&&d<=(mobile?7.4:site.range)&&clear(enemy,player,this.area))this.change('chase');
        break;
      case 'chase':
        if(!near||this.elapsed>7){this.change('return');break;}
        if(d>site.range||!clear(enemy,player,this.area)){
          if(mobile)this.follow(player,dt*2.6);
          else this.change('return');
        }else if(this.elapsed>=.55){
          copy(this.aim,player);copy(this.origin,enemy);
          if(site.kind!=='beetle')this.orb.lock(this.area.obstacles);
          this.defence=null;this.contact=false;this.change('warn');
        }
        break;
      case 'warn':
        if(this.fraction===1)this.change('strike');
        break;
      case 'strike':
        if(site.kind==='beetle'){
          copy(this.priorEnemy,enemy);
          along(enemy,this.origin,this.aim,this.fraction*.86);
          if(contact(this.priorEnemy,enemy,this.previous,player,site.radius)<=1)this.contact=true;
        }else{
          const result=this.orb.advance(this.fraction,this.previous,player);
          if(!result)break;
          this.contact=result==='hit';
        }
        if(site.kind!=='beetle'||this.fraction===1){
          if(!this.contact){
            this.defence='dodge';this.dodged++;
            if(this.bonuses.skill==='mend'&&!this.healed&&this.health<this.maxHealth){
              this.defence='mend';this.health++;this.healed=true;
            }else this.health=this.talents.heal('dodge',this.health,this.maxHealth);
          }
          else if(this.shield){this.defence='shield';this.blocked++;}
          else if(this.talents.shield()){this.defence='aurora';this.blocked++;}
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
        this.follow(site,dt*3.6);
        if(distance(enemy,site)<.05&&this.elapsed>.8)this.change('patrol');
        break;
    }
  }
}
