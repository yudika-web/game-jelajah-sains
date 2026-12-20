import * as T from 'three';
import {EnvironmentKit} from './environmentKit';
import {buildIris} from './combatEffects';
import type {BossId} from '../game/regionalBoss';

const gold='#ffc065',ink='#142337',ivory='#fff1c8';
const sphere=()=>new T.SphereGeometry(1,18,12);
const ring=(r:number,w:number)=>new T.TorusGeometry(r,w,8,40);
const tube=(points:number[][],r:number)=>new T.TubeGeometry(new T.CatmullRomCurve3(points.map(([x,y,z])=>new T.Vector3(x,y,z))),18,r,7);
const lamp=(parent:T.Group,x:number,y:number,z:number,color:string,size:number)=>{
  const m=new T.Mesh(new T.IcosahedronGeometry(size,1),new T.MeshBasicMaterial({color}));
  m.position.set(x,y,z);parent.add(m);return m;
};
// Closed, curved surfaces with a raised midrib. The base sits on the hinge.
function blade(length:number,width:number,bend:number,curve:number){
  const vertices:number[]=[],index:number[]=[];
  for(let i=0;i<=10;i++){
    const t=i/10,w=width*(.04+Math.sin(t*Math.PI)**.7);
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4;
      vertices.push(curve*t*t+w*Math.cos(a),length*t,bend*t*t+.27*w*Math.sin(a));
      const k=i*8+j,n=i*8+(j+1)%8;
      if(i)index.push(k-8,k,n,n,n-8,k-8);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(index);g.computeVertexNormals();
  return g;
}

function orchid(body:T.Group){
  const k=new EnvironmentKit(body),petals:T.Group[]=[];
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    const hinge=new T.Group();body.add(hinge);hinge.rotation.z=a;
    const p=new EnvironmentKit(hinge);
    const long=i%2===0;
    p.shape(blade(long?2.46:2.06,long?.58:.68,-.31,.14),long?'#ad305d':'#ed594f',0,.14,-.06);
    p.shape(blade(long?1.98:1.72,.39,-.21,.12),long?'#ff5760':'#ff925e',0,.27,.06);
    p.shape(blade(1.4,.1,.1,.1),'#ffca70',0,.31,.17);
    for(const s of [-1,1])p.rock(s*.22,1.49,.11,.07,.11,.055,ivory,i);
    p.finish();petals.push(p.root);
  }
  for(const s of [-1,1]){
    k.shape(tube([[0,-.4,-.7],[1.2*s,-1.1,-.6],[2.32*s,-.68,-.1],[2.69*s,.38,.28],[2.27*s,.87,.46]],.12),'#42713b',0,0,0);
    for(let j=0;j<5;j++)k.shape(new T.ConeGeometry(.13,.45,6),gold,s*(1+j*.38),-.9+j*j*.068,-.3+j*.15,1,1,1,.6,0,-s*1.45);
    k.shape(blade(1.48,.38,.4,.3*s),'#73ba44',s*.2,-.6,-.54,1,1,1,.3,0,-s*2.05);
    k.shape(sphere(),ink,s*.41,.25,.79,.225,.27,.15,0,0,s*.4);
    lamp(body,s*.42,.25,.93,'#ffdc53',.108);
  }
  k.shape(sphere(),'#36452f',0,0,.21,.95,.9,.72);
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5;
    k.shape(new T.ConeGeometry(.105,.38,6),ivory,.46*Math.sin(a),-.18+.46*Math.cos(a),1,1,1,1,.87,0,Math.PI-a);
  }
  k.finish();
  return (t:number,wind:number,open:boolean)=>petals.forEach((p,i)=>{
    p.rotation.x=.12+.11*Math.sin(t*2+i)+wind*.67-(open?.31:0);
  });
}

