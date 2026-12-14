import {combatWindow} from './combatTempo';
import {sweepAxis, type NavigationArea, type Point} from '../engine/navigation';
import {along,contact,firstBarrier,Orb} from './flight';
import {distance, type Defence} from './patrol';
import type {PatrolBonuses} from './explorerKit';

export const dock={x:0,z:0};
export const gardenCourt={minX:-3.45,maxX:3.45,minZ:-1,maxZ:2.55};
// These garden screens stand just beyond the northern edge of the walking area.
// Coordinates are shared with the 3D frames and the collision test.
export const screens=[-2.3,2.3].map(x=>({x,z:-1.56,width:1.32,depth:.16}));
export const coreHP=4,wingDelay=.22;
const flightTime=.66;
export const dashDelay=1.45, guardDelay=9, pulseDelay=.52;
type Phase='dock'|'chase'|'warn'|'strike'|'exposed'|'return'|'repair'|'won'|'lost';

// The approach and the first broken core reuse the two existing Bab I checkpoints.
// Running the duel again never erases the completed expedition.
export class GardenDuel {
  readonly site={kind:'drone',radius:1.36} as const;
  readonly enemy={x:0,z:-4.7};
  readonly aim={x:0,z:0};
  readonly origin={x:0,z:0};
  readonly shot={x:0,z:0};
  readonly orb=new Orb(this.origin,this.aim,this.site.radius);
  // Both drones lock the same spot, but fly, collide and take damage separately.
  readonly wing={x:0,z:-6};
  readonly wingOrigin={x:0,z:0};
  readonly wingOrb=new Orb(this.wingOrigin,this.aim,this.site.radius);
  private readonly priorWing={x:0,z:0};
  private formation=1;
  wingArmor=coreHP;
  wingScreen=-1;
  lead:'A'|'B'='A';
  private aimingWing=false;
  private shotAtWing=false;
  lastShot:'A'|'B'='A';
  get paired(){return this.cores===2;}
  get selected(){return this.aimingWing?'B':this.lead;}
  get target(){return this.aimingWing?this.wing:this.enemy;}
  select(id:'A'|'B'){
    if(!this.paired||!this.combat||this.selected===id)return false;
    this.aimingWing=id==='B';
    return true;
  }
  readonly pulseTarget={x:0,z:0};
  readonly wave={x:0,z:0};
  private readonly previous={x:0,z:0};
  private readonly probe={x:0,z:0};
  private readonly priorEnemy={x:0,z:0};
  private readonly waveEnd={x:0,z:0};
  private readonly recharge=[0,0];
  private lastPlayer:Point|null=null;
  private waveWall=Infinity;
  private flank=0;
  aimedScreen=-1;
  coverCount=0;
  pulseResult:'blocked'|'miss'|'hit'|null=null;
  pulseFlash=0;
  readonly dashOrigin={x:0,z:0};
  private dash={x:0,z:0};
  get dashDirection():Readonly<Point>{return this.dash;}
  lastImpact:(Point&{id:'A'|'B';time:number;retired:boolean})|null=null;
  private turn=0;
  phase:Phase='dock';
  elapsed=0;
  time=0;
  health:number;
  readonly maxHealth:number;
  cores=3;
  armor=coreHP;
  shield=false;
  autoGuard:boolean;
  defence:Defence=null;
  dodged=0;
  hits=0;
  pulse=0;
  dashTime=0;
  dashCooldown=0;
  guardCooldown=0;
  pulseCooldown=0;
  private damage=0;
  private healed=false;
  private echo=false;
  constructor(readonly area:NavigationArea,readonly bonuses:PatrolBonuses,checkpoint:number,public relaxed:boolean,readonly challenge=false){
    this.maxHealth=this.health=bonuses.gear==='crystal'?4:3;
    this.autoGuard=bonuses.gear==='aurora';
    if(checkpoint===1||checkpoint===2){
      this.phase='chase';
      if(checkpoint===2){this.cores=2;this.deployWing();}
    }
  }
  private deployWing(){
    this.formation=Math.sign(this.enemy.x)||this.flank||1;
    this.wing.x=-this.formation*3.7;
    this.wing.z=-6.1;
  }
  get flanking(){return this.phase==='chase'&&this.flank!==0;}
  screenActive(index:number){
    return this.combat&&this.phase!=='exposed'&&this.turn>=this.recharge[index];
  }
  private solidScreens(){
    return screens.filter((_,i)=>this.screenActive(i));
  }
  get attacking(){return this.phase==='warn'||this.phase==='strike';}
  get protectedAim(){
    return this.attacking&&this.aimedScreen>=0&&(!this.paired||this.wingScreen>=0);
  }
  get done(){return this.phase==='won'||this.phase==='lost';}
  get atDock(){return this.phase==='dock'||this.phase==='repair';}
  get combat(){return !this.done&&!this.atDock&&this.phase!=='return';}
  get duration(){
    switch(this.phase){
      case 'chase':return 1.15;
      case 'warn':return (this.paired?.45:0)+combatWindow(1.85,3.6,this.relaxed,this.challenge)+(this.bonuses.skill==='alert'?.8:0);
      case 'strike':return flightTime+(this.paired?wingDelay:0);
      case 'exposed':return combatWindow(2.6,4,this.relaxed,this.challenge)+this.bonuses.extraTime+(this.bonuses.gear==='bloom'?1.2:0);
      case 'return':return 1.1;
      default:return 0;
    }
  }
  get fraction(){return this.duration?Math.min(1,this.elapsed/this.duration):0;}
  private enter(next:Phase){this.phase=next;this.elapsed=0;}
  interact(player:Point){
    if(!this.atDock||distance(player,dock)>1.55)return false;
    this.enter(this.phase==='dock'?'chase':'won');
    return true;
  }
  get canShield(){return (this.phase==='warn'||this.phase==='strike')&&this.guardCooldown===0;}
  protect(){
    if(!this.canShield)return false;
    this.shield=true;this.guardCooldown=guardDelay;
    return true;
  }
  evade(input:Point,player:Point){
    if(!this.combat||this.dashCooldown>0)return false;
    const length=Math.hypot(input.x,input.z);
    this.dash=length ? {x:input.x/length,z:input.z/length} : {x:player.x>1e-6?-1:1,z:0};
    this.dashOrigin.x=player.x;this.dashOrigin.z=player.z;
    this.dashTime=.2;this.dashCooldown=dashDelay;
    return true;
  }
  fire(player:Point){
    if(!this.combat||this.pulseCooldown>0)return false;
    this.shot.x=this.wave.x=player.x;this.shot.z=this.wave.z=player.z;
    // Switching lock never redirects a pulse that has already left the player.
    this.shotAtWing=this.aimingWing;
    this.lastShot=this.selected;
    this.pulseTarget.x=this.target.x;this.pulseTarget.z=this.target.z;
    this.pulseResult=null;
    this.waveWall=firstBarrier(this.shot,this.pulseTarget,this.solidScreens(),.16).fraction;
    this.pulse=.46;this.pulseCooldown=pulseDelay;
    // A normal shot can strip plating. Only a shot timed after a successful dodge
    // can break a core. Resolve damage when the wave reaches the drone.
    this.damage=this.phase==='exposed'?2:1;
    if(this.damage===2&&this.bonuses.skill==='echo'&&!this.echo)this.damage=coreHP;
    return true;
  }
  private advancePulse(dt:number){
    const start=1-this.pulse/.46;
    this.pulse=Math.max(0,this.pulse-dt);
    const end=1-this.pulse/.46;
    along(this.waveEnd,this.shot,this.pulseTarget,end);
    const t=this.shotAtWing?contact(this.wave,this.waveEnd,this.priorWing,this.wing,.76)
      :contact(this.wave,this.waveEnd,this.priorEnemy,this.enemy,.76);
    const target=start+(end-start)*t;
    const wall=this.phase==='exposed'?Infinity:this.waveWall;
    const stop=Math.min(end,wall,target);
    along(this.wave,this.shot,this.pulseTarget,stop);
    if(stop===wall)this.pulseResult='blocked';
    else if(stop===target)this.pulseResult='hit';
    else if(end>=1)this.pulseResult='miss';
    else return;
    this.pulse=0;this.pulseFlash=.24;
    if(this.pulseResult==='hit')this.impact();
  }
  private impact(){
    if(this.damage===coreHP)this.echo=true;
    this.hits++;
    const remaining=Math.max(this.damage===1?1:0,(this.shotAtWing?this.wingArmor:this.armor)-this.damage);
    if(this.shotAtWing)this.wingArmor=remaining;
    else this.armor=remaining;
    // Keep the actual hit location through the wing-to-lead handover.
    const victim=this.shotAtWing?this.wing:this.enemy;
    this.lastImpact={x:victim.x,z:victim.z,id:this.lastShot,time:this.time,retired:remaining===0&&this.paired};
    if(remaining>0)return;
    this.cores--;
    if(this.cores===2){
      this.armor=coreHP;
      this.deployWing();
    }else if(this.cores===1&&!this.shotAtWing){
      // Promote the survivor without resetting its position, identity or damage.
      this.lead='B';
      Object.assign(this.enemy,this.wing);
      this.armor=this.wingArmor;
    }
    this.aimingWing=false;
    this.origin.x=this.enemy.x;this.origin.z=this.enemy.z;
    this.enter(this.cores?'chase':'return');
  }
  step(dt:number,player:Point){
    if(this.done||!Number.isFinite(dt)||dt<=0||dt>.25)return;
    // World movement has already run for this frame. Sweep from the last observed
    // position to the new one, adding the dash only once, in simulation time.
    const last=this.lastPlayer??={x:player.x,z:player.z};
    const count=Math.ceil(dt*120);
    const dx=(player.x-last.x)/count,dz=(player.z-last.z)/count;
    this.probe.x=last.x;this.probe.z=last.z;
    for(let i=0;i<count&&!this.done;i++){
      this.previous.x=this.probe.x;this.previous.z=this.probe.z;
      if(dx)this.probe.x=sweepAxis(this.probe,'x',dx,this.area);
      if(dz)this.probe.z=sweepAxis(this.probe,'z',dz,this.area);
      this.tick(dt/count,this.probe);
    }
    last.x=player.x=this.probe.x;last.z=player.z=this.probe.z;
  }
  private pursue(player:Point,dt:number){
    // Follow before locking. After an intercepted shot, cross to the opposite
    // wing to see around that panel instead of repeating the same approach.
    const side=this.flank||(!this.turn?0:this.origin.x>0?-1:1);
    const x=this.flank?side*2.28:Math.max(-2.35,Math.min(2.35,player.x*.76+side*1.45));
    const z=Math.max(-5.4,Math.min(-3.6,player.z-4.95));
    if(this.paired){
      // Stay in separate lanes. The trailing drone attacks from a deeper angle.
      const lateral=player.x*.17;
      this.fly(this.enemy,this.formation*2.48+lateral,z,dt);
      this.fly(this.wing,-this.formation*2.85+lateral,z-.95,dt);
    }else this.fly(this.enemy,x,z,dt);
  }
  private fly(drone:Point,x:number,z:number,dt:number){
    const dx=x-drone.x,dz=z-drone.z;
    const amount=Math.min(1,dt*5,dt*4.95/Math.max(.001,Math.hypot(dx,dz)));
    drone.x+=dx*amount;drone.z+=dz*amount;
  }
  private resolveVolley(player:Point){
    // Offset the launches by 220 ms, but resolve at most one heart per volley.
    const first=this.orb.advance(Math.min(1,this.elapsed/flightTime),this.previous,player);
    const second=this.paired&&this.elapsed>wingDelay
      ?this.wingOrb.advance(Math.min(1,(this.elapsed-wingDelay)/flightTime),this.previous,player):null;
    if(!first||(this.paired&&!second))return;
    if(first==='cover'||second==='cover'){
      const panel=first==='cover'?this.aimedScreen:this.wingScreen;
      this.flank=-Math.sign(screens[panel].x);
      if(first==='cover')this.recharge[this.aimedScreen]=this.turn+3;
      if(second==='cover')this.recharge[this.wingScreen]=this.turn+3;
      this.coverCount++;
    }
    this.turn++;
    if(first!=='hit'&&second!=='hit'){
      this.defence='dodge';this.dodged++;
      if(this.bonuses.skill==='mend'&&!this.healed&&this.health<this.maxHealth){
        this.health++;this.healed=true;
      }
    }else if(this.shield)this.defence='shield';
    else if(this.autoGuard){this.autoGuard=false;this.defence='aurora';}
    else {this.defence='hit';this.health--;}
    this.shield=false;
    this.enter(!this.health?'lost':this.defence==='dodge'?'exposed':'chase');
  }
  private tick(dt:number,player:Point){
    this.time+=dt;this.elapsed+=dt;
    this.pulseCooldown=Math.max(0,this.pulseCooldown-dt);
    this.guardCooldown=Math.max(0,this.guardCooldown-dt);
    this.dashCooldown=Math.max(0,this.dashCooldown-dt);
    if(this.dashTime>0){
      const travel=Math.min(this.dashTime,dt)*12;
      this.dashTime=Math.max(0,this.dashTime-dt);
      player.x=sweepAxis(player,'x',this.dash.x*travel,this.area);
      player.z=sweepAxis(player,'z',this.dash.z*travel,this.area);
    }
    this.pulseFlash=Math.max(0,this.pulseFlash-dt);
    this.priorEnemy.x=this.enemy.x;this.priorEnemy.z=this.enemy.z;
    this.priorWing.x=this.wing.x;this.priorWing.z=this.wing.z;
    if(this.phase==='chase')this.pursue(player,dt);
    if(this.pulse>0)this.advancePulse(dt);
    const f=this.fraction;
    switch(this.phase){
      case 'chase':
        if(f===1){
          this.aim.x=player.x;this.aim.z=player.z;
          this.origin.x=this.enemy.x;this.origin.z=this.enemy.z;
          this.defence=null;this.flank=0;
          const active=this.solidScreens();
          this.orb.lock(active);
          this.aimedScreen=screens.indexOf(active[this.orb.barrier.index]);
          if(this.paired){
            Object.assign(this.wingOrigin,this.wing);
            this.wingOrb.lock(active);
            this.wingScreen=screens.indexOf(active[this.wingOrb.barrier.index]);
          }
          this.enter('warn');
        }
        break;
      case 'warn':if(f===1)this.enter('strike');break;
      case 'strike':this.resolveVolley(player);break;
      case 'exposed':
        if(f===1&&this.pulse===0)this.enter('chase');
        break;
      case 'return':
        this.enemy.x=this.origin.x*(1-f);this.enemy.z=this.origin.z*(1-f);
        if(f===1)this.enter('repair');
        break;
    }
  }
}
