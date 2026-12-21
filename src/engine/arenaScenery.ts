import * as T from 'three';
import {EnvironmentKit} from './environmentKit';
import type {BossId} from '../game/regionalBoss';

const flat=-Math.PI/2,brass='#d99b54',iron='#2e4159',ink='#122941';
const ring=(r:number,w:number)=>new T.TorusGeometry(r,w,5,28);
function seed(value:number){
  return ()=>((value=Math.imul(1664525,value)+1013904223>>>0)/4294967296);
}

// Pigment, pool ripples and contact shading share one static, mipmapped plane.
// Its top stays below the playable deck. No lighting pass or frame updates.
export function basin(scene:T.Scene,kind:BossId|'cave'){
  const colors={
    orchid:['#45936e','#21654e','#103f3b','#0a2831'],
    manta:['#36b4b9','#128da2','#115b80','#0a3559'],
    falcon:['#435366','#273e56','#13273c','#091624'],
    cave:['#253855','#142443','#0a1329','#061320'],
  }[kind];
  const mat=new T.MeshBasicMaterial({color:colors[2]});
  const ground=new T.Mesh(new T.PlaneGeometry(64,64),mat);
  ground.rotation.x=flat;ground.position.y=kind==='cave'?-.85:-.72;
  ground.name='arena-basin';scene.add(ground);
  if(typeof document==='undefined')return;
  const tile=document.createElement('canvas');tile.width=tile.height=1024;
  const ctx=tile.getContext('2d');
  if(!ctx)return;
  const random=seed(97);
  ctx.translate(512,512);ctx.scale(16,16);
  const g=ctx.createRadialGradient(0,-4,0,0,0,22);
  colors.forEach((c,i)=>g.addColorStop([0,.35,.71,1][i],c));
  ctx.fillStyle=g;ctx.fillRect(-32,-32,64,64);
  ctx.lineCap='round';
  if(kind==='falcon'){
    for(let i=-22;i<=22;i+=2){
      ctx.strokeStyle='#00112255';ctx.lineWidth=.08;
      ctx.beginPath();ctx.moveTo(i,-16);ctx.lineTo(i,16);ctx.stroke();
      ctx.beginPath();ctx.moveTo(-28,i);ctx.lineTo(28,i);ctx.stroke();
      for(let j=-12;j<12;j+=2){
        ctx.fillStyle='#c1dfed55';ctx.fillRect(i+.14,j+.14,.1,.1);
      }
    }
  }else{
    for(let i=0;i<1450;i++){
      const x=random()*44-22,z=random()*32-16;
      if(kind==='manta'){
        const w=random()*1.3+.24;
        ctx.beginPath();ctx.moveTo(x,z);ctx.quadraticCurveTo(x+w*.56,z-.16,x+w,z+.06);
        ctx.lineWidth=.025+random()*.09;ctx.strokeStyle=i%3?'#95ffff38':'#07336542';ctx.stroke();
      }else{
        ctx.fillStyle=i%3?'#c3ffd011':'#0015252e';
        ctx.beginPath();ctx.ellipse(x,z,random()*.76+.06,random()*.31+.04,random()*3,0,7);ctx.fill();
      }
    }
  }
  for(const side of [-1,1]){
    const shade=ctx.createRadialGradient(side*7,0,0,side*7,0,2.1);
    shade.addColorStop(0,'#051923bb');shade.addColorStop(1,'#00132600');
    ctx.save();ctx.scale(1,5);ctx.fillStyle=shade;ctx.fillRect(-14,-4,28,8);ctx.restore();
  }
  ctx.shadowColor='#051321';ctx.shadowBlur=16;ctx.shadowOffsetY=7;
  ctx.fillStyle='#071726';ctx.fillRect(-6,-2,12,8);
  const map=new T.CanvasTexture(tile);map.colorSpace=T.SRGBColorSpace;
  mat.map=map;mat.color.set('#ffffff');
}

