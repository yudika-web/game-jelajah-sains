import * as THREE from 'three';
import {GardenDuel,dock,gardenCourt,screens,wingDelay} from '../game/gardenDuel';
import {buildIris,buildSlipstream,buildSparks,buildTwinPulse} from './combatEffects';
import {ease,kick,playerPose} from './combatMotion';
import {EnvironmentKit} from './environmentKit';
import {disposeRegion} from './disposeRegion';
import {dangerRadius,orbRadius} from '../game/flight';
import {distance,type Patrol} from '../game/patrol';
import type {Point} from './navigation';

const ink='#222c49',gold='#ffb141',ivory='#fff1c4',coral='#f55132',mint='#62ffe0';
const ball=()=>new THREE.SphereGeometry(1,14,10);
function curve(points:number[][],thickness:number){
  const path=new THREE.CatmullRomCurve3(points.map(([x,y,z])=>new THREE.Vector3(x,y,z)));
  return new THREE.TubeGeometry(path,10,thickness,6);
}

// Static parts are packed by the same geometry builder as the surrounding landscape.
function buildOpponent(root:THREE.Group,kind:Patrol['site']['kind'],wing=false){
  const k=new EnvironmentKit(root),spinners:THREE.Group[]=[];
  const body=k.root;
  const joints=[new EnvironmentKit(body),new EnvironmentKit(body)];
  body.name='patrol-'+kind;
  if(kind==='drone'){
    const plating=wing?'#8885ff':gold;
    const trim=wing?'#75f8ff':ivory;
    k.shape(ball(),ink,0,0,0,.73,.52,.59);
    k.shape(ball(),plating,0,.16,-.06,.74,.46,.56);
    k.shape(ball(),ink,0,.02,.33,.68,.39,.37);
    k.shape(new THREE.TorusGeometry(.238,.049,7,20),ivory,0,.04,.666);
    for(const s of [-1,1]){
      if(wing){
        // Swept fins and running lights distinguish the flanker by silhouette too.
        k.shape(ball(),plating,s*.43,.49,-.36,.14,.52,.27,-.6,0,-s*.52);
        k.shape(ball(),trim,s*.60,.82,-.56,.09,.13,.12);
        k.box(.64,.065,.11,trim,s*1.18,.32,.43);
      }
      k.box(.62,.17,.23,ink,s*.77,.07,0,0,0,s*.23);
      k.cylinder(.21,.64,coral,s*.69,.18,0);
      const pod=joints[s<0?0:1];
      pod.root.position.set(s*1.19,.28,0);
      pod.shape(new THREE.TorusGeometry(.47,.102,8,24),plating,0,0,0,1,1,1,Math.PI/2);
      pod.shape(new THREE.TorusGeometry(.47,.037,6,24),trim,0,.09,0,1,1,1,Math.PI/2);
      pod.shape(new THREE.TorusGeometry(.46,.05,6,24),ink,0,-.07,0,1,1,1,Math.PI/2);
      for(let i=0;i<6;i++){
        const a=i*Math.PI/3;
        pod.box(.1,.045,.11,ink,.47*Math.sin(a),.116,.47*Math.cos(a),0,a);
      }
      pod.cylinder(.115,.2,ink,0,.01,0);
      pod.cylinder(.075,.05,trim,0,.13,0);
      const rotor=new EnvironmentKit(pod.root);
      for(let j=0;j<3;j++){
        const a=2*Math.PI*j/3;
        rotor.shape(ball(),ink,Math.sin(a)*.22,.025,Math.cos(a)*.22,.064,.032,.19,0,a);
      }
      rotor.finish();spinners.push(rotor.root);
      k.shape(curve([[s*.09,.57,.15],[s*.26,.51,.22],[s*.49,.38,.29]],.032),trim,0,0,0);
      for(let j=0;j<3;j++)k.box(.05,.035,.16,ink,s*(.17+.08*j),.603-.029*j,-.07,0,0,-s*.36);
      k.shape(curve([[s*.37,-.28,0],[s*.56,-.58,0],[s*.61,-.64,.28]],.054),ink,0,0,0);
      for(let j=0;j<3;j++)k.box(.054,.14,.038,ivory,s*(.36+j*.075),-.03,.64-j*.035,0,s*.45,-s*.26);
    }
    k.cylinder(.036,.38,ink,0,.72,-.06);k.shape(ball(),coral,0,.94,-.06,.106,.106,.106);
  }else if(kind==='vine'){
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4,x=Math.sin(a),z=Math.cos(a);
      k.shape(ball(),i%2?'#368873':'#6cbd50',x*.58,.28,z*.58,.31,.16,.74,-.25,a);
      k.shape(curve([[0,.25,0],[.1,.42,.7],[0,.46,1.18]],.024),'#bde472',0,0,0,1,1,1,0,a);
    }
    for(const s of [-1,1]){
      k.shape(curve([[0,.22,0],[s*.82,.61,.07],[s*1.24,1.08,-.08],[s*1.04,1.44,0]],.084),'#257761',0,0,0);
      k.shape(ball(),gold,s*1.04,1.44,0,.14,.2,.16);
    }
    k.shape(curve([[0,.17,0],[-.24,.74,0],[.13,1.14,-.09],[0,1.66,.1]],.22),'#377d4c',0,0,0);
    k.shape(ball(),'#702c5f',0,1.67,0,.58,.53,.62);
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5,x=Math.sin(a),y=Math.cos(a);
      const petals=joints[Number(x>0)];
      petals.root.position.y=1.67;
      petals.shape(ball(),i%2?'#ed495d':'#ff9353',x*.61,y*.61,.18,.26,.51,.19,.22,0,-a);
      petals.shape(ball(),gold,x*.84,y*.84,.41,.059,.088,.046,0,0,-a);
      k.shape(new THREE.ConeGeometry(.074,.22,6),ivory,x*.32,1.67+y*.32,.56,1,1,1,0,0,Math.PI-a);
    }
  }else{
    k.shape(ball(),ink,0,.71,0,.84,.6,1.03);
    k.shape(ball(),'#334165',0,.65,.71,.68,.52,.52);
    for(const s of [-1,1]){
      k.shape(ball(),'#5e57bd',s*.4,.92,-.17,.5,.57,.96,.15,0,s*.16);
      for(let j=0;j<3;j++){
        const z=.63-j*.61;
        const leg=joints[(j+Number(s>0))%2];
        leg.shape(curve([[s*.47,.55,z],[s*1.02,.79,z],[s*1.29,.13,z+.14]],.084),ink,0,0,0);
        leg.shape(ball(),gold,s*1.02,.79,z,.125,.125,.125);
        k.shape(new THREE.OctahedronGeometry(.34),j%2?'#98f9fc':'#36c8de',s*.63,1.34,z-.29,.66,1.35,.62,.18,0,-s*.48);
      }
      k.shape(curve([[s*.35,.53,1],[s*.61,.58,1.32],[s*.36,.69,1.55]],.091),ivory,0,0,0);
      k.shape(ball(),gold,s*.33,.87,1.11,.112,.086,.08);
    }
    k.shape(new THREE.OctahedronGeometry(.42),'#45dde9',0,1.44,-.26,.6,1.5,.66,.3);
  }
  k.finish();
  for(const joint of joints)joint.finish();
  return {body,spinners,joints:joints.map(kit=>kit.root)};
}

