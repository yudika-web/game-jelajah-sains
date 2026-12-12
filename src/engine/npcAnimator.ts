import type {CharacterKind, CharacterRig} from './character';
import {CharacterAnimator,turnToward,type InteractionPose} from './characterAnimator';

const routines:Partial<Record<CharacterKind,InteractionPose>>={
  nara:'read',ratri:'read',wira:'sample',sari:'plant',damar:'read',
  lestari:'sample',bima:'measure',raka:'measure',mira:'ruler',
};
export const greetingRange=7;

/** The actor stays at the mission anchor. Only orientation and the rig change. */
export class NpcAnimator extends CharacterAnimator {
  private routineTime:number;
  private attentive=false;
  constructor(rig:CharacterRig,phase:number){
    super(rig,phase);
    this.routineTime=phase*2;
  }
  reply(){
    this.setPose('none');
    this.greet(.32);
  }
  follow(dt:number,x:number,z:number,conversation:boolean,reduced:boolean){
    const distance=Math.hypot(x,z);
    // A little hysteresis prevents putting a notebook away and taking it out every frame.
    this.attentive=distance<(this.attentive?3.7:3.1);
    const listening=conversation||this.attentive||this.greeting;
    if(!listening && !reduced)this.routineTime=(this.routineTime+dt)%10;
    const working=!listening && this.routineTime<4.8;
    const job=routines[this.rig.kind]??'none';
    this.setPose(conversation?'greet':working?job:'none');
    const root=this.rig.root;
    const bearing=Math.atan2(x,z);
    const glance=distance<greetingRange && !working;
    const target=listening?bearing:glance?Math.max(-.7,Math.min(.7,bearing)):0;
    root.rotation.y=turnToward(root.rotation.y,target,dt,listening?5:2.6);
    const offset=bearing-root.rotation.y;
    this.lookAt((listening||glance)?Math.atan2(Math.sin(offset),Math.cos(offset)):0);
    this.update(dt,0,reduced);
  }
}
