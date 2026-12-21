import * as THREE from 'three';
import {dashDelay,type GardenDuel} from '../game/gardenDuel';
import type {Point} from './navigation';
import {clamp01,ease} from './combatMotion';

// One instance buffer per emitter, reused throughout the encounter.
export function buildSparks(root:THREE.Object3D){
  const count=14,part=new THREE.Object3D();
  const spray=new THREE.InstancedMesh(new THREE.OctahedronGeometry(1),
    new THREE.MeshBasicMaterial({transparent:true,depthWrite:false}),count);
  spray.name='energy-sparks';spray.visible=false;spray.frustumCulled=false;
  spray.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const color=new THREE.Color();
  for(let i=0;i<count;i++)spray.setColorAt(i,color.set(i%3===0?'#ffffff':i%3===1?'#86fffb':'#ffe687'));
  root.add(spray);
  return (point:Point,y:number,age:number,reduced:boolean,hurt=false)=>{
    spray.visible=!reduced&&age>=0&&age<.58;
    if(!spray.visible)return;
    const t=age/.58;
    spray.material.color.set(hurt?'#ff6843':'#ffffff');
    spray.position.set(point.x,y,point.z);
    spray.material.opacity=1-ease((t-.48)/.52);
    for(let i=0;i<count;i++){
      const a=i*2.39996,travel=(.31+1.21*(1-(1-t)**2))*(.7+(i%4)*.16);
      part.position.set(Math.sin(a)*travel,Math.max(.15-y,(i%5*.58+1)*age-4.9*age*age),Math.cos(a)*travel);
      part.rotation.set(a+t*4,a,.7*t);
      const size=.094*(1-t*.65);
      part.scale.set(size,size*(1.7+i%3),size);
      part.updateMatrix();spray.setMatrixAt(i,part.matrix);
    }
    spray.instanceMatrix.needsUpdate=true;
  };
}

// Taper three curved strips along the distance actually travelled. A dash
// against a wall cannot leave a trail through the neighbouring flower bed.
export function buildSlipstream(parent:THREE.Group){
  const vertices:number[]=[],colors:number[]=[],indices:number[]=[];
  for(const side of [-1,0,1])for(let i=0;i<=12;i++){
    const f=i/12,curve=Math.sin(f*Math.PI),start=vertices.length/3;
    for(const edge of [-1,1]){
      vertices.push(side*(.22+.28*curve)+edge*.074*curve,.23+curve*(side===0?.68:.29),f);
      colors.push(side===0?.84:.17,1,1,curve*.88);
    }
    if(i)indices.push(start-2,start-1,start,start,start-1,start+1);
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,4));
  geometry.setIndex(indices);
  const ribbon=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({
    vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide
  }));
  ribbon.name='dash-wake';ribbon.visible=false;parent.add(ribbon);
  return (duel:GardenDuel|{dashAge:number;dashOrigin:Point},player:Point,reduced:boolean)=>{
    const age='dashAge' in duel?duel.dashAge:dashDelay-duel.dashCooldown;
    const dx=player.x-duel.dashOrigin.x,dz=player.z-duel.dashOrigin.z;
    const length=Math.hypot(dx,dz);
    ribbon.visible=!reduced&&age<.38&&length>.08;
    if(!ribbon.visible)return;
    const end=ease((age-.18)/.20);
    ribbon.position.set(player.x-dx*(1-end),0,player.z-dz*(1-end));
    ribbon.rotation.y=Math.atan2(dx,dz);
    ribbon.scale.z=length*(1-end);
    ribbon.material.opacity=1-end;
  };
}

// A broken halo winds inward during the warning, then opens with the core.
export function buildIris(body:THREE.Group,core:THREE.Mesh){
  const iris=new THREE.Group();
  iris.name='core-iris';iris.position.copy(core.position);iris.position.z+=.11;body.add(iris);
  const material=new THREE.MeshBasicMaterial({color:0xff7140,side:THREE.DoubleSide});
  const arc=new THREE.RingGeometry(.36,.425,12,1,0,Math.PI*.48);
  for(let i=0;i<3;i++){
    const blade=new THREE.Mesh(arc,material);
    blade.rotation.z=i*Math.PI*2/3;iris.add(blade);
  }
  return (warn:boolean,open:boolean,f:number,reduced:boolean)=>{
    iris.visible=warn||open;
    if(!iris.visible)return;
    material.color.set(warn?'#ff583a':'#78ffe1');
    iris.rotation.z=reduced?0:warn?-4*ease(f):f*2;
    iris.scale.setScalar(reduced?1:warn?1.58-.65*clamp01(f):1+.22*Math.sin(Math.PI*f));
  };
}

// The two projectiles diverge along the local horizontal axis, then meet
// again at the same impact time. No extra meshes for ordinary encounters.
export function buildTwinPulse(parent:THREE.Object3D,pulse:THREE.Object3D){
  const twin=pulse.clone();
  twin.name='kilatan';
  twin.visible=false;
  parent.add(twin);
  return (active:boolean,progress:number,reduced:boolean)=>{
    twin.visible=pulse.visible&&active;
    if(!twin.visible)return;
    twin.position.copy(pulse.position);
    twin.quaternion.copy(pulse.quaternion);
    twin.scale.copy(pulse.scale);
    const side=reduced?.48:Math.sin(progress*Math.PI)*.92;
    pulse.translateX(side);twin.translateX(-side);
  };
}