// A compact rosette uses one folded triangle pair for each side of a petal.
export function rosette(k:EnvironmentKit,x:number,y:number,z:number,r:number,color:string){
  const vertices:number[]=[];
  for(let i=0;i<7;i++){
    const a=i*2*Math.PI/7,u=Math.cos(a),v=Math.sin(a);
    const tip=[u,.4,v],l=[u*.55-v*.27,.09,v*.55+u*.27],h=[u*.55+v*.27,.09,v*.55-u*.27];
    vertices.push(0,0,0,...l,...tip,0,0,0,...tip,...h);
  }
  const petals=new T.BufferGeometry();
  petals.setAttribute('position',new T.Float32BufferAttribute(vertices,3));petals.computeVertexNormals();
  k.shape(petals,color,x,y,z,r,r,r);
  k.rock(x,y+.14*r,z,.3*r,.28*r,.3*r,'#ffcc50');
}

function garden(k:EnvironmentKit){
  const rand=seed(38);
  for(const s of [-1,1]){
    // Planters wrap around the two raised, fluted stone fountains.
    const x=s*5.15,z=-5.25;
    for(let i=0;i<3;i++){
      const y=-.52+i*.35,r=1.38-i*.23;
      k.cylinder(r,.4,i===1?'#537b72':'#a7ba90',x,y,z);
      k.shape(ring(r*.89,.065),brass,x,y+.19,z,1,1,1,flat);
    }
    k.cylinder(.71,.09,'#64d5cc',x,.41,z);
    k.cylinder(.17,.72,'#e0cb8d',x,.72,z);
    k.shape(new T.CylinderGeometry(.58,.15,.31,12),'#94aaa2',x,1,z);
    k.cylinder(.51,.07,'#66fff0',x,1.18,z);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      const flow=new T.QuadraticBezierCurve3(new T.Vector3(x,1.24,z),
        new T.Vector3(x+.45*Math.sin(a),1.64,z+.45*Math.cos(a)),
        new T.Vector3(x+.64*Math.sin(a),.43,z+.64*Math.cos(a)));
      k.shape(new T.TubeGeometry(flow,6,.039,4),'#90f5ea',0,0,0);
    }
    for(let i=0;i<19;i++){
      const a=i*2.4,x=s*(2.1+rand()*4.1),z=7+rand()*4;
      k.shape(new T.CylinderGeometry(.56,.48,.05,10,1,false,a,5.8),'#438b54',x,-.64+i*.005,z);
      if(i%3===0)rosette(k,x,-.47,z,.54,i%2?'#f38ba8':'#fcefc2');
    }
    for(const edge of [-1,1])for(let i=0;i<16;i++){
      const x=s*(1.5+rand()*13),z=edge*(8.8+rand()*4);
      k.rock(x,-.12,z,1.32,.81,1.6,i%2?'#20513b':'#316841',i);
      for(let j=0;j<3;j++)rosette(k,x+rand()-.5,.65,z+rand()-.5,.34+rand()*.22,['#d86794','#ffe29b','#f69968'][i%3]);
    }
    for(let i=0;i<5;i++){
      k.cylinder(.12,1.03,'#8c624e',s*1.05,.12,7+i*1.42);
      k.cylinder(.16,.14,brass,s*1.05,.68,7+i*1.42);
    }
    k.box(.13,.12,5.76,'#bb855c',s*1.05,.49,9.85);
  }
  for(let i=0;i<19;i++)k.box(2.14,.17,.33,i%2?'#ab7c50':'#c39365',0,-.22,6.34+i*.38);
}

