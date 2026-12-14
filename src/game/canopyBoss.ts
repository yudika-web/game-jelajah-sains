import {combatWindow} from './combatTempo';
import type {BossLoadout} from './explorerKit';
import type {Point} from '../engine/navigation';
import type {CanopyRun,StoryMode} from './canopyMission';

export const bossSteps=['sweep','fans','storm'] as const;
export type BossStep=typeof bossSteps[number];
export type Encounter={step:BossStep}&({mode:'practice'}|{mode:StoryMode;run:CanopyRun;replay:boolean});
export const guardian={x:-70,z:-78};
export const court={minX:-75,maxX:-65,minZ:-74.5,maxZ:-67.8};
export const startPoint={x:-70,z:-70.8};
export const padRadius=1.75, podRadius=1.8, sweepEdge=1.3;
export const pad=(side:number)=>({x:guardian.x+side*3.45,z:startPoint.z});
type Phase='ready'|'warning'|'strike'|'opening'|'hit'|'recover'|'lost'|'won';
const inside=(p:Point,q:Point,r:number)=>Math.hypot(p.x-q.x,p.z-q.z)<=r;

// Positions are in W03 world coordinates. The renderer uses the same locked
// footprints as the hit test, including when a warning starts near a railing.
export class CanopyBoss{
  phase:Phase='ready';
  health:number;
  readonly maxHealth:number;
  autoGuard:boolean;
  healed=false;
  justHealed=false;
  echoed=false;
  private usedTurn=-1;
  private dashSpeed=16;
  focusLeft=0;
  dashAge=Infinity;
  dashOrigin={...startPoint};
  dashDirection={x:0,z:0};
  counters=0;
  dodged=0;
  damageTaken=0;
  missed=0;
  turn=0;
  elapsed=0;
  side=-1;
  shield=false;
  private guarded=-2;
  result:'safe'|'blocked'|'hurt'|'gust'|'aurora'|null=null;
  shot={...startPoint};
  pods:Point[]=[];
  constructor(readonly step:BossStep,public slow=false,
    readonly loadout:BossLoadout={gear:null,skill:null,technique:'dash',extraTime:0},readonly challenge=false){
    this.health=this.maxHealth=loadout.gear==='crystal'?4:3;
    this.autoGuard=loadout.gear==='aurora';
  }
  get lens(){return this.loadout.gear==='lens'?.5:0;}
  get fanRadius(){return padRadius+this.lens;}
  get podRadius(){return podRadius-this.lens;}
  get edge(){return sweepEdge-this.lens;}
  get canUse(){
    if(this.phase!=='warning'&&this.phase!=='strike')return false;
    if(this.loadout.technique==='dash')return this.usedTurn!==this.turn;
    return this.usedTurn<0&&(this.loadout.technique!=='gust'||!this.shield);
  }
  useTechnique(p:Point,input:Point){
    if(!this.canUse)return false;
    this.usedTurn=this.turn;
    if(this.loadout.technique==='focus')this.focusLeft=3;
    else if(this.loadout.technique==='gust'){
      this.result='gust';this.change('opening');
    }else{
      this.dashOrigin={x:p.x,z:p.z};this.dashAge=0;
      this.dashSpeed=16;
      let {x,z}=input;
      if(!Math.hypot(x,z)){
        if(this.pattern==='pods'){
          const targetZ=this.pods[0].z;
          z=Math.abs(p.z-targetZ)>this.podRadius?Math.sign(p.z-targetZ):targetZ>(court.minZ+court.maxZ)/2?-1:1;
        }
        else if(this.pattern==='roots'){
          x=this.fan.x-p.x;z=this.fan.z-p.z;
          this.dashSpeed=Math.min(16,Math.hypot(x,z)/.18);
        }
        else x=this.side;
      }
      const length=Math.hypot(x,z)||1;
      this.dashDirection={x:x/length,z:z/length};
    }
    return true;
  }
  // Dash and Focus use real time. Only the opponent's clock slows down.
  private advanceTechnique(dt:number,p:Point){
    if(this.dashAge<.18){
      const distance=Math.min(dt,.18-this.dashAge)*this.dashSpeed;
      p.x=Math.max(court.minX,Math.min(court.maxX,p.x+this.dashDirection.x*distance));
      p.z=Math.max(court.minZ,Math.min(court.maxZ,p.z+this.dashDirection.z*distance));
    }
    this.dashAge+=dt;
    const focused=Math.min(dt,this.focusLeft);
    this.focusLeft-=focused;
    return dt-focused*.55;
  }
  get pattern(){return this.step==='fans'?'roots':this.step==='storm'&&this.turn%2?'pods':'sweep';}
  get fan(){return pad(this.side);}
  get duration(){
    switch(this.phase){
      case 'warning':{
        const base=this.step==='fans'?2.95:this.step==='storm'?1.85:2.4;
        return combatWindow(base,base*1.55,this.slow,this.challenge)+(this.loadout.skill==='alert'?.8:0);
      }
      case 'strike':return .45;
      case 'opening':return combatWindow(2.9,4.5,this.slow,this.challenge)+this.loadout.extraTime+(this.loadout.gear==='bloom'?1.2:0)+(this.result==='gust'?1:0);
      case 'hit':return .85;
      case 'recover':return 1.05;
      default:return Infinity;
    }
  }
  get progress(){return Math.min(1,this.elapsed/this.duration);}
  get canShield(){return (this.phase==='warning'||this.phase==='strike')&&this.turn-this.guarded>=2;}
  protect(){
    if(!this.canShield)return false;
    this.guarded=this.turn;this.shield=true;return true;
  }
  safe(p:Point){
    if(this.pattern==='roots')return inside(p,this.fan,this.fanRadius);
    if(this.pattern==='pods')return !this.pods.some(q=>inside(p,q,this.podRadius));
    return (p.x-guardian.x)*this.side>this.edge;
  }
  canCounter(p:Point){return this.phase==='opening'&&(this.step!=='fans'||this.safe(p));}
  counter(p:Point){
    if(!this.canCounter(p))return false;
    this.echoed=this.result==='blocked'&&this.loadout.skill==='echo';
    if(this.echoed)this.guarded=-2;
    this.shot={x:p.x,z:p.z};this.counters++;this.change('hit');return true;
  }
  private change(phase:Phase){this.phase=phase;this.elapsed=0;}
  private warn(p:Point){
    this.result=null;this.justHealed=this.echoed=false;
    this.side=this.step==='fans'?(this.turn%2?1:-1):p.x>=guardian.x?-1:1;
    this.pods=[-4.1,0,4.1].map(dx=>({x:p.x+dx,z:p.z})).filter(q=>q.x>=court.minX-this.podRadius&&q.x<=court.maxX+this.podRadius);
    this.change('warning');
  }
  begin(p:Point){if(this.phase==='ready')this.warn(p);}
  tick(dt:number,p:Point){
    if(!Number.isFinite(dt)||dt<=0||!Number.isFinite(this.duration))return;
    this.elapsed+=this.advanceTechnique(Math.min(dt,.25),p);
    if(this.elapsed<this.duration)return;
    switch(this.phase){
      case 'warning':this.change('strike');break;
      case 'strike':
        this.result=this.safe(p)?'safe':this.shield?'blocked':'hurt';
        if(this.result==='hurt'&&this.autoGuard){this.result='aurora';this.autoGuard=false;}
        if(this.result==='safe'&&this.loadout.skill==='mend'&&!this.healed&&this.health<this.maxHealth){
          this.health++;this.justHealed=this.healed=true;
        }
        this.shield=false;
        if(this.result==='safe')this.dodged++;
        if(this.result==='hurt'){this.health--;this.damageTaken++;}
        this.change(!this.health?'lost':this.result==='hurt'?'recover':'opening');break;
      case 'hit':this.change(this.counters===2?'won':'recover');break;
      case 'opening':this.missed++;this.change('recover');break;
      case 'recover':this.turn++;this.warn(p);break;
    }
  }
}
