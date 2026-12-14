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
  health=3;
  counters=0;
  turn=0;
  elapsed=0;
  side=-1;
  shield=false;
  private guarded=-2;
  result:'safe'|'blocked'|'hurt'|null=null;
  shot={...startPoint};
  pods:Point[]=[];
  constructor(readonly step:BossStep,public slow=false){}
  get pattern(){return this.step==='fans'?'roots':this.step==='storm'&&this.turn%2?'pods':'sweep';}
  get fan(){return pad(this.side);}
  get duration(){
    switch(this.phase){
      case 'warning':return (this.slow?1.55:1)*(this.step==='fans'?2.95:this.step==='storm'?1.85:2.4);
      case 'strike':return .45;
      case 'opening':return this.slow?4.5:2.9;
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
    if(this.pattern==='roots')return inside(p,this.fan,padRadius);
    if(this.pattern==='pods')return !this.pods.some(q=>inside(p,q,podRadius));
    return (p.x-guardian.x)*this.side>sweepEdge;
  }
  canCounter(p:Point){return this.phase==='opening'&&(this.step!=='fans'||this.safe(p));}
  counter(p:Point){
    if(!this.canCounter(p))return false;
    this.shot={x:p.x,z:p.z};this.counters++;this.change('hit');return true;
  }
  private change(phase:Phase){this.phase=phase;this.elapsed=0;}
  private warn(p:Point){
    this.result=null;
    this.side=this.step==='fans'?(this.turn%2?1:-1):p.x>=guardian.x?-1:1;
    this.pods=[-4.1,0,4.1].map(dx=>({x:p.x+dx,z:p.z})).filter(q=>q.x>=court.minX-podRadius&&q.x<=court.maxX+podRadius);
    this.change('warning');
  }
  begin(p:Point){if(this.phase==='ready')this.warn(p);}
  tick(dt:number,p:Point){
    if(!Number.isFinite(dt)||dt<=0||!Number.isFinite(this.duration))return;
    this.elapsed+=Math.min(dt,.2);
    if(this.elapsed<this.duration)return;
    switch(this.phase){
      case 'warning':this.change('strike');break;
      case 'strike':
        this.result=this.safe(p)?'safe':this.shield?'blocked':'hurt';
        this.shield=false;
        if(this.result==='hurt')this.health--;
        this.change(!this.health?'lost':this.result==='hurt'?'recover':'opening');break;
      case 'hit':this.change(this.counters===2?'won':'recover');break;
      case 'opening':this.change('recover');break;
      case 'recover':this.turn++;this.warn(p);break;
    }
  }
}