function coast(k:EnvironmentKit){
  const clay='#c65640',white='#f6edce';
  for(const s of [-1,1]){
    const x=5.1*s,z=-5.7;
    for(let j=0;j<8;j++)k.rock(x+Math.sin(j*2.4),-.47,z+Math.cos(j*2.4),.68,.65,.71,j%2?'#506273':'#405668',j);
    k.cylinder(1.15,.82,iron,x,-.16,z);
    for(let j=0;j<5;j++){
      const r=.76-j*.065;
      k.shape(new T.CylinderGeometry(r-.065,r,.52,12),j%2?clay:white,x,.5+.52*j,z);
    }
    k.cylinder(.72,.13,iron,x,2.9,z);
    k.cylinder(.43,.62,'#ffe789',x,3.26,z);
    for(let j=0;j<8;j++)k.cylinder(.038,.66,iron,x+.42*Math.sin(.785*j),3.24,z+.42*Math.cos(.785*j));
    k.shape(new T.ConeGeometry(.68,.43,10),clay,x,3.8,z);
    k.cylinder(.042,.45,brass,x,4.14,z);
    for(let i=0;i<3;i++){
      const x=s*(1.3+i*2.2),z=7.4+.4*Math.cos(i);
      k.shape(ring(.91,.038),'#7ddad9',x,-.68,z,1,.76,1,flat);
      k.cylinder(.33,.23,clay,x,-.56,z);
      k.cylinder(.21,.24,white,x,-.35,z);
      k.cylinder(.13,.18,clay,x,-.15,z);
    }
    for(let j=0;j<3;j++){
      if(j===2&&s>0)continue;
      const x=s*(j===0?3:11+j*3),z=j===0?9.88+s*.35:4.1-j*4.8+s*1.57;
      // Research boats with a tapered hull, pilothouse, antenna and wake.
      k.shape(new T.SphereGeometry(1,12,6),white,x,-.54,z,2.18,.61,.83);
      k.box(2.95,.13,1.19,'#996f4c',x,.01,z);
      k.box(1.28,.72,1.03,'#f1e7bf',x,.38,z);
      k.box(1.02,.36,1.07,'#26445e',x,.52,z);
      k.box(1.51,.15,1.26,s>0?clay:'#287194',x,.83,z);
      for(const d of [-1,1]){
        k.box(2.89,.11,.1,white,x,.16,z+d*.62);
        for(let i=-1;i<=1;i++)k.box(.07,.17,.08,iron,x+.37*i,.54,z+d*.55);
        k.shape(ring(.17,.052),'#ff973c',x+d*1.03,.17,z+d*.22,1,1,1,flat);
        for(let i=-1;i<=1;i++)k.cylinder(.085,.19,iron,x+.86*i,.07,z+d*.69);
        k.box(.32,.045,.71,'#afd9e3',x+d*.43,.94,z);
        for(let j=-1;j<=1;j++)k.box(.27,.02,.18,'#25426a',x+d*.43,.973,z+j*.217);
      }
      k.box(.14,.38,.83,ink,x+s*1.48,.16,z);
      k.shape(new T.SphereGeometry(.15,8,5),white,x,.94,z+.32);
      k.cylinder(.038,.98,white,x,.99,z);
      k.box(.57,.09,.12,iron,x,1.51,z,0,.4);
      for(const d of [-1,1])for(let i=0;i<5;i++)
        k.box(.72,.03,.08,'#96e1df',x+s*(1.7+i*.5),-.66,z+d*(.42+.25*i),0,-s*d*.44);
    }
  }
}
function power(k:EnvironmentKit){
  for(const s of [-1,1]){
    for(const z of [-5.6,8.55]){
      const x=s*5.15;
      for(let i=0;i<5;i++)k.cylinder(1.24-i*.12,.33,[ink,brass,iron,'#528993',ink][i],x,-.48+.33*i,z);
      for(let j=0;j<6;j++)k.shape(ring(.56,.073),j%2?'#76e7ed':'#bb905d',x,1.02+j*.22,z,1,1,1,flat);
      k.cylinder(.4,1.33,'#3f939e',x,1.57,z);
      k.shape(new T.OctahedronGeometry(.58),'#9ffff6',x,2.45,z,1,1.38,1);
      for(let j=0;j<6;j++)k.cylinder(.09,1.65,iron,x+.78*Math.sin(j*1.047),1.36,z+.78*Math.cos(j*1.047));
    }
    for(let j=0;j<3;j++){
      const x=s*(3.32-j*.34);
      k.cylinder(.14,7.2,j===1?'#79cfd1':brass,x,-.37,9.92,Math.PI/2);
      for(let i=0;i<4;i++)k.cylinder(.19,.15,iron,x,-.37,6.6+1.8*i,Math.PI/2);
    }
    for(const z of [-10.65,11.78])for(let j=0;j<16;j++){
      const x=s*(.52+j*1.1);
      k.box(1.02,.51,2,iron,x,-.41,z);
      for(let i=0;i<5;i++)k.box(.68,.09,.12,ink,x,-.11,z-.66+.33*i);
      k.box(.74,.12,.085,j%2?brass:'#81e4df',x,-.06,z+.9);
    }
  }
  for(let j=0;j<5;j++){
    const x=(j-2)*2.12;
    k.box(1.88,.36,1.56,iron,x,-.19,-12.14);
    for(const d of [-1,1]){
      k.cylinder(.12,2.1,brass,x+.6*d,.19,-12.08,flat);
      k.cylinder(.15,.58,iron,x+.6*d,.31,-11.07);
    }
    k.box(.88,.16,1.31,ink,x,.13,-12.12);
    for(let i=0;i<5;i++)k.box(.72,.09,.085,i<=j?'#86e9da':'#305269',x,.26,-11.72-i*.2);
  }
  for(const r of [2.06,1.86,1.11])k.shape(ring(r,.056),brass,0,-.49,8.52,1,1,1,flat);
  for(let i=0;i<18;i++){
    const a=i*Math.PI/9;
    k.box(.29,.27,1.32,'#477089',1.03*Math.sin(a),-.49,8.52+1.03*Math.cos(a),0,a+.38);
  }
  k.cylinder(.61,.7,iron,0,-.3,8.52);
  k.cylinder(.33,.22,'#97efed',0,.08,8.52);
}
export function surround(k:EnvironmentKit,id:BossId){
  if(id==='orchid')garden(k);
  else if(id==='manta')coast(k);
  else power(k);
}