function fx<G extends THREE.BufferGeometry>(root:THREE.Object3D,g:G,color:string,opacity=1){
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,side:THREE.DoubleSide}));
  root.add(m);return m;
}
function ring(root:THREE.Object3D,r:number,color:string,width=.075){
  const circle=fx(root,new THREE.RingGeometry(r-width,r,48),color);
  circle.rotation.x=-Math.PI/2;return circle;
}
// A small floating companion identifies the equipped module without adding a HUD card.
export function buildCompanion(root:THREE.Group,gear:NonNullable<Patrol['bonuses']['gear']>){
  const kit=new EnvironmentKit(root),body=kit.root;
  body.name='companion-'+gear;
  const tint={lens:'#60deff',bloom:'#93e980',crystal:'#b898ff',aurora:'#71ffdc'}[gear];
  const shell=gear==='crystal'?'#514178':'#204558';
  kit.shape(ball(),shell,0,0,0,.29,.27,.26);
  kit.shape(new THREE.TorusGeometry(.229,.043,7,20),gold,0,0,.133);
  kit.shape(new THREE.TorusGeometry(.18,.029,6,20),ivory,0,0,.169);
  if(gear==='bloom'){
    for(let i=0;i<7;i++){
      const angle=i*2*Math.PI/7;
      kit.shape(ball(),i%2?'#6ec973':'#cbdf77',Math.sin(angle)*.32,Math.cos(angle)*.32,0,.104,.19,.084,0,0,-angle);
    }
  }else if(gear==='lens'){
    kit.shape(new THREE.TorusGeometry(.364,.031,6,24),tint,0,0,0,1,1,1,.44);
    for(const s of [-1,1])kit.cylinder(.065,.16,gold,0,s*.34,0);
  }else if(gear==='crystal'){
    for(let j=-1;j<=1;j++)kit.shape(new THREE.OctahedronGeometry(.15),tint,j*.16,.3-Math.abs(j)*.06,0,.72,1.54,.76,0,0,-j*.42);
  }else{
    for(const s of [-1,1])for(let i=0;i<3;i++){
      kit.shape(ball(),i===0?gold:tint,s*(.39-.034*i),.16-i*.123,0,.22-i*.03,.059,.08,0,0,s*(.5-.22*i));
    }
  }
  kit.cylinder(.084,.14,gold,0,-.29,0);
  kit.finish();
  const eye=fx(body,new THREE.IcosahedronGeometry(.143,1),tint);
  eye.position.z=.215;
  return {body,eye};
}

