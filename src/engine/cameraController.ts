import * as THREE from 'three';
import { damp } from './characterAnimator';
import { characterConfig } from './characterConfig';

export const distances=['near','normal','far','wide','panorama'] as const;
export type CameraDistance=typeof distances[number];
export const cameraDistances: Record<CameraDistance, number> = { near: 8.5, normal: 10.8, far: 14, wide:18, panorama:24 };
export const zoomLabels:Record<CameraDistance,string>={near:'1,25×',normal:'1×',far:'0,8×',wide:'0,6×',panorama:'0,45×'};
export function stepCamera(distance:CameraDistance,direction:1|-1){
  return distances[Math.min(distances.length-1,Math.max(0,distances.indexOf(distance)+direction))];
}

export class FollowCamera {
  distance: CameraDistance = 'normal';
  exploration=true;
  get framingDistance(){
    const extended=this.distance==='wide'||this.distance==='panorama';
    if(extended&&(!this.exploration||this.interactionFraming||this.conversation||this.inspectionWidth>0))return 'normal';
    return this.distance;
  }
  targetHeight:number=characterConfig.cameraTargetHeight;distanceScale=1;
  yaw = .25;
  pitch = .46;
  safeDistance = cameraDistances.normal;
  interactionFraming = false;
  conversation = false;
  interactionYaw = 0;
  inspectionWidth = 0; // Optional apparatus framing; exploration preferences remain unchanged.
  private target = new THREE.Vector3();
  private offset = new THREE.Vector3();
  private desired = new THREE.Vector3();
  private hit = new THREE.Vector3();
  private direction = new THREE.Vector3();
  private ray = new THREE.Ray();
  private currentDistance = cameraDistances.normal;
  private width = 1;
  private height = 1;
  private shiftX = 0;
  private shiftY = 0;
  private paddedBoxes: THREE.Box3[];
  constructor(readonly camera: THREE.PerspectiveCamera, boxes: THREE.Box3[]) {
    // Approximate camera radius keeps the near plane clear of wall corners.
    this.paddedBoxes = boxes.map(b => b.clone().expandByScalar(.30));
  }
  setObstacles(boxes: THREE.Box3[]) { this.paddedBoxes = boxes.map(b => b.clone().expandByScalar(.30)); }
  reset() { this.yaw = .25; this.pitch = .46; }
  resize(width: number, height: number) {
    this.width = width; this.height = height;
    this.camera.aspect = width / height;
    // Move the character modestly right of centre on wide screens, away from the mission card.
    const shift = width >= 701 ? Math.min(width * .065, 100) : 0;
    this.camera.setViewOffset(width, height, -shift, 0, width, height);
    this.shiftX = -shift; this.shiftY = 0;
    this.camera.updateProjectionMatrix();
  }
  private clearance(direction: THREE.Vector3, maximum: number) {
    this.ray.set(this.target, direction);
    let distance = maximum;
    for (const box of this.paddedBoxes) {
      if (this.ray.intersectBox(box, this.hit)) distance = Math.min(distance, Math.max(.025, this.hit.distanceTo(this.target) - .1));
    }
    return distance;
  }
  update(position: THREE.Vector3, dt: number, reducedMotion: boolean, immediate = false) {
    const sidePanel=this.conversation && this.width>=500 && this.width>this.height;
    const wide = this.width >= 701 || sidePanel;
    const shiftX = this.interactionFraming ? (wide ? this.width * (sidePanel && this.width<701 ? .28 : .20) : 0) : (wide ? -Math.min(this.width * .065, 100) : 0);
    const shiftY = wide ? 0 : this.height * (this.interactionFraming ? .16 : -.055);
    this.shiftX = reducedMotion || immediate ? shiftX : damp(this.shiftX, shiftX, 8, dt);
    this.shiftY = reducedMotion || immediate ? shiftY : damp(this.shiftY, shiftY, 8, dt);
    this.camera.setViewOffset(this.width, this.height, this.shiftX, this.shiftY, this.width, this.height);
    // Follow the stable world root, not the animated torso/head.
    this.target.copy(position); this.target.y += this.targetHeight;
    const angle = this.yaw + this.interactionYaw;
    // Lift the panorama above nearby roofs without changing the player's orbit.
    const framing=this.framingDistance;
    const pitch=Math.min(1.23,this.pitch+(framing==='panorama' ? .32 : framing==='wide' ? .19 : 0));
    this.offset.set(Math.sin(angle)*Math.cos(pitch),Math.sin(pitch),Math.cos(angle)*Math.cos(pitch));
    const requested = Math.max(cameraDistances[framing]*this.distanceScale, this.inspectionWidth / (2 * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)) * this.camera.aspect) * (wide ? 1.8 : 1.1));
    this.safeDistance = this.clearance(this.offset, requested);
    this.currentDistance = immediate || reducedMotion || this.safeDistance < this.currentDistance ? this.safeDistance : damp(this.currentDistance, this.safeDistance, 5, dt);
    this.desired.copy(this.target).addScaledVector(this.offset, this.currentDistance);
    this.camera.position.lerp(this.desired, immediate || reducedMotion ? 1 : 1 - Math.exp(-9 * dt));
    // Smoothing an orbit can sweep across a corner even if the desired ray is clear.
    this.direction.copy(this.camera.position).sub(this.target);
    const length = this.direction.length();
    if (length > 0) {
      this.direction.divideScalar(length);
      const clear = this.clearance(this.direction, length);
      if (clear < length) this.camera.position.copy(this.target).addScaledVector(this.direction, clear);
    }
    this.camera.lookAt(this.target);
  }
}