function manta(body:T.Group){
  const k=new EnvironmentKit(body),fins:T.Group[]=[];
  k.shape(sphere(),'#103058',0,.06,0,1.14,1.44,.61);
  k.shape(sphere(),'#16849a',0,.03,.32,1.02,1.35,.48);
  k.shape(tube([[0,.8,0],[.32,1.55,-.21],[-.32,2.22,-.42],[-1.18,2.63,-.2]],.105),'#59dbe2',0,0,0);
  k.shape(new T.OctahedronGeometry(.26),gold,-1.16,2.61,-.18,.68,1.8,.6,0,0,1.13);
  for(const s of [-1,1]){
    const fin=new EnvironmentKit(body);fin.root.position.set(.68*s,.18,.03);
    // Leading spars meet the swept tips, with a second layer of bright gills.
    for(let j=0;j<8;j++){
      const a=s*(1.02+j*.205),len=2.75-j*.23;
      fin.shape(blade(len,.37,.34,s*.28),j%2?'#11476b':'#166189',0,0,0,1,1,1,0,0,-a);
      fin.shape(blade(len*.94,.042,.36,s*.28),'#63f9df',0,0,.104,1,1,1,0,0,-a);
      const r=len*.72;
      fin.rock(Math.sin(a)*r,Math.cos(a)*r,.36,.083,.085,.068,ivory,j);
    }
    fin.finish();fins.push(fin.root);
    k.shape(tube([[s*.57,-.56,.32],[s*1.09,-1.04,.42],[s*.92,-1.65,.71],[s*.62,-1.61,.88]],.18),'#63e8d8',0,0,0);
    k.shape(sphere(),ink,s*.64,-.47,.65,.24,.23,.18);
    lamp(body,s*.67,-.52,.82,'#8cffff',.115);
    for(let j=0;j<3;j++)k.box(.32,.05,.1,gold,s*.56,.12+j*.2,.72,0,0,-s*.27);
  }
  k.finish();
  return (t:number,wind:number,open:boolean)=>fins.forEach((p,i)=>{
    p.rotation.y=(i?1:-1)*(.39*Math.sin(t*3)-wind*.53+(open?.22:0));
  });
}

function falcon(body:T.Group){
  const k=new EnvironmentKit(body),wings:T.Group[]=[],fans:T.Group[]=[];
  k.shape(new T.DodecahedronGeometry(1),'#37465c',0,-.08,0,1.05,1.24,.81);
  k.shape(new T.DodecahedronGeometry(.83),ivory,0,.85,.41,1.08,.78,.84);
  k.box(1.38,.38,.39,ink,0,.83,.95);
  k.shape(new T.ConeGeometry(.36,.81,5),gold,0,.56,1.22,1,1,1,2.08);
  for(const s of [-1,1]){
    k.box(.66,.14,.26,'#d67830',s*.48,1.05,1.08,0,0,s*.31);
    lamp(body,s*.41,.85,1.19,'#ff634b',.109);
    for(let i=0;i<3;i++){
      k.shape(blade(.91,.14,-.25,.09*s),i===1?gold:ivory,s*(.41+i*.13),1,.33,1,1,1,0,0,-s*(.5+i*.18));
      k.shape(new T.ConeGeometry(.115,.42,6),gold,s*(.44+.21*i),-1.28,.27,1,1,1,2.6);
    }
    const w=new EnvironmentKit(body);w.root.position.set(s*.71,.35,0);
    for(let j=0;j<6;j++){
      const a=s*(.95+j*.26);
      w.shape(blade(2.88-.15*j,.32,-.43,s*.13),j%2?ivory:'#6e8797',0,0,-j*.043,1,1,1,0,0,-a);
      w.shape(blade(2.74-.15*j,.079,-.43,s*.13),gold,0,0,.095-j*.043,1,1,1,0,0,-a);
    }
    w.shape(sphere(),ink,s*.78,.13,0,.84,.77,.39);
    w.shape(ring(.59,.095),gold,s*.78,.13,.35);
    const fan=new EnvironmentKit(w.root);fan.root.position.set(s*.78,.13,.39);
    for(let j=0;j<8;j++)fan.shape(blade(.52,.11,.04,.1),'#83b6ce',0,0,0,1,1,1,0,0,j*Math.PI/4);
    lamp(fan.root,0,0,.06,'#bafcff',.16);
    fan.finish();w.finish();wings.push(w.root);fans.push(fan.root);
  }
  k.finish();
  return (t:number,wind:number,open:boolean)=>wings.forEach((w,i)=>{
    w.rotation.z=(i?1:-1)*(.12*Math.sin(t*3)+.46*wind-(open?.27:0));fans[i].rotation.z=(i?1:-1)*t*4;
  });
}

export function createBoss(id:BossId){
  const body=new T.Group();body.name='guardian-'+id;
  const move=({orchid,manta,falcon})[id](body);
  const core=lamp(body,0,-.26,1.13,'#ff7648',.29);
  const rim=new EnvironmentKit(body);rim.shape(ring(.34,.062),gold,0,-.26,1.1);rim.finish();
  const iris=buildIris(body,core);
  return {body,draw(t:number,wind:number,open:boolean){
    move(t,wind,open);iris(wind>0,open,wind,t===0);
    core.material.color.set(open?'#6dffbf':'#ff7648');
  }};
}
