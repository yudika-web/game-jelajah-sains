import {sweepAxis, type NavigationArea, type Point} from '../engine/navigation';
import {distance, type Defence} from './patrol';
import type {PatrolBonuses} from './explorerKit';

export const dock={x:0,z:0};
export const gardenCourt={minX:-3.45,maxX:3.45,minZ:-1,maxZ:2.55};
export const coreHP=4;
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
  private dash={x:0,z:0};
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
  constructor(readonly area:NavigationArea,readonly bonuses:PatrolBonuses,checkpoint:number,public relaxed:boolean){
    this.maxHealth=this.health=bonuses.gear==='crystal'?4:3;
    this.autoGuard=bonuses.gear==='aurora';
    if(checkpoint===1||checkpoint===2){
      this.phase='chase';
      if(checkpoint===2)this.cores=2;
    }
  }
  get done(){return this.phase==='won'||this.phase==='lost';}
  get atDock(){return this.phase==='dock'||this.phase==='repair';}
  get combat(){return !this.done&&!this.atDock&&this.phase!=='return';}
  get duration(){
    switch(this.phase){
      case 'chase':return 1.15;
      case 'warn':return (this.relaxed?3.6:1.85)+(this.bonuses.skill==='alert'?.8:0);
      case 'strike':return .66;
      case 'exposed':return (this.relaxed?4:2.6)+this.bonuses.extraTime+(this.bonuses.gear==='bloom'?1.2:0);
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
    this.dashTime=.2;this.dashCooldown=dashDelay;
    return true;
  }
  fire(player:Point){
    if(!this.combat||this.pulseCooldown>0)return false;
    this.shot.x=player.x;this.shot.z=player.z;
    this.pulse=.46;this.pulseCooldown=pulseDelay;
    // A normal shot can strip plating. Only a shot timed after a successful dodge
    // can break a core. Resolve damage when the wave reaches the drone.
    this.damage=this.phase==='exposed'?2:1;
    if(this.damage===2&&this.bonuses.skill==='echo'&&!this.echo){this.echo=true;this.damage=coreHP;}
    return true;
  }
  private impact(){
    this.hits++;
    this.armor=Math.max(this.damage===1?1:0,this.armor-this.damage);
    if(this.armor>0)return;
    this.cores--;
    this.armor=this.cores?coreHP:0;
    this.origin.x=this.enemy.x;this.origin.z=this.enemy.z;
    this.enter(this.cores?'chase':'return');
  }
  step(dt:number,player:Point){
    if(this.done||!Number.isFinite(dt)||dt<=0||dt>.25)return;
    const count=Math.ceil(dt*120);
    for(let i=0;i<count&&!this.done;i++)this.tick(dt/count,player);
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
    if(this.pulse>0){
      this.pulse=Math.max(0,this.pulse-dt);
      if(!this.pulse)this.impact();
    }
    const f=this.fraction;
    switch(this.phase){
      case 'chase':{
        const x=[0,-2.3,2.3][this.turn%3];
        this.enemy.x+=(x-this.enemy.x)*Math.min(1,dt*5);
        if(f===1){
          this.turn++;
          this.aim.x=player.x;this.aim.z=player.z;
          this.origin.x=this.enemy.x;this.origin.z=this.enemy.z;
          this.defence=null;this.enter('warn');
        }
        break;
      }
      case 'warn':if(f===1)this.enter('strike');break;
      case 'strike':
        // The energy orb bursts at the marked ground position, never tracking a dodge.
        if(f===1){
          if(distance(this.aim,player)>this.site.radius){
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
        break;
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
