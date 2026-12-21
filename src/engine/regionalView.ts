import {basin,surround} from './arenaScenery';
import * as T from 'three';
import {EnvironmentKit} from './environmentKit';
import {disposeRegion} from './disposeRegion';
import {createCharacter} from './character';
import {CharacterAnimator,turnToward} from './characterAnimator';
import {buildSparks,buildSlipstream,buildTwinPulse} from './combatEffects';
import {kick} from './combatMotion';
import {createBoss} from './regionalCreatures';
import type {Appearance} from '../game/appearance';
import {clamp,type BossId,type RegionalDuel,type Zone} from '../game/regionalBoss';

const flat=-Math.PI/2,gold='#ffcc72';
const torus=(r:number,w=.04)=>new T.TorusGeometry(r,w,6,48);
function light(parent:T.Object3D,g:T.BufferGeometry,color:string,opacity=1){
  const m=new T.Mesh(g,new T.MeshBasicMaterial({color,transparent:opacity<1,opacity,depthWrite:opacity===1}));
  parent.add(m);return m;
}
function stage(){
  const scene=new T.Scene(),sun=new T.DirectionalLight('#fff1c9',2.16);
  sun.position.set(-4,8,4);scene.add(sun,new T.HemisphereLight('#edffff','#84a3b8',1.67));return scene;
}
// Render portraits from the live rig with the same renderer before starting combat.
export function portrait(renderer:T.WebGLRenderer,id:BossId){
  const scene=stage(),camera=new T.OrthographicCamera(-4.45,4.45,2.91,-2.91,.1,40);
  const boss=createBoss(id);
  camera.position.z=12;scene.add(boss.body);boss.body.rotation.y=-.23;
  boss.body.position.y=id==='manta'?-.72:id==='falcon'?-.24:0;
  boss.draw(.35,0,false);
  renderer.setSize(400,262,false);renderer.render(scene,camera);
  const src=renderer.domElement.toDataURL();
  disposeRegion(scene);return src;
}
function landscape(scene:T.Scene,id:BossId){
  const garden=id==='orchid',sea=id==='manta';
  const k=new EnvironmentKit(scene);
  let seed=42;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  scene.background=new T.Color(garden?'#102f37':sea?'#09324a':'#162238');
  basin(scene,id);
  surround(k,id);
  // Distinct play surface and border shared by the hit tests and controls.
  const tiles=garden?['#4e7967','#517967','#557969']:sea?['#527d88','#55818e','#527e87']:['#42596d','#455e70','#485d71'];
  for(let i=0;i<12;i++)for(let j=0;j<8;j++){
    const x=i-5.5,z=j-1.5;
    k.box(.985,.6,.985,tiles[Math.floor(rand()*3)],x,-.31,z);
    if((i+j)%3===0)k.box(.14,.02,.035,sea?'#85a9b1':garden?'#84a378':'#688298',x,-.015,z);
  }
  for(const r of [1.86,2.03])k.shape(torus(r,.018),garden?'#93b287':'#7497a5',0,.014,2,1,1,1,flat);
  for(let i=0;i<32;i++){
    const a=i*Math.PI/16;
    k.box(.065,.027,i%4?.12:.39,gold,2.31*Math.sin(a),.012,2+2.31*Math.cos(a),0,a);
  }
  for(const s of [-1,1]){
    k.box(12.25,.1,.1,gold,0,0,2+4.05*s);
    k.box(.1,.1,8.2,gold,s*6.05,0,2);
    // Scenery beyond the playable border fills wide windows without hiding lanes.
    for(let i=0;i<9;i++){
      const x=s*(9.5+rand()*4),z=i*2.7-10;
      if(sea){
        for(let j=0;j<7;j++){
          const xx=x+rand()*6-3,zz=z+rand()*2-1;
          k.rock(xx,-.71,zz,.35+rand(),.045,.11+rand()*.25,j%3?'#16859c':'#309cb0',0);
        }
        if(i%3===1){
          k.rock(x,-.29,z,1.58,.8,1.35,'#365267',i);
          for(let j=0;j<6;j++){
            const a=j*Math.PI/3;
            k.rock(x+1.48*Math.cos(a),-.62,z+1.14*Math.sin(a),.33,.16,.38,'#95dddb',j);
            k.shape(new T.ConeGeometry(.22,.84,6),j%2?'#ff8056':'#fbad68',x+.4*Math.cos(a),.63,z+.4*Math.sin(a),1,1,1,.43,a);
          }
        }
      }else if(garden){
        k.rock(x,-.38,z,3.12,.59,2.34,'#336648',i);
        k.tree(x,z,i,['#205441','#397549']);
      }else{
        k.box(4.3,.35,2.5,'#263d56',s*10,-.69,z);
        for(let j=0;j<4;j++)k.box(4.2,.05,.09,'#496179',s*10,-.49,z+j*.42-.65);
        if(i%3===1){
          k.cylinder(1.57,.5,'#152739',s*10,-.21,z);
          k.shape(torus(1.33,.086),'#c18444',s*10,.1,z,1,1,1,flat);
          for(let j=0;j<10;j++){
            const a=j*Math.PI/5;
            k.box(.28,.17,1.1,'#4d6572',s*10+.62*Math.sin(a),.03,z+.62*Math.cos(a),0,a+.32);
          }
          k.cylinder(.44,.38,gold,s*10,.14,z);
        }
      }
    }
    for(let i=0;i<17;i++){
      const x=s*(6.75+rand()*.72),z=i-9;
      if(garden){
        k.rock(x,.03,z,.91,.64,1.22,i%2?'#326f49':'#22624c',i);
        if(i%4===0)k.tree(x+s*2.4,z,i,['#1d5741','#458440']);
        for(let j=0;j<5;j++)k.shape(new T.OctahedronGeometry(.49),j%2?'#77b24b':'#53a859',x+.5*Math.sin(j),.64,z+.5*Math.cos(j),.37,1.4,.44,.82,j);
        for(let j=0;j<3;j++)k.rock(x+rand()-.5,1.03,z+rand()-.5,.17,.2,.17,i%2?'#ffc362':'#ff8299',j);
      }else if(sea){
        k.rock(x,.01,z,.87,.49,1,'#38717c',i);
        for(let j=0;j<5;j++){
          const h=.4+rand()*.77;
          k.cylinder(.13,h,i%2?'#ed8667':'#ffae61',x+rand()-.5,h*.5,z+rand()-.5,.26,rand()-.5);
        }
        k.box(.13,.03,rand()+.2,'#93f3eb',x+s*1.66,-.683,z,0,.32);
      }else{
        k.box(1.38,.48,.94,'#273d52',x,0,z);
        k.box(.62,.1,.18,i%2?gold:'#262934',s*6.55,.25,z,0,s*.5);
        if(i%4===0){
          for(let j=0;j<5;j++)k.cylinder(.52,.27,j%2?'#5897aa':'#28384c',x+s*.42,j*.28,z);
          k.shape(torus(.44,.065),gold,x+s*.42,1.31,z,1,1,1,flat);
        }
      }
    }
    for(let i=0;i<10;i++){
      const x=s*(i+.6);
      if(sea)k.box(.91,.03,.08,'#7fcbd5',x,-.66,-7+rand(),0,.27);
      else k.rock(x,0,-8.2,1.18,.86+rand(),1.2,garden?'#29664e':'#33495d',i);
    }
  }
  k.finish();
}
function warning(root:T.Group,z:Zone){
  const g=new T.Group();root.add(g);
  if(z.kind==='spore'){
    const fill=light(g,new T.CircleGeometry(z.radius,48),'#ff4141',.58);
    fill.rotation.x=flat;fill.position.set(z.x,.054,z.z);
    const boundary=light(g,torus(z.radius,.035),'#ffda87');
    boundary.rotation.x=flat;boundary.position.set(z.x,.079,z.z);
    const edge=light(g,torus(z.radius,.043),'#ffddb0');edge.rotation.x=flat;edge.position.set(z.x,.08,z.z);
    const bomb=light(g,new T.IcosahedronGeometry(.36,1),'#ff7b37');
    const spin=light(bomb,torus(.48,.048),'#ffdfa4');
    return (b:RegionalDuel)=>{
      const f=b.fraction;
      bomb.visible=b.beat==='strike'&&f<.62;
      if(bomb.visible){
        const t=f/.62;
        bomb.position.set(b.enemy.x+(z.x-b.enemy.x)*t,1.8*(1-t)+.25+Math.sin(t*Math.PI)*2,b.enemy.z+(z.z-b.enemy.z)*t);
        spin.rotation.set(f*6,f*4,0);
      }
      edge.scale.setScalar(b.beat==='strike'?1:1-f*.9);
      fill.material.opacity=b.beat==='strike'?.83:.47+f*.19;
    };
  }
  const x1=clamp(z.x-z.width/2,-6,6),x2=clamp(z.x+z.width/2,-6,6);
  const z1=clamp(z.z-z.depth/2,-2,6),z2=clamp(z.z+z.depth/2,-2,6);
  const w=x2-x1,d=z2-z1;
  if(!w||!d)return ()=>{};
  const fill=light(g,new T.PlaneGeometry(w,d),'#ff3547',.53);
  fill.rotation.x=flat;fill.position.set((x1+x2)/2,.06,(z1+z2)/2);
  for(const s of [-1,1]){
    const side=light(g,new T.BoxGeometry(.055,.04,d),'#ffcf91');side.position.set(fill.position.x+s*w/2,.09,fill.position.z);
    const edge=light(g,new T.BoxGeometry(w,.04,.055),'#ffcf91');edge.position.set(fill.position.x,.09,fill.position.z+s*d/2);
  }
  const surge=new T.Group();g.add(surge);
  surge.position.copy(fill.position);
  if(z.kind==='wave'){
    const foam=light(surge,new T.BoxGeometry(w,.96,.52),'#26c6ed',.86);foam.position.y=.46;
    for(let i=0;i<w*2;i++){
      const crest=light(surge,new T.IcosahedronGeometry(.32,0),'#e4ffff');
      crest.position.set(i*.5-w/2+.22,.92+Math.sin(i)*.14,.13);
    }
  }else if(z.kind==='laser'){
    const horiz=w>d;
    const ray=light(surge,new T.BoxGeometry(horiz?w:.18,.27,horiz?.18:d),'#fff4ac');ray.position.y=.81;
    const fire=light(surge,new T.BoxGeometry(w,1.38,d),'#ff713d',.59);fire.position.y=.66;
  }else{
    for(let i=0;i<20;i++){
      const thorn=light(surge,new T.ConeGeometry(.29,1.43,7),'#f7af59');
      thorn.position.set(i*.6-5.7,.64,(i%2-.5)*.69);thorn.rotation.z=Math.sin(i)*.38;
    }
  }
  return (b:RegionalDuel)=>{
    surge.visible=b.beat==='strike';
    fill.material.opacity=surge.visible?.66:.42+.21*b.fraction;
    if(z.kind==='wave')surge.position.z=b.waveZ;
    else surge.scale.y=clamp((b.fraction-.34)*4,0,1);
  };
}

