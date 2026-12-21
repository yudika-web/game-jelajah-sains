import {basin,crystalShelf} from './arenaScenery';
import * as T from 'three';
import {chambers,doors,openSun,routes,solved,traceBeam,type CaveProgress} from '../game/crystalCave';
import type {Appearance} from '../game/appearance';
import {EnvironmentKit} from './environmentKit';
import {disposeRegion} from './disposeRegion';
import {createCharacter} from './character';
import {CharacterAnimator,turnToward} from './characterAnimator';
import type {Point} from './navigation';

const flat=Math.PI/2,bronze='#bd7e49',gold='#ffd48b',dark='#112739';
const hoop=(r:number,w=.035)=>new T.TorusGeometry(r,w,6,40);
function bright(root:T.Object3D,g:T.BufferGeometry,color:string,x:number,y:number,z:number,opacity=1){
  const m=new T.Mesh(g,new T.MeshBasicMaterial({color,opacity,transparent:opacity<1,depthWrite:opacity===1,
    blending:opacity<1?T.AdditiveBlending:T.NormalBlending}));
  m.position.set(x,y,z);root.add(m);return m;
}

function cavern(scene:T.Scene){
  const k=new EnvironmentKit(scene);
  let seed=97;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  basin(scene,'cave');crystalShelf(k);
  // Interlocking slate beds and brass inlay around the central compass.
  for(let i=-7;i<7;i++)for(let j=-6;j<6;j++){
    const x=i+.5,z=j+.5;
    k.box(.988,.58,.988,['#2c4659','#324c5d','#30485d','#2b485a'][Math.floor(rand()*4)],x,-.31,z);
    if(rand()<.24)k.box(.27,.02,.024,'#4a6778',x,-.017,z,0,rand()*3);
  }
  for(const radius of [1.62,1.72,2.47])k.shape(hoop(radius,.018),'#718083',0,.006,0,1,1,1,flat);
  for(let i=0;i<32;i++){
    const a=i*Math.PI/16;
    k.box(.06,.02,i%4?.12:.52,'#8f9384',2.1*Math.sin(a),.006,2.1*Math.cos(a),0,a);
  }
  for(const side of [-1,1]){
    k.box(14,.06,.08,bronze,0,0,5.87*side);
    k.box(.08,.06,12,bronze,6.88*side,0,0);
  }
  for(let i=0;i<116;i++){
    const a=i*Math.PI/58,dx=Math.sin(a),dz=Math.cos(a);
    const d=Math.min(7/Math.abs(dx),6/Math.abs(dz))+.76+rand()*.45;
    const x=dx*d,z=dz*d,h=(.8+rand()*1.9)*(dz>.55?.46:1);
    const tint=i%3?'#73eaff':'#c59cff';
    k.rock(x,.05,z,1.1,h,1.16,['#183148','#203352','#344364'][i%3],i);
    k.rock(x+dx*2,.55,z+dz*2,2.2,h*1.7,2.2,'#152238',i+1);
    if(i%4===0){
      for(let j=-1;j<=1;j++){
        const size=(j===0?1.5:.88)*(.64+rand()*.55),tilt=-j*.46;
        const xx=x+j*.36,yy=h*.64;
        k.shape(new T.CylinderGeometry(.18,.31,size,5),i%3?'#238da9':'#8555c5',xx,yy,z,1,1,1,0,a,tilt);
        k.shape(new T.ConeGeometry(.185,.43,5),tint,xx-Math.sin(tilt)*(size/2+.2),yy+Math.cos(tilt)*(size/2+.2),z,1,1,1,0,a,tilt);
      }
    }
    k.rock(x-dx*.6,.02,z-dz*.6,.29,.32,.39,'#49607a',i);
  }
  k.finish();
}

function arch(root:T.Group,p:Point,color:string,active:boolean){
  const k=new EnvironmentKit(root);
  k.root.position.set(p.x,0,p.z);
  for(const side of [-1,1]){
    for(let i=0;i<5;i++)k.box(i===0?.71:.51,.47,.78,i%2?'#556078':'#404e64',side*1.15,i*.48+.24,0);
    for(const y of [.52,1.93,2.32])k.box(.62,.09,.87,bronze,side*1.15,y,0);
    k.shape(new T.OctahedronGeometry(.3),color,side*1.15,1.25,.45,.6,1.3,.55);
  }
  for(let j=-4;j<=4;j++){
    const a=j*Math.PI/9;
    k.box(.42,.52,.78,j===0?gold:'#64718a',Math.sin(a)*1.15,2.4+Math.cos(a)*1.15,0,0,0,-a);
  }
  for(let j=0;j<3;j++)k.box(2.42-j*.16,.13,1.15-j*.2,bronze,0,.06+j*.13,.22-j*.1);
  k.finish();
  bright(k.root,new T.PlaneGeometry(1.95,2.3),dark,0,1.15,0);
  bright(k.root,new T.CircleGeometry(.98,30),dark,0,2.25,0);
  for(let i=0;i<3;i++){
    const ring=bright(k.root,hoop(.85-.24*i,.037),active?color:'#768495',0,1.77,.29);
    ring.scale.y=1.5;
  }
  const gem=bright(k.root,new T.OctahedronGeometry(.23),active?gold:'#8291a4',0,1.78,.35);
  gem.scale.y=1.6;
  if(active)bright(k.root,new T.CircleGeometry(1.18,30),color,0,.03,1.35,.19).rotation.x=-flat;
}