// Retractable greenhouse shields. The illuminated surface is also the solid
// rectangle used by the flight simulation. Inactive emitters fold into the base.
function buildScreens(root:THREE.Group){
  const frames=screens.map(({x,z,width,depth})=>{
    const kit=new EnvironmentKit(root);
    kit.root.position.set(x,0,z);
    kit.box(width+.16,.17,.38,ink,0,.18,0);
    kit.box(width,.055,.34,'#70999c',0,.295,0);
    kit.box(width*.7,.052,.03,gold,0,.19,.20);
    for(const s of [-1,1]){
      kit.box(.22,.38,.36,'#375773',s*.58,.31,0);
      kit.box(.24,.065,.38,gold,s*.58,.485,0);
      kit.box(.15,.1,.28,ink,s*.58,.565,0);
      kit.cylinder(.048,.04,ivory,s*.58,.37,.19,Math.PI/2);
    }
    kit.finish();
    const screen=new THREE.Group();
    screen.position.set(x,.3,z);root.add(screen);
    const pane=fx(screen,new THREE.BoxGeometry(width,1.95,depth),'#14cdf5',.35);
    pane.position.y=.975;
    const ribs=new EnvironmentKit(screen);
    for(const s of [-1,1]){
      ribs.box(.045,1.94,.04,'#92ffff',s*(width/2-.025),.97,.095);
      ribs.box(width,.048,.06,ivory,0,s>0?1.94:.02,.095);
      for(let i=0;i<3;i++)ribs.box(.18,.05,.025,ivory,s*.49,1.43+i*.16,.11);
    }
    ribs.finish();
    const badge=fx(screen,new THREE.CircleGeometry(.37,6),ink,.89);
    badge.position.set(0,.91,.105);badge.rotation.z=Math.PI/6;
    const emblem=fx(screen,curve([[-.205,.14,0],[0,.23,0],[.205,.14,0],[.16,-.09,0],[0,-.24,0],[-.16,-.09,0],[-.205,.14,0]],.033),mint);
    emblem.position.set(0,.9,.13);
    const light=fx(root,new THREE.BoxGeometry(.62,.07,.055),mint);
    light.position.set(x,.36,z+.18);
    return {screen,pane,light};
  });
  return (b:GardenDuel,reduced:boolean)=>{
    frames.forEach(({screen,pane,light},i)=>{
      const active=b.screenActive(i);
      const targeted=b.attacking&&(b.aimedScreen===i||b.paired&&b.wingScreen===i);
      screen.visible=active;
      light.material.color.set(active?mint:b.phase==='exposed'?ivory:gold);
      pane.material.opacity=targeted ? .52 : reduced ? .31 : .32+.04*Math.sin(b.time*3);
    });
  };
}

