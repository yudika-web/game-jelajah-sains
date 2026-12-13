import * as T from 'three';
import {EnvironmentKit} from './environmentKit';
import {disposeRegion} from './disposeRegion';
import {createCharacter} from './character';
import type {Appearance} from '../game/appearance';
import {cells,col,row,floorAt,startCell,type Beat} from '../game/tideVault';

const brass='#edb762',ink='#112637',jade='#32d8bf',shell='#ef684a',ivory='#ffe4b1';
const ball=()=>new T.SphereGeometry(1,16,10);
const ring=(r:number,t:number)=>new T.TorusGeometry(r,t,7,32);
const flat=Math.PI/2;
// The orthographic floor and its accessible HTML controls share one projection.
export const framing={width:6.45,height:6.9,top:4.38,depth:.84};
const x=(i:number)=>col(i)-2,z=(i:number)=>row(i)-2;

function citadel(parent:T.Group,room:number){
  const k=new EnvironmentKit(parent),stone=room===5?'#716197':room===1?'#3b8490':'#376b79';
  k.box(15,.25,16,'#093a4c',0,-.85,0);
  for(let i=0;i<110;i++){
    const xx=Math.sin(i*37)*4,zz=Math.sin(i*5)*5;
    k.box(.09+.18*(i%3),.012,.021,i%3?'#116076':'#2a91a3',xx,-.71,zz,0,.12*Math.cos(i));
  }
  for(const i of cells)if(floorAt(room,i)){
    const a=x(i),b=z(i);
    k.box(.98,.5,.98,'#173d50',a,-.36,b);
    k.box(.975,.06,.975,'#bd975e',a,-.115,b);
    k.box(.949,.11,.949,stone,a,-.055,b);
    for(const s of [-1,1]){
      k.box(.13,.012,.031,'#90b8aa',a+s*.37,.008,b+s*.41);
      k.box(.031,.012,.13,'#90b8aa',a+s*.41,.008,b+s*.37);
    }
    k.box(.115,.014,.115,'#80b2ab',a,.009,b,0,Math.PI/4);
  }
  for(const s of [-1,1]){
    for(let j=0;j<8;j++){
      const zz=2.75-j;
      k.rock(s*3,-.29,zz,.51,.51,.72,'#1b4556',j);
      for(let i=0;i<4;i++){
        const angle=(i-1.5)*.39;
        k.shape(new T.OctahedronGeometry(.19),[jade,'#8399f6','#ff9978','#81d6d4'][j%4],s*(2.87+.29*Math.sin(angle)),.15,zz,.46,1.4+.9*Math.cos(i*j),.55,.1,j*.21,angle);
      }
    }
    for(const zz of [-4.3,-2.6,1.3]){
      const h=zz<0?1.15:.46;
      k.cylinder(.29,h+1,'#245165',s*2.91,h/2-.5,zz);
      for(const y of [h-.19,h])k.cylinder(.33,.098,brass,s*2.91,y,zz);
      k.shape(new T.OctahedronGeometry(.19),jade,s*2.91,h+.23,zz,1,1.5,1);
    }
  }
  // Broken shell vault, tide dial and fan of inlaid golden ribs.
  for(const [r,t,c] of [[2.3,.26,'#164659'],[2.1,.045,brass],[1.91,.1,'#28858c'],[1.62,.032,brass]] as const)
    k.shape(ring(r,t),c,0,-.32,-4.06,1,1,1,flat);
  for(let i=0;i<28;i++){
    const a=i*Math.PI/14;
    k.box(.075,.12,i%2?.18:.34,brass,Math.sin(a)*1.92,-.11,-4.06+Math.cos(a)*1.92,0,a);
  }
  if(room<2||room===5){
    for(const [r,t,c] of [[.86,.12,ink],[.92,.046,brass],[.74,.048,jade],[.61,.04,brass]] as const)
      k.shape(ring(r,t),c,0,.61,-3.51,1,1,1,1.05);
    for(const s of [-1,1])for(let i=0;i<5;i++){
      k.shape(new T.OctahedronGeometry(.47),i%2?brass:'#4ababa',s*(1.08+i*.17),.5,-3.6+.15*i,.31,.33,1.35,0,s*(.35+i*.25));
    }
    k.shape(new T.OctahedronGeometry(.42),room===5?'#e2a4ff':jade,0,.65,-3.5,.79,1,1.17);
  }
  k.finish();
}
function rajapit(parent:T.Object3D){
  const k=new EnvironmentKit(parent),body=k.root;
  body.name='rajapit';
  k.shape(ball(),ink,0,0,0,1.07,.46,.68);
  k.shape(ball(),shell,0,.19,-.09,1.04,.48,.65);
  for(let j=-3;j<=3;j++){
    k.shape(new T.OctahedronGeometry(.32),j%2?brass:'#f69055',j*.239,.49,-.46+.03*j*j,.57,.8,1.52,0,-j*.14);
  }
  const arms:T.Group[]=[];
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const zz=i*.32-.38;
      k.shape(ball(),i%2?brass:'#ba493a',s*1.22,-.21,zz,.57,.13,.15,0,-s*(i-1)*.45);
      k.shape(new T.ConeGeometry(.17,.79,8),shell,s*1.68,-.39,zz*1.7,1,1,1,0,0,s*2.47);
      k.shape(ball(),brass,s*1.56,-.19,zz*1.57,.16,.16,.16);
    }
    k.shape(ball(),ink,s*.57,.36,.31,.28,.24,.26);
    k.shape(ball(),ivory,s*.57,.455,.406,.2,.19,.19);
    k.shape(ball(),ink,s*.57,.542,.527,.105,.1,.102);
    k.shape(ball(),jade,s*.57,.591,.58,.063,.064,.064);
    k.box(.58,.105,.18,brass,s*.55,.65,.35,0,0,s*.27);
    const arm=new EnvironmentKit(body);
    arms.push(arm.root);arm.root.position.set(s*.85,.1,-.15);
    arm.shape(ball(),ink,s*.35,0,-.09,.58,.15,.17);
    arm.shape(ball(),brass,s*.68,.015,-.09,.23,.23,.23);
    arm.shape(ball(),shell,s*1.1,.06,.08,.54,.38,.49);
    arm.shape(ball(),'#ff9562',s*1.14,.25,.01,.46,.21,.32);
    for(const jaw of [-1,1]){
      arm.shape(new T.ConeGeometry(.257,.88,12),shell,s*(1.1+jaw*.29),.15,.55,1,1,1,flat,0,s*jaw*.26);
      arm.shape(new T.ConeGeometry(.116,.34,10),ivory,s*(1.1+jaw*.141),.15,.94,1,1,1,flat,0,s*jaw*.58);
    }
    arm.finish();
  }
  k.shape(ring(.365,.083),brass,0,.34,.53,1,1,1,-.75);
  k.shape(ring(.272,.04),ink,0,.34,.53,1,1,1,-.75);
  const core=new T.Mesh(new T.IcosahedronGeometry(.256,1),new T.MeshBasicMaterial({color:jade}));
  core.position.set(0,.35,.54);body.add(core);
  k.finish();return {body,arms,core};
}

