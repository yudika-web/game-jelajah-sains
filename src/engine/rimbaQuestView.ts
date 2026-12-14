import * as THREE from 'three';
import {EnvironmentKit} from './environmentKit';
import {disposeRegion} from './disposeRegion';
import {createCharacter} from './character';
import {CharacterAnimator} from './characterAnimator';
import type {Site} from '../game/rimbaQuest';
import type {Direction} from '../game/canopyMission';
import {ease} from './combatMotion';

const dark='#163949',steel='#56808a',cream='#f5ebcb',brass='#ffaf36',teal='#2ba99b',light='#69ffe0';
const torus=(r:number,t:number)=>new THREE.TorusGeometry(r,t,7,32);
function rod(k:EnvironmentKit,c:string,r:number,a:number[],b:number[]){
  const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),delta=end.clone().sub(start);
  const mid=start.lerp(end,.5);
  const g=new THREE.CylinderGeometry(r,r,delta.length(),8);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize()));
  k.shape(g,c,mid.x,mid.y,mid.z);
}
function glow(root:THREE.Group,geometry:THREE.BufferGeometry,color:string,x:number,y:number,z:number){
  const m=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide}));
  m.position.set(x,y,z);root.add(m);return m;
}

function cabinet(k:EnvironmentKit){
  k.box(1.48,.13,1.02,dark,0,.12,0);
  k.box(1.28,.98,.8,teal,0,.68,0);
  k.box(1.42,.11,.94,brass,0,1.19,0);
  k.box(1.11,.76,.08,dark,0,.71,.43);
  k.box(.68,.41,.035,steel,-.14,.84,.48);
  for(let i=0;i<5;i++)k.box(.064,.07+i*.049,.04,light,-.38+i*.12,.72+i*.025,.51);
  for(const s of [-1,1]){
    k.box(.09,1.12,.9,cream,s*.63,.71,0);
    for(let j=0;j<4;j++)k.box(.05,.06,.4,dark,s*.67,.43+.13*j,0);
    k.cylinder(.092,.09,cream,.37,.82+s*.14,.5,Math.PI/2);
    k.cylinder(.055,.05,brass,.37,.82+s*.14,.56,Math.PI/2);
  }
  for(let j=0;j<7;j++)k.box(.08,.075,.07,j%3?steel:brass,-.41+j*.14,.48,.5);
}

function relay(k:EnvironmentKit){
  cabinet(k);
  k.cylinder(.21,.24,dark,0,1.35,0);
  k.cylinder(.093,.97,steel,0,1.78,0);
  for(const s of [-1,1])rod(k,cream,.041,[s*.52,1.23,0],[0,1.95,0]);
  const head=new EnvironmentKit(k.root);
  head.root.position.y=2.15;
  // Two nested parabolic surfaces form the reflector and the metal back.
  for(const offset of [-.035,0]){
    const profile=Array.from({length:12},(_,i)=>new THREE.Vector2(i*.068,offset+.0025*i*i));
    const g=new THREE.LatheGeometry(offset?profile:profile.reverse(),36);
    head.shape(g,offset?steel:cream,0,0,0,1,1,1,Math.PI/2);
  }
  head.shape(torus(.75,.048),dark,0,0,.30);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,x=Math.sin(a),y=Math.cos(a);
    rod(head,steel,.016,[x*.11,y*.11,.06],[x*.74,y*.74,.31]);
    if(i%2===0)rod(head,dark,.023,[x*.7,y*.7,.31],[0,0,.75]);
  }
  head.cylinder(.13,.26,brass,0,0,.8,Math.PI/2);
  head.cylinder(.075,.09,dark,0,0,.97,Math.PI/2);
  head.finish();
  head.root.rotation.order='YXZ';head.root.rotation.x=-.32;
  return head.root;
}

function weatherStation(k:EnvironmentKit){
  cabinet(k);
  const rotor=new EnvironmentKit(k.root);
  rotor.root.position.y=2.12;
  k.cylinder(.09,.92,steel,0,1.61,0);
  k.shape(torus(.85,.079),dark,0,2.12,0);
  k.shape(torus(.81,.028),brass,0,2.12,.16);
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3;
    rotor.shape(new THREE.SphereGeometry(1,12,7),teal,.44*Math.sin(a),.44*Math.cos(a),0,.16,.37,.05,.24,0,-a);
    rod(k,steel,.017,[0,2.12,.19],[.81*Math.sin(a),2.12+.81*Math.cos(a),.17]);
  }
  rotor.cylinder(.17,.31,brass,0,0,.09,Math.PI/2);rotor.finish();
  const ribbons=[];
  for(const s of [-1,1]){
    k.cylinder(.06,2.53,cream,s*1.39,1.27,0);
    k.cylinder(.14,.18,dark,s*1.39,.12,0);
    k.cylinder(.09,.17,brass,s*1.39,2.55,0);
    const flag=new EnvironmentKit(k.root);flag.root.position.set(s*1.39,2.38,0);
    for(let i=0;i<5;i++)flag.box(.17,.15,.04,i%2?cream:'#ff6429',.085+i*.16,-.025*i,0,0,0,-.14);
    flag.finish();ribbons.push(flag.root);
  }
  const capsule=new EnvironmentKit(k.root);
  capsule.shape(new THREE.CapsuleGeometry(.12,.27,6,10),brass,0,0,0,1,1,1,0,0,Math.PI/2);
  for(const s of [-1,1])capsule.cylinder(.128,.067,dark,s*.1,0,0,0,Math.PI/2);
  capsule.finish();
  return {rotor:rotor.root,ribbons,capsule:capsule.root};
}