function buildDock(root:THREE.Group){
  const drawScreens=buildScreens(root);
  const kit=new EnvironmentKit(root);
  kit.shape(new THREE.CylinderGeometry(.86,1,.10,12),ink,0,.135,0);
  kit.shape(new THREE.CylinderGeometry(.76,.81,.045,12),'#4c7d7b',0,.20,0);
  for(let j=0;j<12;j++){
    const a=j*Math.PI/6,x=Math.sin(a),z=Math.cos(a);
    kit.box(.21,.04,.10,j%3===0?mint:gold,x*.81,.209,z*.81,0,a);
    kit.box(.045,.04,.21,ivory,x*.43,.221,z*.43,0,a);
  }
  kit.cylinder(.24,.05,ink,0,.235,0);
  kit.cylinder(.15,.06,mint,0,.24,0);
  // Low flower boxes mark the sides of the court without covering the experimental plots.
  for(const side of [-1,1]){
    const x=side*4.18;
    kit.box(.71,.38,3.9,'#985b42',x,.28,1.08);
    kit.box(.82,.11,4.02,'#d68955',x,.49,1.08);
    kit.box(.7,.035,3.86,'#573e38',x,.56,1.08);
    for(let i=0;i<11;i++){
      const z=i*.35-.66,y=.81+.1*Math.sin(i*4);
      kit.rock(x,y-.15,z,.33,.29,.27,i%2?'#427448':'#689443',i);
      kit.rock(x-side*.23,y-.01,z+.09,.13,.14,.18,'#8eb142',i);
      const tint=['#ff7a5b','#ffb32a','#f78b9b'][i%3];
      for(let j=0;j<5;j++){
        const a=j*Math.PI*.4;
        kit.rock(x+.103*Math.sin(a),y+.11,z+.103*Math.cos(a),.093,.08,.095,tint,i+j);
      }
      kit.rock(x,y+.17,z,.086,.075,.086,ivory,i);
    }
  }
  kit.finish();
  const beacon=ring(root,1.1,mint,.085);
  beacon.position.y=.25;
  // Ground chevrons lead to the dock without hiding the explorer.
  const arrows=new EnvironmentKit(root);
  for(const z of [1.34,1.75])for(const side of [-1,1])
    arrows.box(.42,.025,.11,ivory,side*.16,.16,z,0,-side*.58);
  arrows.finish();
  const border=new EnvironmentKit(root);
  const {minX,maxX,minZ,maxZ}=gardenCourt;
  for(const x of [minX,maxX])for(let z=minZ;z<=maxZ;z+=.51)
    border.box(.055,.03,.3,ivory,x,.125,z);
  for(const z of [minZ,maxZ])for(let x=minX;x<=maxX;x+=.51)
    border.box(.3,.03,.055,ivory,x,.125,z);
  border.finish();
  const drawTrail=buildSlipstream(root);
  const streak=ring(root,.78,mint,.12);
  return (b:GardenDuel,player:Point,reduced:boolean)=>{
    drawScreens(b,reduced);
    beacon.visible=b.atDock;
    beacon.scale.setScalar(reduced?1:1+.08*Math.sin(b.time*4));
    arrows.root.visible=b.atDock&&distance(player,dock)>1.55;
    drawTrail(b,player,reduced);
    streak.visible=!reduced&&b.dashTime>0;
    streak.position.set(player.x,.26,player.z);
    streak.scale.setScalar(1.3-b.dashTime*3);
  };
}

