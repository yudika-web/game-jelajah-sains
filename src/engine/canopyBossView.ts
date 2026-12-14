import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {buildCompanion} from './patrolView';
import {buildSlipstream} from './combatEffects';
import {EnvironmentKit} from './environmentKit';
import {disposeRegion} from './disposeRegion';
import {ease,kick,type CombatPose} from './combatMotion';
import {court,guardian,pad,padRadius,podRadius,type CanopyBoss} from '../game/canopyBoss';
import type {Point} from './navigation';

const ink='#112c38',pine='#12625d',jade='#25b48f',leaf='#77cb55',gold='#ffb739',bone='#ffe5a5';
const red='#ff482d',safe='#41ffd2',ice='#65efff';
const ring=(r:number,t:number)=>new T.TorusGeometry(r,t,8,32);
function effect(parent:T.Object3D,geometry:T.BufferGeometry,color:string,opacity=1){
  const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({color,transparent:opacity<1,opacity,depthWrite:opacity===1,side:T.DoubleSide}));
  parent.add(mesh);return mesh;
}
function ground(parent:T.Object3D,geometry:T.BufferGeometry,color:string,opacity=1){
  const m=effect(parent,geometry,color,opacity);m.rotation.x=-Math.PI/2;m.position.y=.12;
  // All floor markers face the overhead camera. Avoid the second
  // transparent pass for coplanar back faces.
  m.material.side=T.FrontSide;return m;
}
function oval(k:EnvironmentKit,c:string,x:number,y:number,z:number,w:number,h:number,d:number,tilt=0){
  k.shape(new T.SphereGeometry(1,16,10),c,x,y,z,w,h,d,0,0,tilt);
}
function makeGuardian(root:T.Group){
  const body=new EnvironmentKit(root);
  body.root.name='penjaga-kanopi';
  body.root.position.set(guardian.x,0,guardian.z);
  oval(body,ink,0,2.35,0,2.06,1.92,1.46);
  oval(body,pine,0,3.15,.06,2.14,1.27,1.48);
  for(let i=-3;i<=3;i++){
    const a=i*.38;
    oval(body,i%2?jade:leaf,2.06*Math.sin(a),3.13+1.52*Math.cos(a),-.47,.48,1.29,.28,-a);
    oval(body,gold,2.06*Math.sin(a),3.13+1.52*Math.cos(a),-.19,.041,.93,.025,-a);
  }
  for(const s of [-1,1]){
    for(let j=0;j<3;j++){
      oval(body,j===1?jade:pine,s*(1.52-.17*j),2.29-.54*j,.81,.51,.91,.56,s*.48);
      body.box(.29,.12,.23,gold,s*(1.69-.14*j),2.22-.48*j,1.23,0,0,s*.38);
    }
    oval(body,ink,s*.78,3.41,1.34,.78,.54,.32,s*.17);
    oval(body,gold,s*.78,3.45,1.6,.44,.28,.16);
    oval(body,ink,s*.78,3.47,1.74,.13,.21,.05);
    body.box(1.72,.23,.39,bone,s*.91,3.87,1.46,0,0,s*.32);
    body.cylinder(.67,.68,gold,s*2.06,2.85,.12,0,Math.PI/2);
    body.cylinder(.58,.83,ink,s*2.06,2.85,.12,0,Math.PI/2);
  }
  body.shape(new T.OctahedronGeometry(.44),gold,0,3.4,1.68,.73,1.4,1);
  body.cylinder(1.14,.52,ink,0,2.03,1.29,Math.PI/2);
  body.shape(ring(1.05,.12),gold,0,2.03,1.58);
  body.shape(ring(.82,.07),bone,0,2.03,1.64);
  for(let i=0;i<12;i++)body.box(.13,.18,.15,ink,Math.sin(i*Math.PI/6)*1.06,2.03+Math.cos(i*Math.PI/6)*1.06,1.72,0,0,-i*Math.PI/6);
  body.finish();
  const core=effect(body.root,new T.IcosahedronGeometry(.71,1),gold);
  core.position.set(0,2.03,1.65);
  const halo=effect(body.root,ring(.9,.05),safe);halo.position.set(0,2.03,1.86);
  const arms=[-1,1].map(s=>{
    const k=new EnvironmentKit(body.root);
    k.root.position.set(s*2.25,2.85,.11);
    k.cylinder(.36,1.84,ink,s*.55,-.64,.22,0,s*.69);
    for(const j of [-1,1])k.cylinder(.085,1.84,bone,s*.55,-.64,.22+j*.31,0,s*.69);
    oval(k,gold,s*1.08,-1.28,.24,.64,.64,.64);
    k.cylinder(.39,.34,ink,s*1.08,-1.28,.76,Math.PI/2);
    k.cylinder(.25,.19,jade,s*1.08,-1.28,.96,Math.PI/2);
    k.finish();
    const fore=new EnvironmentKit(k.root);
    fore.root.position.set(s*1.08,-1.28,.36);
    fore.cylinder(.48,2.7,pine,0,0,1.48,Math.PI/2);
    for(let j=0;j<4;j++)fore.cylinder(.56,.18,j%2?gold:ink,0,0,.5+j*.68,Math.PI/2);
    for(const j of [-1,0,1]){
      oval(fore,j?jade:leaf,j*.49,.12,2.7,.31,.4,.76,j*.32);
      fore.shape(new T.ConeGeometry(.28,1.05,8),bone,j*.45,-.06,3.41,1,1,1,1.94,0,j*.24);
    }
    fore.finish();
    return {s,shoulder:k.root,fore:fore.root};
  });
  return {body:body.root,core,halo,arms};
}
// Frame the clearing with tree crowns, hanging vines and fern beds outside
// the walkable rectangle. These static parts share a single scenery batch.
function grove(k:EnvironmentKit){
  for(let i=0;i<15;i++){
    const x=guardian.x+(i-7)*2.36,z=-84-(i%3)*1.72;
    const height=3.6+(i*7%5)*.62;
    k.cylinder(.46,height,'#624535',x,height/2,z);
    for(let j=0;j<4;j++){
      k.rock(x+1.32*Math.sin(j*2),height+j*.43,z+1.22*Math.cos(j*2),2.45,1.84,2.27,
        ['#17473c','#235b39','#3a8248','#7fa549'][(i+j)%4],j+i);
    }
    const curve=new T.CatmullRomCurve3([new T.Vector3(x,height,z+1),new T.Vector3(x+1,height-1.84,z+1.6),new T.Vector3(x+2.36,height-.3,z+1)]);
    k.shape(new T.TubeGeometry(curve,9,.067,5,false),pine,0,0,0);
  }
  for(const s of [-1,1]){
    for(let j=0;j<10;j++){
      const x=guardian.x+s*(10.7+j%3*1.44),z=-82+j*2.05;
      k.tree(x,z,j);
      k.rock(x,1,z,2,1.65,1.86,j%2?'#348354':'#34744c',j);
    }
    for(let i=0;i<20;i++){
      const x=guardian.x+s*(i<7?i*1.04:7.52+Math.cos(i)*.55);
      const z=i<7?-81.23:-81+(i-7)*1.14;
      k.rock(x,.42,z,.85,.61,.87,pine,i);
      for(let j=-2;j<=2;j++)
        k.shape(new T.SphereGeometry(1,7,5),[leaf,'#148965','#6aab42'][(j+2+i)%3],x+j*.26,.98+.26*Math.cos(j),z+Math.sin(j)*.38,.2,.77,.14,.38,0,-j*.59);
      if(i%3===1)k.rock(x,1.7,z,.21,.39,.21,'#ff7f39',i);
    }
  }
}
function makeFloor(root:T.Group){
  const k=new EnvironmentKit(root);
  grove(k);
  const x=guardian.x,z=(court.minZ+court.maxZ)/2;
  for(const s of [-1,1]){
    k.box(11,.042,.12,bone,x,.06,z+s*3.77);
    k.box(.12,.042,7.6,bone,x+s*5.48,.06,z);
    for(const r of [-1,1]){
      const px=x+s*5.52,pz=z+r*3.77;
      k.cylinder(.34,.27,ink,px,.18,pz);
      k.cylinder(.21,.53,gold,px,.45,pz);
      k.cylinder(.26,.13,ink,px,.72,pz);
      k.cylinder(.14,.12,safe,px,.83,pz);
    }
    for(let j=0;j<12;j++)k.box(.36,.035,.12,gold,x+s*5.15,.08,z-3.3+j*.6,0,s*.6);
  }
  for(const r of [1.75,1.95])k.shape(ring(r,.035),bone,x,.07,z,1,1,1,Math.PI/2);
  k.finish();
}
function makePad(root:T.Group,s:number){
  const p=pad(s),k=new EnvironmentKit(root);
  k.root.position.set(p.x,.06,p.z);
  k.cylinder(1.45,.09,ink,0,0,0);
  k.shape(ring(1.39,.087),gold,0,.07,0,1,1,1,Math.PI/2);
  k.cylinder(.31,.2,gold,0,.12,0);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    k.box(.085,.05,2.6,bone,0,.19,0,0,a/2);
  }
  k.finish();
  const rotor=new EnvironmentKit(k.root);
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3;
    rotor.shape(new T.SphereGeometry(1,10,6),jade,.79*Math.sin(a),.12,.79*Math.cos(a),.23,.052,.52,0,a+.26);
  }
  rotor.finish();
  const rim=ground(k.root,new T.RingGeometry(padRadius-.24,padRadius,48),safe);rim.position.y=.19;
  return {group:k.root,s,rotor:rotor.root,rim};
}
export function canopyBossView(scene:T.Scene){
  const root=new T.Group();root.name='canopy-court';scene.add(root);
  const {body,arms,core,halo}=makeGuardian(root);
  makeFloor(root);
  const pads=[makePad(root,-1),makePad(root,1)];
  const shadow=ground(root,new T.CircleGeometry(2.4,40),ink,.35);
  shadow.position.set(guardian.x,.08,guardian.z);shadow.scale.y=.68;
  const zone=ground(root,new T.PlaneGeometry(1,7.5),red,.48);
  const lines=Array.from({length:9},(_,i)=>new T.PlaneGeometry(.088/6.8,7.4).translate((i-4)/9,0,0));
  const stripes=ground(root,mergeGeometries(lines),red,.52);
  lines.forEach(g=>g.dispose());
  const edge=ground(root,new T.PlaneGeometry(.14,7.5),bone);
  const safeZone=ground(root,new T.PlaneGeometry(1,7.5),safe,.33);
  const pods=Array.from({length:3},()=>{
    const group=new T.Group();root.add(group);
    const disc=ground(group,new T.CircleGeometry(podRadius,40),red,.52);
    const rim=ground(group,new T.RingGeometry(podRadius-.09,podRadius,40),bone);
    rim.position.y=.16;
    const pod=new EnvironmentKit(group);
    oval(pod,gold,0,0,0,.39,.58,.39);
    for(const j of [-1,1])pod.cylinder(.39,.12,ink,0,j*.19,0);
    pod.finish();
    return {group,rim,disc,pod:pod.root};
  });
  const vines=Array.from({length:10},(_,i)=>{
    const k=new EnvironmentKit(root);
    const a=i*2.4;
    const curve=new T.CatmullRomCurve3(Array.from({length:10},(_,j)=>new T.Vector3(Math.cos(a+j*.7)*.26,j*.24,Math.sin(a+j*.7)*.26)));
    k.shape(new T.TubeGeometry(curve,15,.14,6,false),pine,0,0,0);
    for(const s of [-1,1])oval(k,leaf,s*.26,1.16+s*.36,0,.19,.44,.1,-s*.79);
    oval(k,'#fb5940',.27*Math.cos(a+6.3),2.12,.27*Math.sin(a+6.3),.21,.39,.21);
    k.finish();return k.root;
  });
  const guard=effect(root,new T.IcosahedronGeometry(1.34,1),ice,.32);
  const spark=effect(root,new T.IcosahedronGeometry(.29,1),safe);
  const pulse=effect(root,ring(.45,.087),safe);
  const wave=ground(root,new T.PlaneGeometry(1,.23),gold);
  const trail=buildSlipstream(root);
  const aura=ground(root,new T.RingGeometry(.89,1,48),ice,.82);
  const swirl=[0,1,2].map(i=>{
    const arc=effect(root,new T.TorusGeometry(1,.046,6,32,Math.PI*1.56),i===1?bone:safe,.82);
    arc.rotation.x=Math.PI/2;return arc;
  });
  let companion:ReturnType<typeof buildCompanion>|undefined;
  let clock=0;
  return {
    dispose(){scene.remove(root);disposeRegion(root);},
    draw(b:CanopyBoss,p:Point,dt:number,still:boolean):CombatPose{
      clock+=dt;
      const gear=b.loadout.gear;
      if(companion&&companion.body.name!=='companion-'+gear){
        companion.body.removeFromParent();disposeRegion(companion.body);companion=undefined;
      }
      if(gear&&!companion)companion=buildCompanion(root,gear);
      if(companion){
        companion.body.position.set(p.x+.81,1.97+(still?0:.08*Math.sin(clock*3)),p.z+.18);
        companion.body.rotation.set(-.44,still?0:.29*Math.sin(clock*1.6),0);
        companion.eye.material.opacity=gear==='aurora'&&!b.autoGuard?.32:1;
      }
      trail(b,p,still);
      const restoring=b.phase==='opening'&&b.justHealed&&b.elapsed<1;
      aura.visible=restoring||b.focusLeft>0;
      aura.material.color.set(restoring?leaf:ice);
      aura.position.set(p.x,.26,p.z);
      aura.scale.setScalar(still?1:1+.11*Math.sin(8*clock));
      swirl.forEach((arc,i)=>{
        arc.visible=b.result==='gust'&&b.phase==='opening'&&b.elapsed<.92;
        if(!arc.visible)return;
        const lift=still?.3:b.elapsed;
        arc.position.set(p.x,.45+i*.56+lift,p.z);
        arc.rotation.z=i*2+lift*7;
        arc.scale.setScalar(.88+i*.33+lift*1.36);
        arc.material.opacity=still?.85:1-lift;
      });
      const t=b.progress,attack=b.phase==='warning'||b.phase==='strike',strike=b.phase==='strike';
      const impact=b.phase==='hit',open=b.phase==='opening',dead=b.phase==='won';
      const recoil=impact&&!still?kick(t-.34,.15,.64):0;
      body.position.y=dead?-.55:still?0:.09*Math.sin(2*clock)-recoil*.3;
      body.rotation.x=dead?.32:-recoil*.34;
      core.material.color.set(dead?pine:open||impact?safe:attack?red:gold);
      core.scale.setScalar(open?1.11:attack?.85:1);
      halo.visible=open||impact;halo.scale.setScalar(impact?1+recoil*1.2:1);
      const swing=attack&&b.pattern==='sweep';
      for(const {s,shoulder,fore} of arms){
        const active=swing&&s===-b.side;
        shoulder.rotation.z=s*(dead?-.54:active?.87:open?-.27:.05);
        fore.rotation.x=active?(strike?.47:still?-.31:-.15-.81*t):dead?.28:-.1;
        fore.rotation.y=-s*(active&&strike?1.08*ease(t):.18);
      }
      const mid=(court.minZ+court.maxZ)/2;
      zone.visible=swing||attack&&b.pattern==='roots';
      zone.scale.x=swing?5.5+b.edge:11;
      zone.position.set(guardian.x-(swing?b.side*(5.5-b.edge)/2:0),.105,mid);
      zone.material.opacity=strike?.72:.45+.19*t;
      stripes.visible=swing;
      stripes.scale.x=zone.scale.x;
      stripes.position.set(zone.position.x,.13,mid);
      edge.visible=safeZone.visible=swing;
      edge.position.set(guardian.x+b.side*b.edge,.14,mid);
      safeZone.scale.x=5.5-b.edge;
      safeZone.position.set(guardian.x+b.side*(5.5+b.edge)/2,.11,mid);
      wave.visible=strike&&swing;wave.scale.x=zone.scale.x;
      wave.position.set(zone.position.x,.16,mid-3.75+7.5*t);
      for(const item of pads){
        item.group.visible=b.step==='fans';
        item.rim.visible=item.s===b.side;item.rim.scale.setScalar(b.fanRadius/padRadius);
        if(item.rim.visible&&!still)item.rotor.rotation.y+=dt*(impact?19:3);
      }
      pods.forEach(({group,rim,pod,disc},i)=>{
        const q=b.pods[i];group.visible=!!q&&attack&&b.pattern==='pods';
        if(!group.visible)return;
        group.position.set(q.x,0,q.z);
        disc.scale.setScalar(b.podRadius/podRadius);
        rim.scale.setScalar((strike?1:1-t*.86)*b.podRadius/podRadius);
        pod.visible=strike;pod.position.y=.55+6*(1-t*t);
      });
      vines.forEach((v,i)=>{
        v.visible=b.pattern==='roots'&&attack;
        if(!v.visible)return;
        v.position.set(guardian.x+b.side*(1.24-i%5*1.46),.12,mid+(i<5?-1.9:2.25));
        v.scale.y=strike?.35+.65*ease(t):.13+.12*t;
      });
      guard.visible=b.shield||open&&b.result==='aurora'&&b.elapsed<.75;guard.position.set(p.x,1,p.z);
      spark.visible=pulse.visible=impact&&t<.42;
      if(spark.visible){
        const f=Math.min(1,t/.42);
        spark.position.set(b.shot.x+(guardian.x-b.shot.x)*f,1.26+f,b.shot.z+(guardian.z+1.65-b.shot.z)*f);
        pulse.position.copy(spark.position);pulse.lookAt(guardian.x,2.12,guardian.z);
      }
      if(b.phase==='lost')return {action:'spent',strength:1};
      if(b.phase==='recover'&&b.result==='hurt'&&b.elapsed<.48)return {action:'hit',strength:kick(b.elapsed,.09,.48)};
      if(b.dashAge<.32)return {action:'dash',strength:kick(b.dashAge,.09,.32),dx:b.dashDirection.x,dz:b.dashDirection.z};
      if(impact)return {action:'pulse',strength:kick(t,.12,.72)};
      return {action:b.shield?'guard':'ready',strength:1};
    },
  };
}