function instrument(root:T.Group,p:Point,kind:'mirror'|'source'|'target',color:string){
  const k=new EnvironmentKit(root);
  k.root.position.set(p.x,0,p.z);
  for(let j=0;j<4;j++)k.cylinder(.74-j*.06,.12,j%2?bronze:dark,0,.07+j*.12,0);
  for(let j=0;j<12;j++){
    const a=j*Math.PI/6;
    k.box(.05,.04,.09,gold,.52*Math.sin(a),.49,.52*Math.cos(a),0,a);
  }
  if(kind==='mirror'){
    for(const s of [-1,1]){
      k.cylinder(.075,1.34,bronze,.73*s,1.09,0);
      k.shape(new T.OctahedronGeometry(.14),gold,.73*s,1.76,0);
    }
    k.box(1.54,1.1,.15,gold,0,1.12,0);
    for(const s of [-1,1]){
      k.box(1.31,.92,.035,'#97e6ff',0,1.12,s*.092);
      k.box(.09,.94,.02,'#f7ffff',.22,1.12,s*.12,0,0,-.38);
    }
    bright(k.root,new T.BoxGeometry(1.43,.07,.12),'#fff6cc',0,1.67,0);
  }else{
    for(let i=0;i<2;i++){
      const g=bright(k.root,hoop(.61-i*.16,.056),i?color:gold,0,1.13,0);
      g.rotation.x=kind==='source'?flat:.42;
    }
    const gem=bright(k.root,new T.OctahedronGeometry(.36),color,0,1.14,0);
    gem.scale.y=1.69;
    if(kind==='source')k.cylinder(.19,1.15,bronze,0,.59,0);
  }
  k.finish();return k.root;
}

export function crystalView(appearance?:Appearance){
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-8,8,7,-7,.1,80);
  camera.position.set(0,24,16);camera.lookAt(0,.7,0);camera.updateMatrixWorld();
  scene.background=new T.Color('#0a162a');scene.fog=new T.Fog('#07182e',32,45);
  const sun=new T.DirectionalLight('#fff2de',2);sun.position.set(-4,9,4);
  scene.add(sun,new T.HemisphereLight('#daf3ff','#7f70b5',1.68));
  for(const s of [-1,1]){
    const lamp=new T.PointLight(s===1?'#b470ff':'#41dbff',35,12);
    lamp.position.set(6*s,3,-3);scene.add(lamp);
  }
  cavern(scene);
  const avatar=createCharacter(appearance?.base==='student-girl'?'explorerGirl':'explorer',undefined,appearance);
  avatar.root.scale.setScalar(1.7/avatar.dimensions.height);
  const animator=new CharacterAnimator(avatar);
  const ring=bright(scene,hoop(.55,.033),'#fff1a7',0,.07,0);
  ring.rotation.x=flat;
  const props=new T.Group();
  scene.add(avatar.root,props);
  const spark=bright(scene,new T.SphereGeometry(.13,10,8),'#fff7be',0,1.12,0);
  let beam:Point[]=[],length=0,clock=0;
  function layout(p:CaveProgress){
    disposeRegion(props);props.clear();beam=[];length=0;
    const room=p.room;
    if(room==='hall'){
      for(const id of routes)arch(props,doors[id],solved(p,id)?'#73ffc0':chambers[id].color,id!=='sun'||openSun(p));
    }else{
      const {mirrors,source,target,color}=chambers[room],mask=p.angles[room];
      const {lit,points}=traceBeam(room,mask);
      beam=points;
      const ink=lit?'#78ffb9':color;
      instrument(props,source,'source',ink);
      instrument(props,target,'target',lit?ink:'#ff923c');
      mirrors.forEach((m,i)=>{
        instrument(props,m,'mirror',color).rotation.y=(mask&(1<<i)?-1:1)*Math.PI/4;
      });
      for(let i=1;i<points.length;i++){
        const a=points[i-1],b=points[i],d=Math.hypot(b.x-a.x,b.z-a.z);
        length+=d;
        for(const w of [.045,.12,.21]){
          const line=bright(props,new T.CylinderGeometry(w,w,d,8),w===.045?'#fffada':ink,(a.x+b.x)/2,1.12,(a.z+b.z)/2,w===.045?1:w===.12?.6:.16);
          if(a.x===b.x)line.rotation.x=flat;else line.rotation.z=flat;
        }
      }
    }
  }
  return {scene,camera,layout,
    resize(aspect:number){
      const h=Math.max(13.2,15.8/aspect);
      camera.left=-h*aspect/2;camera.right=-camera.left;camera.top=h/2;camera.bottom=-h/2;
      camera.updateProjectionMatrix();
    },
    draw(p:Point,dx:number,dz:number,dt:number,still:boolean){
      clock+=dt;
      avatar.root.position.set(p.x,0,p.z);ring.position.set(p.x,.07,p.z);
      if(dx||dz)avatar.root.rotation.y=turnToward(avatar.root.rotation.y,Math.atan2(dx,dz),dt);
      animator.update(dt,Math.hypot(dx,dz),still);
      spark.visible=!!length&&!still;
      if(spark.visible){
        let d=(clock*5)%length;
        for(let i=1;i<beam.length;i++){
          const a=beam[i-1],b=beam[i],len=Math.hypot(b.x-a.x,b.z-a.z);
          if(d<=len){spark.position.set(a.x+(b.x-a.x)*d/len,1.12,a.z+(b.z-a.z)*d/len);break;}
          d-=len;
        }
      }
    },
    dispose(){disposeRegion(scene);scene.clear();}
  };
}