function buildAttacker(parent:THREE.Group,b:Patrol|GardenDuel,id:'A'|'B',queen=false){
  const duel=b instanceof GardenDuel?b:null;
  const root=new THREE.Group(),actor=new THREE.Group();
  parent.add(root);root.add(actor);
  const kind=b.site.kind;
  const {body,spinners,joints}=buildOpponent(actor,kind,id==='B');
  if(queen){
    const crown=new EnvironmentKit(body);
    crown.root.name='geode-crown';
    for(const s of [-1,1]){
      for(let j=0;j<4;j++){
        const x=s*(.62+j*.24),z=.4-j*.32;
        crown.shape(new THREE.OctahedronGeometry(1),j%2?'#f489ef':'#aa72ff',x,1.5+j*.1,z,.29,.92,.26,-.34,0,-s*(.15+j*.19));
        crown.shape(new THREE.TorusGeometry(.28,.046,5,12),gold,x,1.5+j*.1,z,1,1,1,1.25,0,-s*.2);
      }
      crown.shape(curve([[s*.46,.62,1],[s*.88,.87,1.38],[s*1.01,1.4,1.44],[s*.73,1.72,1.39]],.106),gold,0,0,0);
    }
    crown.shape(new THREE.OctahedronGeometry(.62),'#ffd381',0,1.9,.03,.65,1.6,.65,-.18);
    crown.finish();
  }
  const core=fx(body,new THREE.IcosahedronGeometry(.19,1),gold);
  if(kind==='drone')core.position.set(0,.04,.69);
  else if(kind==='vine')core.position.set(0,1.67,.59);
  else core.position.set(0,.67,1.22);
  const drawIris=buildIris(body,core);
  const drawSparks=buildSparks(root);
  const coreHeight=kind==='drone'?1.97:core.position.y;
  root.name='opponent-'+id;
  const radius=b.site.radius;
  const base=ring(actor,1.04,gold);
  const shadow=fx(actor,new THREE.CircleGeometry(.92,24),ink,.23);
  shadow.rotation.x=-Math.PI/2;shadow.position.y=.135;base.position.y=.15;
  const lane=fx(root,new THREE.PlaneGeometry(1,1),coral,.38);
  lane.rotation.order='YXZ';lane.rotation.x=-Math.PI/2;
  const corridor=fx(root,new THREE.PlaneGeometry(1,1),coral,.16);
  corridor.rotation.order='YXZ';corridor.rotation.x=-Math.PI/2;
  const orb=fx(root,new THREE.IcosahedronGeometry(orbRadius,1),kind==='vine'?'#f593ff':id==='B'?'#ff4279':'#ff581c');
  fx(orb,new THREE.TorusGeometry(.34,.045,6,18),ivory);
  if(kind==='vine'){
    const pollen=new EnvironmentKit(orb);
    for(let j=0;j<7;j++){
      const a=j*Math.PI*2/7;
      pollen.shape(ball(),j%2?gold:'#ee92f3',.44*Math.cos(a),.44*Math.sin(a),.12*Math.cos(a*2),.075,.075,.075);
    }
    pollen.finish();
  }
  const flash=ring(root,1,mint,.15);
  const burst=fx(root,new THREE.TorusGeometry(.44,.064,6,24),mint);
  const tail=fx(root,new THREE.IcosahedronGeometry(.17,1),ivory,.8);
  const trail=fx(root,new THREE.IcosahedronGeometry(.12,1),gold,.65);
  return (player:Point,reduced:boolean,outro:number)=>{
    const secondary=duel?.paired&&id==='B';
    const impact=duel?.lastImpact;
    const last=impact?.id===id?impact:null;
    // A patrol can also return because the player simply stepped away.
    const arrival='lastPulseAt' in b&&b.lastPulseAt!==null?b.lastPulseAt+.46:Infinity;
    const age=last?b.time-last.time:b.phase==='won'&&b.pulse===0?outro:b.time-arrival;
    const retired=last?.retired&&age<.8&&!reduced;
    root.visible=!duel||id===duel.lead||!!secondary||!!retired;
    if(!root.visible)return;
    const p=retired?last:secondary?duel.wing:b.enemy,o=secondary?duel.wingOrigin:b.origin;
    const projectile=secondary?duel.wingOrb:b.orb;
    const a=b.aim,t=b.time,phase=b.phase,f=b.fraction;
    const attacking=phase==='warn'||phase==='strike';
    const open=phase==='exposed'||phase==='repair';
    const down=retired||phase==='won'&&b.pulse===0;
    const fall=down?ease(age/.62):0;
    const launch=phase==='strike'?b.elapsed-(secondary?wingDelay:0):Infinity;
    const wind=phase==='warn'?ease(f):1-ease(launch/.13);
    const release=launch<0?0:kick(launch,.09,.45);
    const recoil=age<0?0:kick(age,.09,.41);
    const docking=!!duel&&(phase==='return'||phase==='repair');
    const landing=docking?(phase==='repair'?1:ease(f)):fall;
    actor.position.set(p.x+(retired?Math.sign(p.x)*fall*.82:0),0,p.z);
    actor.rotation.y=attacking?Math.atan2(a.x-o.x,a.z-o.z):Math.atan2(player.x-p.x,player.z-p.z);
    shadow.scale.setScalar(retired?1-fall:1);
    body.position.y=kind==='drone'?1.97-1.05*landing:0;
    body.rotation.set(0,0,0);
    body.scale.setScalar(queen?1.28:retired?1-ease((age-.39)/.4):1);
    // Motor pods bank in opposite directions, petals close around the seed,
    // and the beetle walks in alternating tripods before bracing for a charge.
    if(!reduced){
      if(kind==='drone'){
        const bank=phase==='chase'?(id==='A'?1:-1)*kick(b.elapsed,.27,1.1):0;
        body.position.y+=(1-landing)*(.095*Math.sin(t*3)+.18*wind-.12*release);
        body.rotation.x=.24*wind-.35*release-.38*recoil+.13*landing;
        body.rotation.z=.22*bank+(id==='A'?.31:-.31)*recoil+.24*fall;
      }else if(kind==='vine'){
        body.rotation.x=-.25*wind+.34*release-.23*recoil+.74*fall;
        body.rotation.z=.045*Math.sin(t*3)+.19*recoil;
      }else{
        body.rotation.x=.09*wind-.1*release-.2*recoil;
        body.rotation.z=.17*recoil+.43*fall;
      }
    }
    for(let i=0;i<2;i++){
      const joint=joints[i],sign=i===0?-1:1;
      if(kind==='drone'){
        joint.rotation.z=reduced?0:sign*(.52*wind-.24*release+.46*recoil+.7*fall);
        spinners[i].rotation.y=reduced?0:sign*(t*13+wind*3);
      }else if(kind==='vine'){
        joint.rotation.y=reduced?0:-sign*(.95*wind-.31*release+.54*recoil+1.27*fall);
      }else{
        const step=reduced||phase==='warn'||down?0:Math.sin(t*12)*sign;
        joint.rotation.y=.14*step;
        joint.position.y=Math.max(0,step)*.14;
      }
    }
    drawIris(phase==='warn'||launch<0,phase==='exposed',launch<0?1:f,reduced);
    const color=down?ink:open||docking?mint:attacking?'#ff4124':gold;
    base.visible=!down&&phase!=='repair';
    base.material.color.set(duel&&!open?(duel.selected===id?ivory:'#a39bff'):color);
    base.material.opacity=duel?(duel.selected===id?.9:.42):1;
    core.material.color.set(recoil>.2?ivory:color);
    core.scale.setScalar(down?.48:open?1.53:1+.42*wind);
    drawSparks(last??p,coreHeight,age,reduced);
    const covered=duel&&(secondary?duel.wingScreen:duel.aimedScreen)>=0;
    lane.visible=attacking&&(!duel||!projectile.result)&&kind!=='vine';
    corridor.visible=lane.visible&&!covered&&kind==='drone';
    if(lane.visible){
      const reach=covered?projectile.barrier.fraction:1;
      lane.material.color.set(covered?mint:coral);
      lane.scale.set(kind==='beetle'?radius*2:.22,distance(o,a)*reach,1);
      lane.position.set(o.x+(a.x-o.x)*reach*.5,duel ? .31 : .157,o.z+(a.z-o.z)*reach*.5);
      lane.rotation.y=Math.atan2(a.x-o.x,a.z-o.z);
      if(corridor.visible){
        corridor.rotation.y=lane.rotation.y;
        corridor.position.copy(lane.position);corridor.position.y-=.006;
        corridor.scale.set(2*dangerRadius,distance(o,a),1);
      }
    }
    orb.visible=phase==='strike'&&(!duel||!projectile.result)&&(!secondary||b.elapsed>wingDelay)&&kind!=='beetle';
    tail.visible=trail.visible=orb.visible&&!reduced;
    if(orb.visible){
      const {position,height}=projectile;
      orb.position.set(position.x,height,position.z);
      tail.position.set(o.x,1.85,o.z).lerp(orb.position,.88);
      trail.position.set(o.x,1.85,o.z).lerp(orb.position,.76);
      orb.rotation.y=reduced?0:t*6;
    }
    const landed=phase==='exposed'||(!!duel&&phase==='chase'&&!!b.defence&&b.defence!=='dodge');
    flash.visible=landed&&!retired&&!!(projectile.result||!duel)&&b.elapsed<.52;
    burst.visible=flash.visible&&kind!=='beetle';
    if(flash.visible){
      const point=kind==='beetle'?a:projectile.position;
      const color=b.defence==='hit'&&(!duel||projectile.result==='hit')?coral:projectile.result==='cover'?'#58eeff':mint;
      flash.material.color.set(color);
      flash.position.set(point.x,duel ? .31 : .2,point.z);
      flash.scale.setScalar(radius*(reduced?1:.5+b.elapsed*2));
      flash.material.opacity=1-b.elapsed/.52;
      burst.material.color.set(color);
      burst.position.set(point.x,projectile.height,point.z);
      burst.scale.setScalar(reduced?1:.45+b.elapsed*2);
      burst.material.opacity=flash.material.opacity;
    }
  };
}