export function regionalView(id:BossId,appearance?:Appearance){
  const scene=stage(),camera=new T.OrthographicCamera(-8,8,7,-7,.1,80);
  camera.position.set(0,23,16);camera.lookAt(0,.6,id==='manta'?-1.18:-.6);camera.updateMatrixWorld();
  landscape(scene,id);
  const boss=createBoss(id),avatar=createCharacter(appearance?.base==='student-girl'?'explorerGirl':'explorer',undefined,appearance);
  avatar.root.scale.setScalar(1.76/avatar.dimensions.height);avatar.root.rotation.y=Math.PI;
  const animator=new CharacterAnimator(avatar);
  const target=new T.Group(),effects=new T.Group();scene.add(target,effects,boss.body,avatar.root);
  const ring=light(scene,torus(.55,.032),'#fffda6');ring.rotation.x=flat;
  const marker=light(scene,torus(.32,.046),'#64ffeb');marker.rotation.x=flat;
  const shadow=light(scene,new T.CircleGeometry(1,30),'#00071d',.32);
  shadow.rotation.x=flat;shadow.scale.set(2.2,1.08,1);
  const pulse=light(scene,new T.IcosahedronGeometry(.26,2),'#e5ffff');
  light(pulse,torus(.46,.062),'#60ffdb');
  let twin:ReturnType<typeof buildTwinPulse>|undefined;
  const barrier=light(scene,new T.IcosahedronGeometry(1.18,1),gold,.22);
  light(barrier,new T.IcosahedronGeometry(1.19,1),'#fff3ae',.6).material.wireframe=true;
  const sparks=buildSparks(scene),wake=buildSlipstream(effects);
  let fields:Zone[]|undefined,drawers:ReturnType<typeof warning>[]=[],time=0;
  return {scene,camera,
    resize(aspect:number){
      const height=Math.max(13.65,14.5/aspect);
      camera.left=-height*aspect/2;camera.right=-camera.left;camera.top=height/2;camera.bottom=-camera.top;
      camera.updateProjectionMatrix();
    },
    draw(b:RegionalDuel,dt:number,still:boolean){
      if(!still)time+=dt;
      const f=b.fraction,beat=b.beat,p=b.pos,e=b.enemy;
      if(fields!==b.zones){
        fields=b.zones;disposeRegion(target);target.clear();
        drawers=fields.map(z=>warning(target,z));
      }
      target.visible=beat==='warn'||beat==='strike';
      if(target.visible)for(const draw of drawers)draw(b);
      const wind=beat==='warn'?f:beat==='strike'?1-f:0;
      const recoil=beat==='pulse'&&f>.6?Math.sin((f-.6)*Math.PI/.4):0;
      const lunge=beat==='strike'&&!still?Math.sin(Math.PI*f):0;
      boss.body.position.set(e.x,1.76+.16*Math.sin(time*2)-recoil*.28,e.z+lunge*(id==='falcon'?1.44:.47));
      boss.body.rotation.set((id==='manta'?-.86:-.61)+lunge*.26,Math.atan2(p.x-e.x,p.z-e.z)*.35,.065*Math.sin(time*2));
      boss.draw(time,wind,beat==='exposed');
      shadow.position.set(e.x,-.65,e.z);
      const travelled=Math.hypot(avatar.root.position.x-p.x,avatar.root.position.z-p.z);
      avatar.root.position.set(p.x,0,p.z);ring.position.set(p.x,.16,p.z);
      avatar.root.rotation.y=turnToward(avatar.root.rotation.y,Math.atan2(e.x-p.x,e.z-p.z),dt);
      animator.combatPose=beat==='lost'?{action:'spent',strength:1}:
        beat==='pulse'?{action:'pulse',strength:kick(b.age,.1,.5)}:
        beat==='hurt'?{action:'hit',strength:kick(b.age,.1,.5)}:
        b.dashAge<.32?{action:'dash',strength:kick(b.dashAge,.09,.32),dx:(b.dashEnd.x-b.dashOrigin.x)/3.35,dz:(b.dashEnd.z-b.dashOrigin.z)/3.35}:
        {action:'ready',strength:1};
      animator.update(dt,dt?travelled:0,still);
      marker.visible=!!b.target;if(b.target)marker.position.set(b.target.x,.14,b.target.z);
      wake(b,p,still);
      barrier.visible=b.shielded&&beat==='exposed'&&b.age<.65;
      if(barrier.visible){
        barrier.position.set(p.x,1,p.z);
        barrier.scale.setScalar(still?1:1+.15*Math.sin(Math.PI*b.age/.65));
      }
      pulse.visible=beat==='pulse'&&f<.64;
      if(pulse.visible){
        const q=f/.64;
        pulse.position.set(b.shot.x+(e.x-b.shot.x)*q,1+q,b.shot.z+(e.z-b.shot.z)*q);
        pulse.lookAt(e.x,2,e.z);
      }
      if(b.twinPulse&&!twin)twin=buildTwinPulse(scene,pulse);
      twin?.(b.twinPulse,f/.64,still);
      sparks(beat==='hurt'?p:e,beat==='hurt'?1:2,beat==='hurt'?b.age:beat==='pulse'?b.age-.43:Infinity,still,beat==='hurt');
    },
    dispose(){disposeRegion(scene);scene.clear();}
  };
}