function buildSite(root:THREE.Group,site:Site){
  const k=new EnvironmentKit(root);
  k.root.position.set(site.x,0,site.z);k.root.name='rimba-'+site.kind;
  const dish=site.kind==='relay'?relay(k):null;
  const fan=site.kind==='wind'?weatherStation(k):null;
  let ranger:CharacterAnimator|undefined;
  if(site.kind==='console'){
    cabinet(k);
    k.box(1.14,.79,.19,dark,0,1.67,0);
    for(let j=-3;j<=3;j++)k.box(.105,.24,.08,brass,j*.134,1.61,.12);
    for(const s of [-1,1])k.box(.08,.5,.13,cream,s*.47,1.71,.1);
    k.box(1,.07,.06,light,0,1.94,.12);
    k.cylinder(.16,.25,brass,0,2.19,0);
  }
  if(site.kind==='tracks'){
    for(let i=0;i<9;i++)for(const s of [-1,1])
      k.box(.22,.03,.1,'#583f2a',s*.44+.11*Math.sin(i*.47),.085,.82-i*.25,0,s*.45);
  }
  if(site.kind==='radio'){
    k.box(1.2,.65,.72,'#99623b',0,.36,0);
    for(const s of [-1,1])k.box(.09,.7,.76,brass,s*.44,.36,0);
    k.box(.82,.51,.4,dark,0,.96,0);
    for(let i=0;i<7;i++)k.box(.024,.27,.04,steel,-.33+i*.054,.96,.21);
    k.cylinder(.12,.13,brass,.22,.94,.22,Math.PI/2);
    rod(k,cream,.025,[.32,1.18,0],[.53,1.92,0]);
  }
  if(site.kind==='ranger'){
    const rig=createCharacter('damar');k.root.add(rig.root);
    ranger=new CharacterAnimator(rig);ranger.greet();
    k.cylinder(.20,.48,brass,.58,.92,.15);
    for(const s of [-1,1])k.cylinder(.24,.09,dark,.58,.92+s*.24,.15);
    k.shape(torus(.18,.022),dark,.58,1.23,.15);
    for(const s of [-1,1])k.box(.03,.46,.03,cream,.58+s*.12,.92,.3);
  }
  k.finish();
  const lamp=glow(k.root,new THREE.SphereGeometry(.095,12,8),brass,0,1.35,.36);
  if(site.kind==='ranger')lamp.position.set(.58,.93,.29);
  if(site.kind==='tracks')lamp.visible=false;
  const marker=glow(k.root,new THREE.RingGeometry(.96,1.03,48),brass,0,.13,0);
  marker.rotation.x=-Math.PI/2;
  const pointer=new EnvironmentKit(k.root);
  for(const s of [-1,1])pointer.box(.48,.12,.13,brass,s*.18,0,0,0,0,s*.63);
  pointer.finish();
  const ping=glow(k.root,torus(.56,.026),light,0,2.16,0);
  return {group:k.root,dish,fan,marker,arrow:pointer.root,site,lamp,ping,ranger};
}

export function rimbaQuestView(scene:THREE.Scene,sites:Site[]){
  const root=new THREE.Group();root.name='rimba-expedition';scene.add(root);
  const models=sites.map(site=>buildSite(root,site));
  let time=0;
  return {
    dispose(){scene.remove(root);disposeRegion(root);},
    draw(dt:number,index:number,reduced:boolean,signal:number,alignment:boolean,wind:Direction,blow?:Direction){
      time+=dt;
      models.forEach(({group,site,arrow,dish,marker,lamp,ping,fan,ranger},i)=>{
        const active=i===index,done=i<index;
        group.visible=site.kind!=='radio'||active;
        marker.visible=arrow.visible=active;
        arrow.position.y=(dish||fan?3.36:site.kind==='tracks'?1:2.65)+(reduced?0:.1*Math.sin(time*4));
        lamp.material.color.set(done?light:active?brass:dark);
        if(dish){
          dish.rotation.y=i===2&&alignment?1.45*ease(signal):-.45;
          ping.visible=active&&signal>0&&!reduced;
          ping.scale.setScalar(.9+1.38*((signal*3)%1));
          ping.position.z=.7+signal*.68;
        }else ping.visible=false;
        if(ranger){
          group.visible=index<3;
          group.position.set(site.x,0,site.z);
          ranger.update(dt,0,reduced);
        }
        if(fan){
          for(const ribbon of fan.ribbons){
            ribbon.rotation.y=wind==='barat'?Math.PI:0;
            ribbon.rotation.z=reduced?0:.1*Math.sin(time*6);
          }
          if(!reduced)fan.rotor.rotation.z+=dt*(blow?13:1.4);
          const f=blow?(reduced?1:ease(signal)):0;
          fan.capsule.position.set((blow==='barat'?-1:1)*f*1.64,1.7+.39*Math.sin(f*Math.PI),.58);
        }
      });
    },
  };
}
