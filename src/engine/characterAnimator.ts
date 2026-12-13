import { movementConfig } from './movement';
import type { CharacterRig } from './character';

export type InteractionPose = 'none' | 'greet' | 'read' | 'measure' | 'sample' | 'water' | 'ruler' | 'plant' | 'fishCast' | 'fishWait' | 'fishPull';
export function damp(current: number, target: number, response: number, dt: number) {
  return target + (current - target) * Math.exp(-response * dt);
}
export function turnToward(current: number, target: number, dt: number, response = 11) {
  const delta = Math.atan2(Math.sin(target - current), Math.cos(target - current));
  return current + delta * (1 - Math.exp(-response * dt));
}
export class CharacterAnimator {
  pose: InteractionPose = 'none';
  patrolAction:'guard'|'pulse'|'dash'|null=null;
  pushing = false;
  swimming=false;
  boating = false;
  driving = false;
  floating=false;
  diving=false;
  fishingCast = 0;
  speed = 0;
  state: 'idle' | 'walk' | 'run' | 'interact' | 'float' | 'swim' = 'idle';
  private runBlend = 0;
  stride = 0;
  private time = 0;
  private blend = 0;
  private waveTime = Infinity;
  private poseTime = 0;
  private turn = 0;
  private interaction = 0;
  private lookYaw = 0;
  private requestedLook = 0;
  private lastPose: InteractionPose = 'none';
  private activePose: InteractionPose = 'none';
  private arms;
  private legs;
  private armJoints;
  private previousArmRotations = new Float64Array(18);
  constructor(readonly rig: CharacterRig, private phase = 0) {
    this.arms = [rig.leftArm, rig.rightArm]; this.legs = [rig.leftLeg, rig.rightLeg];
    this.armJoints = [rig.leftArm.shoulder, rig.leftArm.elbow, rig.leftArm.hand, rig.rightArm.shoulder, rig.rightArm.elbow, rig.rightArm.hand];
  }
  setPose(pose: InteractionPose) {
    if (this.pose === pose) return;
    this.pose = pose;
    this.poseTime = 0;
    this.cancelGreeting();
    if (pose === 'greet') this.greet();
  }
  greet(delay = 0) { this.waveTime = -delay; }
  cancelGreeting() { this.waveTime = Infinity; }
  get greeting() { return this.waveTime < 1.65; }
  get waving() { return this.greeting && this.waveTime >= 0; }
  /** Signed change in world heading, including turns through the ±π seam. */
  steer(delta: number, dt: number) {
    const angle = Math.atan2(Math.sin(delta), Math.cos(delta));
    this.turn = damp(this.turn, dt > 0 ? Math.max(-1,Math.min(1,angle/(dt*5))) : 0, 9, dt);
  }
  lookAt(relativeYaw: number) { this.requestedLook = Math.max(-.65, Math.min(.65, relativeYaw)); }
  /** distance is the *actual* navigation displacement after collision resolution. */
  update(dt: number, distance: number, reducedMotion = false) {
    dt = Math.min(Math.max(dt, 0), movementConfig.maxFrameTime);
    const r = this.rig;
    for (let i = 0; i < this.armJoints.length; i++) {
      const rotation = this.armJoints[i].rotation;
      this.previousArmRotations[i * 3] = rotation.x; this.previousArmRotations[i * 3 + 1] = rotation.y; this.previousArmRotations[i * 3 + 2] = rotation.z;
    }
    this.time += dt;
    this.poseTime += dt;
    this.waveTime += dt;
    if(this.pushing || this.boating || this.driving || this.swimming || this.diving || this.floating) this.cancelGreeting();
    this.speed = dt > 0 ? distance / dt : 0;
    const walking = !this.swimming && !this.boating && !this.driving && !this.floating && !this.diving && this.pose === 'none' && this.speed > .025;
    this.state = this.diving?'swim':this.floating?'float':this.swimming || this.boating || this.driving || this.pose !== 'none' ? 'interact' : !walking ? 'idle' : this.speed > movementConfig.walkSpeed + .35 ? 'run' : 'walk';
    this.blend = damp(this.blend, walking ? Math.min(1, this.speed / movementConfig.walkSpeed) : 0, walking ? 18 : 24, dt);
    const running = walking ? Math.max(0, Math.min(1, (this.speed - movementConfig.walkSpeed) / (movementConfig.runSpeed - movementConfig.walkSpeed))) : 0;
    this.runBlend = damp(this.runBlend, running, 14, dt);
    // Stop advancing the cycle at a wall: only a short settling transition remains.
    this.stride += reducedMotion || !walking ? 0 : distance * (2.65 - .48 * running);
    const wave = reducedMotion ? 0 : Math.sin(this.stride);
    const sway = reducedMotion ? 0 : Math.sin(this.time * 1.6 + this.phase);
    const moving = reducedMotion ? 0 : this.blend;
    this.interaction = damp(this.interaction, this.pose === 'none' ? 0 : 1, 10, dt);
    if (this.pose !== 'none') this.activePose = this.pose;
    const pose = this.interaction > .001 ? this.activePose : 'none';
    // A short reach, a hold and a return. Each action starts on its own clock.
    const beat = reducedMotion ? 0 : Math.sin(Math.min(1,this.poseTime/1.85)*Math.PI)**2;
    const bank = moving * this.turn;
    const breathe = reducedMotion ? 0 : sway * .0015;
    r.torso.scale.y = 1 + breathe;
    r.torso.rotation.z = sway * .008 * (1 - moving) + wave * moving * .025 - bank*.09;
    r.torso.rotation.y = -wave * moving * (.06 + this.runBlend*.06) + .11*bank;
    r.torso.rotation.x = moving * (.035 + this.runBlend * .09);
    r.visual.position.y = r.dimensions.visualY; // feet remain on the ground; no root bobbing
    this.lookYaw = damp(this.lookYaw, this.requestedLook, 5, dt);
    r.head.rotation.y = this.lookYaw + bank*.14 + (reducedMotion ? 0 : Math.sin(this.time * .55 + this.phase) * .035);
    r.head.rotation.x = reducedMotion ? 0 : Math.sin(this.time * .8 + this.phase) * .015;
    const blink = (this.time + this.phase) % (4.6 + this.phase*.22);
    r.eyes.scale.y = reducedMotion ? 1 : 1-.90*Math.max(0,1-Math.abs(blink-2.3)/.105);
    for (let i = 0; i < 2; i++) {
      const side = i === 0 ? -1 : 1, step = wave * (i === 0 ? 1 : -1);
      const a = this.arms[i], l = this.legs[i];
      a.shoulder.rotation.set(step * moving * (.46 + this.runBlend * .32) - this.runBlend*moving*.10, 0, side * (.035 + moving*.055));
      a.elbow.rotation.set(0,0,0);
      a.hand.rotation.set(0, 0, 0);
      const angle = -step * moving * (r.kind==='nara' ? .055 : .38 + this.runBlend * .20);
      l.hip.rotation.x = angle;
      // Plant the lower boot corner during stance. Lift only the returning leg.
      const swing = Math.max(0, Math.cos(this.stride) * -side);
      const lift = r.kind==='nara' ? 0 : swing*swing*moving*(.105+.115*this.runBlend);
      l.hip.position.y = 1.35*Math.cos(angle) + .30*Math.abs(Math.sin(angle)) + lift;
      l.knee.rotation.set(0,0,0); l.ankle.rotation.set(0,0,0);
    }
    if (pose !== this.lastPose) {
      r.tools.notebook.visible = pose === 'read';
      r.tools.meter.visible = pose === 'measure';
      r.tools.sample.visible = pose === 'sample';
      r.tools.wateringCan.visible = pose === 'water'; r.tools.ruler.visible = pose === 'ruler';
      this.lastPose = pose;
    }
    const interaction = this.interaction;
    if (pose === 'read') {
      r.leftArm.shoulder.rotation.x -= (1.12+.18*beat)*interaction;
      r.leftArm.shoulder.rotation.z += .19*interaction;
      r.leftArm.hand.rotation.y = .36*interaction;
      r.head.rotation.x += (.2+.055*beat)*interaction;
      r.head.rotation.y -= (.17-.13*beat)*interaction;
    } else if (pose === 'measure' || pose === 'sample' || pose === 'water' || pose === 'ruler' || pose === 'plant') {
      const reach = pose==='water' ? 1.08 : pose==='sample' ? .68+.58*beat :
        pose==='measure' ? 1.18-.27*beat : pose==='plant' ? .70+.33*beat : .96;
      r.rightArm.shoulder.rotation.x -= reach * interaction;
      r.head.rotation.x += (.16+.09*beat) * interaction;
      r.head.rotation.y += .14*interaction;
      if(pose==='water') r.rightArm.hand.rotation.x = (.85+.91*beat)*interaction;
      if(pose==='sample'||pose==='ruler'||pose==='measure') r.rightArm.hand.rotation.x = reach*interaction;
      if(pose==='measure') r.rightArm.shoulder.rotation.z += beat*.19*interaction;
      if(pose==='ruler') r.rightArm.shoulder.rotation.y = -.24*beat*interaction;
      if(pose==='plant'){
        r.torso.rotation.x += (.12+.24*beat)*interaction;
        r.leftArm.shoulder.rotation.x -= .55*beat*interaction;
      }
    } else if (pose === 'fishCast' || pose === 'fishWait' || pose === 'fishPull') {
      r.rightArm.shoulder.rotation.x=-(pose==='fishCast'?1.8-this.fishingCast*.95:pose==='fishPull'?1.35:.85)*interaction;
      r.leftArm.shoulder.rotation.x=-.65*interaction;r.torso.rotation.x=(pose==='fishPull'?-.04:.02)*interaction;
    }
    if(this.waving || pose==='greet'){
      const t=this.waveTime;
      const strength=this.waving ? (reducedMotion ? 1 : Math.min(1,t/.28,(1.65-t)/.36)) : 0;
      const flutter=this.waving && !reducedMotion ? Math.sin((t-.27)*Math.PI*4) : 0;
      const nod=this.waving && !reducedMotion ? Math.sin(Math.PI*Math.min(1,t/.68)) : 0;
      const reserved=r.kind==='wira'||r.kind==='ratri';
      const salute=r.kind==='damar'||r.kind==='bima';
      const relaxed=pose==='greet' ? interaction*(1-strength) : 0;
      r.rightArm.shoulder.rotation.z += strength*(reserved?.46:salute?1.7:2.17+flutter*.27);
      r.rightArm.shoulder.rotation.x -= strength*(reserved?.93:salute?.83:.43)+.32*relaxed;
      r.head.rotation.x += nod*(reserved?.25:.14);
      r.torso.rotation.x += nod*.055;
      if(!reducedMotion && relaxed){
        const explain=Math.max(0,Math.sin(this.poseTime*2.3))**2*relaxed;
        r.leftArm.shoulder.rotation.x -= .64*explain;
        r.leftArm.shoulder.rotation.z -= .30*explain;
        r.head.rotation.x += .065*explain;
      }
    }
    if(r.tools.bucket.visible && this.pose==='none'){
      r.rightArm.shoulder.rotation.x*=.22;
      r.rightArm.hand.rotation.x=-r.rightArm.shoulder.rotation.x-r.torso.rotation.x;
    }
    if(this.pushing && this.pose==='none') {
      r.leftArm.shoulder.rotation.x=-.85;r.rightArm.shoulder.rotation.x=-.85;
      r.leftArm.shoulder.rotation.z=-.025;r.rightArm.shoulder.rotation.z=.025;
      r.torso.rotation.x=reducedMotion?0:.06;
    }
    if(this.patrolAction==='dash'&&!reducedMotion){
      r.visual.position.y-=.18;
      r.torso.rotation.x=.36;
      r.leftArm.shoulder.rotation.x=.85;
      r.rightArm.shoulder.rotation.x=.85;
    }else if(this.patrolAction){
      const guard=this.patrolAction==='guard';
      r.leftArm.shoulder.rotation.set(guard?-1.1:-.65,0,guard?.26:-.12);
      r.rightArm.shoulder.rotation.set(guard?-1.1:-1.52,0,guard?-.26:.06);
      if(!reducedMotion)r.torso.rotation.y+=guard?0:.16;
    }
    if(this.swimming){r.visual.position.y=r.dimensions.visualY-.90;r.torso.rotation.x=.85;for(let i=0;i<2;i++){this.arms[i].shoulder.rotation.x=-1.2+(reducedMotion?0:Math.sin(this.time*4+i*Math.PI)*.35*Math.min(1,this.speed));this.legs[i].hip.rotation.x=.5+(reducedMotion?0:Math.sin(this.time*4+i*Math.PI)*.16*Math.min(1,this.speed));}}
    if(this.diving){r.torso.rotation.set(.78,0,0);r.head.rotation.x=-.35;for(let i=0;i<2;i++){this.arms[i].shoulder.rotation.x=-1.05+(reducedMotion?0:Math.sin(this.time*4+i*Math.PI)*.22*Math.min(1,this.speed));this.arms[i].shoulder.rotation.z=i===0?-.12:.12;this.legs[i].hip.rotation.x=.55+(reducedMotion?0:Math.sin(this.time*4+i*Math.PI)*.25*Math.min(1,this.speed));}}
    if(this.floating){r.torso.rotation.set(.035,0,0);for(const arm of this.arms){arm.shoulder.rotation.x=-.35;arm.shoulder.rotation.z=arm===this.arms[0]?-.18:.18;}for(const leg of this.legs){leg.hip.rotation.x=.12;leg.hip.position.y=1.35;}}
    if(this.boating){for(const leg of this.legs){leg.hip.rotation.x=-1.25;leg.hip.position.y=1.35;}r.leftArm.shoulder.rotation.x=-.75;r.rightArm.shoulder.rotation.x=-.75;r.torso.rotation.set(0,0,0);}
    if (this.driving) {
      for (const leg of this.legs) { leg.hip.rotation.x = -1.26; leg.hip.position.y = 1.35; }
      r.leftArm.shoulder.rotation.set(-1.18, 0, .16);
      r.rightArm.shoulder.rotation.set(-1.18, 0, -.16);
      r.torso.rotation.set(.035, 0, 0);
    }
    for (let i = 0; i < this.armJoints.length; i++) {
      const rotation = this.armJoints[i].rotation;
      rotation.x = damp(this.previousArmRotations[i * 3], rotation.x, 18, dt);
      rotation.y = damp(this.previousArmRotations[i * 3 + 1], rotation.y, 18, dt);
      rotation.z = damp(this.previousArmRotations[i * 3 + 2], rotation.z, 18, dt);
    }
    // Anchor the sleeve to the collar using the final smoothed angle, even on release.
    const rest=-r.leftArm.shoulder.position.x;
    const raised=Math.max(0,Math.min(1,(r.rightArm.shoulder.rotation.z-.35)/1.18));
    r.rightArm.shoulder.position.x=rest+(.55-rest)*raised;
  }
}