export function patrolView(scene:THREE.Scene,b:Patrol|GardenDuel,queen=false){
  const root=new THREE.Group(),target=new THREE.Group();
  root.name='field-patrol';root.add(target);scene.add(root);
  const duel=b instanceof GardenDuel?b:null;
  const drawDock=duel?buildDock(root):null;
  const companion=b.bonuses.gear?buildCompanion(root,b.bonuses.gear):null;
  const drawLead=buildAttacker(root,b,'A',queen);
  const drawWing=duel?buildAttacker(root,duel,'B'):null;
  const radius=b.site.radius;
  const edge=ring(target,radius,coral,.099);
  const area=fx(target,new THREE.CircleGeometry(radius,48),coral,.24);
  area.rotation.x=-Math.PI/2;
  const countdown=ring(target,radius,ivory,.05);
  const guard=fx(root,new THREE.IcosahedronGeometry(1.15,1),'#32eeff',.22);
  const guardRing=ring(guard,1.12,mint);
  const lattice=fx(guard,new THREE.IcosahedronGeometry(1.16,1),'#aeffff',.42);
  lattice.material.wireframe=true;
  const reaction=buildSparks(root);
  const wave=fx(root,new THREE.TorusGeometry(.55,.09,8,32),mint);
  const waveCore=fx(wave,new THREE.IcosahedronGeometry(.22,1),'#e6ffed');
  const echo=fx(wave,new THREE.TorusGeometry(.39,.035,6,24),'#c6fff9',.75);
  echo.position.z=-.38;
  const twin=b.bonuses.tree?.pulse===3?buildTwinPulse(root,wave):null;
  const spark=fx(root,new THREE.TorusGeometry(.38,.064,6,24),gold);
  root.traverse(n=>n.raycast=()=>{});
  return {
    setNearby(visible:boolean,active:boolean){
      root.visible=visible;
      if(companion)companion.body.visible=active;
    },
    dispose(){scene.remove(root);disposeRegion(root);},
    draw(player:Point,reduced:boolean,outro=0){
      const p=b.enemy,a=b.aim,t=b.time,phase=b.phase,f=b.fraction;
      if(duel&&drawDock)drawDock(duel,player,reduced);
      if(companion){
        companion.body.position.set(player.x+.85,1.98+(reduced?0:Math.sin(t*3)*.075),player.z+.25);
        companion.body.rotation.set(-.24,reduced?0:Math.sin(t*1.5)*.34,0);
        companion.eye.material.opacity=b.bonuses.gear==='aurora'&&!b.autoGuard ? .35 : 1;
      }
      drawLead(player,reduced,outro);
      drawWing?.(player,reduced,outro);
      const attacking=phase==='warn'||phase==='strike';
      const covered=duel?.protectedAim;
      target.visible=attacking&&!covered;target.position.set(a.x,.175,a.z);
      if(duel){
        area.position.y=.13;edge.position.y=.135;countdown.position.y=.14;
      }
      edge.material.color.set(b.shield?mint:coral);
      countdown.visible=phase==='warn';countdown.scale.setScalar(1-f*.94);
      const blocked=b.defence==='shield'||b.defence==='aurora';
      const recent=(duel?phase==='chase':phase==='exposed')&&!!b.defence&&b.elapsed<.4;
      const absorb=blocked&&recent;
      guard.visible=b.shield||absorb;guard.position.set(player.x,1.06,player.z);
      guard.scale.setScalar(absorb&&!reduced?1+.22*kick(b.elapsed,.1,.4):1);
      lattice.rotation.y=reduced?0:t;
      guard.material.opacity=absorb?.4:.19;
      const hurt=b.defence==='hit'&&recent;
      reaction(player,1.05,absorb||hurt?b.elapsed:Infinity,reduced,hurt);
      guardRing.position.y=reduced?0:.38*Math.sin(t*4);
      wave.visible=b.pulse>0;
      if(wave.visible){
        const progress=1-b.pulse/.46;
        waveCore.rotation.y=reduced?0:progress*8;
        echo.visible=!reduced;
        const pos=duel?.wave;
        wave.position.set(pos?.x??b.shot.x+(p.x-b.shot.x)*progress,1+progress*(duel ? .98 : .45),pos?.z??b.shot.z+(p.z-b.shot.z)*progress);
        wave.lookAt(duel?.pulseTarget.x??p.x,duel?1.98:1.45,duel?.pulseTarget.z??p.z);
        wave.scale.setScalar(.56+progress*.46);
      }
      twin?.('twinPulse' in b&&b.twinPulse,1-b.pulse/.46,reduced);
      spark.visible=!!duel&&duel.pulseFlash>0&&duel.pulseResult!=='miss';
      if(spark.visible&&duel){
        spark.position.set(duel.wave.x,duel.pulseResult==='blocked'?1.35:1.8,duel.wave.z);
        spark.scale.setScalar(reduced?1:1.6-duel.pulseFlash*4);
        spark.material.opacity=duel.pulseFlash/.24;
        spark.material.color.set(duel.pulseResult==='blocked'?gold:mint);
      }
      return playerPose(b,outro);
    }
  };
}