export function vaultScene(appearance?:Appearance){
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-framing.width/2,framing.width/2,framing.top,framing.top-framing.height,.1,60);
  const {depth}=framing;
  camera.position.set(0,depth*12,Math.sqrt(1-depth*depth)*12);camera.lookAt(0,0,0);
  scene.background=new T.Color('#092d40');
  const sun=new T.DirectionalLight('#fff1cf',2.15);sun.position.set(-3,8,2);
  scene.add(sun,new T.HemisphereLight('#e5fffe','#62becc',1.85));
  const player=createCharacter('explorer',undefined,appearance);
  player.root.scale.setScalar(.94/player.dimensions.height);
  const shadow=new T.Mesh(new T.CircleGeometry(.39,24),new T.MeshBasicMaterial({color:'#103e50'}));
  shadow.rotation.x=-flat;
  const marker=new T.Mesh(ring(.387,.034),new T.MeshBasicMaterial({color:'#ffe38c'}));
  marker.rotation.x=flat;
  const beam=new T.Mesh(new T.SphereGeometry(.16,12,10),new T.MeshBasicMaterial({color:'#beffdd'}));
  const backdrop=new T.Group();
  scene.add(player.root,shadow,marker,beam,backdrop);
  const crab=rajapit(scene);
  const lamps=[-1,0,1].map(i=>{
    const group=new T.Group();
    const base=new EnvironmentKit(group);
    base.cylinder(.26,.32,ink,0,-.19,0);
    base.shape(ring(.23,.042),brass,0,-.05,0,1,1,1,flat);
    for(let j=0;j<6;j++){
      const a=j*Math.PI/3;
      base.shape(new T.OctahedronGeometry(.105),brass,.235*Math.sin(a),.01,.235*Math.cos(a),.45,.9,.45);
    }
    base.finish();
    const light=new T.Mesh(new T.IcosahedronGeometry(.18,1),new T.MeshBasicMaterial());
    group.add(light);scene.add(group);group.position.set(i*.7,.21,-2.88);
    return {group,light};
  });
  function lights(mask:number){
    lamps.forEach(({light},n)=>{
      const on=!!(mask&(1<<n));
      light.material.color.set(on?'#89ffe6':'#274052');
      light.position.y=on ? .12 : 0;
    });
  }
  function room(n:number){
    disposeRegion(backdrop);backdrop.clear();citadel(backdrop,n);
    crab.body.visible=n>=2&&n<=4;
    lamps.forEach(({group})=>group.visible=n<2);
    lights(0);
    player.root.rotation.y=0;
    draw(startCell,startCell,0,0,'ready',0);
  }
  function draw(from:number,to:number,f:number,time:number,beat:Beat,pulse:number){
    const px=x(from)+(x(to)-x(from))*f,pz=z(from)+(z(to)-z(from))*f;
    player.root.position.set(px,.035,pz);
    if(from!==to)player.root.rotation.y=Math.atan2(x(to)-x(from),z(to)-z(from));
    const swing=Math.sin(f*Math.PI*2)*.52;
    player.leftLeg.hip.rotation.x=player.rightArm.shoulder.rotation.x=swing;
    player.rightLeg.hip.rotation.x=player.leftArm.shoulder.rotation.x=-swing;
    marker.position.set(px,.047,pz);shadow.position.set(px,.031,pz);
    crab.body.position.set(0,.54+.045*Math.sin(time*2),-3.6);
    crab.arms.forEach((arm,i)=>arm.rotation.y=(i?1:-1)*((beat==='warn' ? .15 : -.14)+.08*Math.sin(time*4)));
    crab.core.material.color.set(beat==='open'?'#67ffdd':beat==='warn'?'#ff4736':'#ffc05a');
    beam.visible=pulse>0;
    if(beam.visible)beam.position.set(px*pulse,.63,pz*pulse-3.06*(1-pulse));
  }
  return {scene,camera,draw,room,lights,dispose:()=>disposeRegion(scene)};
}