// Faceted crystal fans on the outer shelf leave all mirrors and beams clear.
export function crystalShelf(k:EnvironmentKit){
  const rand=seed(303);
  for(let i=0;i<34;i++){
    const a=i*Math.PI/17+.11;
    const x=12*Math.sin(a),z=10.5*Math.cos(a);
    const tint=i%3?'#28abce':'#a772ed',tip=i%3?'#98f4ff':'#e7baff';
    k.rock(x,.3,z,2.2,1.35,2.1,'#16233e',i);
    k.rock(x*1.27,.12,z*1.24,2.5,1.31,2.65,'#112039',i+2);
    if(i%4===0)continue;
    for(let j=-1;j<=1;j++){
      const base=new T.Vector3(x+j*.33,1.12,z+.52*rand());
      const axis=new T.Vector3(.48*j,.96,rand()*.7-.35).normalize();
      const rot=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis);
      const length=(j===0?1.45:.94)*(.7+rand()*.66);
      const r=j===0?.35:.22;
      const part=(g:T.BufferGeometry,d:number,c:string)=>{
        const p=base.clone().addScaledVector(axis,d);
        k.shape(g.applyQuaternion(rot),c,p.x,p.y,p.z);
      };
      part(new T.CylinderGeometry(r,r*.79,length,5),length*.5,tint);
      part(new T.CylinderGeometry(r*1.01,r,.07,5),length*.8,tip);
      part(new T.ConeGeometry(r,.53,5),length+.265,tip);
    }
  }
}
