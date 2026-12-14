import {dashDelay, type GardenDuel} from '../game/gardenDuel';
import type {Patrol} from '../game/patrol';
import type {CharacterRig} from './character';

export type CombatPose=
  | {action:'ready'|'guard'|'pulse'|'hit'|'spent'|'recover',strength:number}
  | {action:'dash',strength:number,dx:number,dz:number};
export const clamp01=(n:number)=>Math.min(1,Math.max(0,n));
export function ease(n:number){
  const t=clamp01(n);
  return t*t*(3-2*t);
}
// Short follow-through, slower return. All times are simulation seconds.
export function kick(age:number,rise:number,end:number){
  return age<rise?ease(age/rise):1-ease((age-rise)/(end-rise));
}

export function playerPose(b:Patrol|GardenDuel,outro:number):CombatPose|null{
  const duel='dashTime' in b?b:null;
  if(b.phase==='lost')return {action:'spent',strength:ease(outro/.52)};
  if(duel&&!duel.combat)return null;
  const dashAge=duel?dashDelay-duel.dashCooldown:Infinity;
  if(duel&&dashAge<.32)return {action:'dash',strength:kick(dashAge,.09,.32),dx:duel.dashDirection.x,dz:duel.dashDirection.z};
  if(b.shield)return {action:'guard',strength:1};
  const impact=duel?b.phase==='chase':b.phase==='exposed';
  if(impact&&b.defence==='hit'&&b.elapsed<.44)
    return {action:'hit',strength:kick(b.elapsed,.09,.44)};
  if(b.pulse>0)return {action:'pulse',strength:kick(.46-b.pulse,.09,.5)};
  if(impact&&(b.defence==='shield'||b.defence==='aurora')&&b.elapsed<.32)
    return {action:'guard',strength:1-ease(b.elapsed/.32)};
  if(impact&&b.defence==='hit'&&b.elapsed<.81)
    return {action:'recover',strength:kick(b.elapsed-.44,.1,.37)};
  return b.phase==='warn'||b.phase==='strike'||b.phase==='chase'||b.phase==='exposed'
    ?{action:'ready',strength:1}:null;
}

// The avatar has rigid sleeves and boots. Rotate at their actual pivots, leaving
// the navigation root and planted foot height untouched.
export function poseExplorer(r:CharacterRig,pose:CombatPose,reduced:boolean){
  const {action}=pose;
  const k=reduced?1:pose.strength;
  const torso=r.torso.rotation,head=r.head.rotation;
  const left=r.leftArm.shoulder.rotation,right=r.rightArm.shoulder.rotation;
  if(action==='ready'){
    left.x=left.x*.38-.48;right.x=right.x*.38-.68;
    left.z=-.2;right.z=.18;
    if(!reduced){torso.x+=.1;torso.y-=.12;head.x-=.14;}
  }else if(action==='dash'){
    left.x=right.x=reduced?.4:1.12*k;
    left.z=-.52*k;right.z=.52*k;
    if(!reduced){
      // World movement is camera-aligned, whereas shoulders turn toward the lock.
      const yaw=r.root.rotation.y,s=Math.sin(yaw),c=Math.cos(yaw);
      const side=pose.dx*c-pose.dz*s,forward=pose.dx*s+pose.dz*c;
      torso.x=(.18+.37*forward)*k;torso.z=-side*.43*k;head.x=-torso.x*.74;
      r.visual.position.y+=.12*k;
      for(const [leg,sign] of [[r.leftLeg,-1],[r.rightLeg,1]] as const){
        const angle=sign*.54*k;
        leg.hip.rotation.x=angle;
        leg.hip.position.y=1.35*Math.cos(angle)+.30*Math.abs(Math.sin(angle));
      }
    }
  }else if(action==='guard'){
    left.set(-1.24*k,0,.31*k);right.set(-1.24*k,0,-.31*k);
    if(!reduced){torso.x=.23*k;head.x=-.18*k;}
  }else if(action==='pulse'){
    left.set(-.48*k,0,-.87*k);right.set(-1.71*k,0,.14*k);
    if(!reduced){torso.y=-.44*k;torso.x=.17*k;head.y=.32*k;head.x=-.24*k;}
  }else if(action==='hit'){
    left.set(-.24,0,-1.23*k);right.set(-.54,0,1.06*k);
    if(!reduced){torso.x=-.39*k;torso.z=.24*k;head.x=.29*k;}
  }else if(action==='spent'){
    torso.x=(reduced?.28:.65)*k;head.x=.46*k;
    left.set(-torso.x,0,-.12);right.set(-torso.x,0,.12);
  }else if(!reduced){
    torso.x=.24*k;head.x=-.27*k;
    left.z=-.39*k;right.z=.39*k;
  }
}
