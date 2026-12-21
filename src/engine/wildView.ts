import {wildTrail} from './wildTrail';
import {rosette} from './arenaScenery';
import * as T from 'three';
import {echoRadius,pillars,sites,tower,type WildRun} from '../game/wildRun';
import {wildIds,type WildId} from '../game/wildProgress';
import {distance,type Patrol} from '../game/patrol';
import {EnvironmentKit} from './environmentKit';
import {disposeRegion} from './disposeRegion';
import {patrolView} from './patrolView';
import {buildSlipstream,buildSparks} from './combatEffects';
import {kick,type CombatPose} from './combatMotion';
import type {Point} from './navigation';

const stone='#335154',brass='#ffc66b',green='#46ffca',violet='#cd74ff';
function lantern(root:T.Group,id:WildId){
  const k=new EnvironmentKit(root),p=tower(id);
  k.root.position.set(p.x,0,p.z);k.root.name='suar-'+id;
  for(let j=0;j<4;j++){
    const r=.8-.085*j;
    k.box(r*1.75,.17,r*1.75,j===2?brass:stone,0,.1+.17*j,0,0,Math.PI/4);
  }
  k.cylinder(.38,1.3,stone,0,1.22,0);
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3;
    k.box(.12,1.1,.1,brass,Math.sin(a)*.36,1.21,Math.cos(a)*.36,0,a);
    k.shape(new T.OctahedronGeometry(.31),i%2?brass:'#4f9891',.52*Math.sin(a),2,.52*Math.cos(a),.4,1.8,.4,.33,a);
  }
  for(const y of [.72,1.64,1.82])k.cylinder(y===1.82?.6:.46,.13,brass,0,y,0);
  k.finish();
  const mat=new T.MeshBasicMaterial({color:'#ff8449'});
  const gem=new T.Mesh(new T.OctahedronGeometry(.42),mat);
  gem.scale.y=1.65;gem.position.y=2.65;k.root.add(gem);
  const hoop=new T.Mesh(new T.TorusGeometry(.8,.054,7,32),mat);hoop.position.y=2.62;k.root.add(hoop);
  const light=new T.Mesh(new T.CylinderGeometry(.05,.4,6,12),new T.MeshBasicMaterial({color:green,transparent:true,opacity:.24,depthWrite:false}));
  light.position.y=5.6;k.root.add(light);
  return (on:boolean,t:number)=>{
    mat.color.set(on?green:'#ff974b');light.visible=on;
    gem.rotation.y=t;gem.position.y=2.65+Math.sin(t*2)*.12;hoop.rotation.set(.52,t*.6,.25);
  };
}
function ruin(root:T.Group){
  const k=new EnvironmentKit(root);
  k.root.name='reruntuhan-gema';k.root.position.set(sites.crown.x,0,sites.crown.z);
  for(const pillar of pillars){
      const {i}=pillar,x=pillar.x-sites.crown.x,z=pillar.z-sites.crown.z;
      for(let j=0;j<8-i*2;j++){
        const w=j===0||j===7-i*2?1.62:1.2;
        k.box(w,.49,w,j%2?stone:'#506967',x,.25+j*.5,z,0,Math.sin(j)*.08);
      }
      const top=4-i;
      for(const y of [.56,top-.32]){
        k.box(1.05,.09,1.09,brass,x,y,z);
        k.box(1.16,.09,1.16,'#274653',x,y+.1,z);
      }
      k.shape(new T.TorusGeometry(.49,.045,5,18),brass,x,top+.45,z);
      k.shape(new T.OctahedronGeometry(.5),violet,x,4.45-i,z,.63,1.7,.63);
  }
  for(const s of [-1,1]){
    for(let i=0;i<6;i++)k.box(1,.69,1.32,i%2?stone:'#5a7168',s*(5.46-i),4.22+(5-i)*-.12,-6,0,0,.12*s);
  }
  for(const r of [3.9,4.1])k.shape(new T.TorusGeometry(r,.043,6,64),brass,0,.14,0,1,1,1,Math.PI/2);
  for(let i=0;i<16;i++){
    const a=Math.PI*i/8;
    k.box(.24,.05,.24,brass,3.52*Math.sin(a),.13,3.52*Math.cos(a),0,a+.78);
  }
  k.finish();
}
// Ground cover stays beyond the trail rails. Batch by cell for mobile culling.
function forestEdge(root:T.Group){
  const k=new EnvironmentKit(root);
  let seed=37;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<86;i++)for(const side of [-1,1]){
    const z=-4-i;
    const branch=side>0&&(z<=-21&&z>=-34||z<=-65&&z>=-83||z<=-47&&z>=-54);
    if(branch)continue;
    const x=-82+side*(5.4+random()*.8);
    if(i%4===0)k.tree(x+side*2.4,z,i%7,['#1a5948','#549456']);
    k.rock(x,.26,z,.9,.56+random()*.54,1.15,i%3?'#366f43':'#558445',i);
    k.rock(x+side*1.2,.36,z,1.65,1.1,1.55,i%2?'#215743':'#327255',i);
    for(let j=0;j<5;j++){
      const a=j*1.26;
      k.shape(new T.OctahedronGeometry(.42),j%2?'#8ec94d':'#4c9b4c',x+.34*Math.sin(a),.8,z+.34*Math.cos(a),.39,1.28,.23,.85,a);
    }
    if(i%3===0)rosette(k,x,1.28,z,.46,i%2?'#feb74d':'#fa80ac');
    if(i%3===0)for(let j=0;j<4;j++)
      k.rock(x+random()-.5,1.12+random()*.18,z+random()-.5,.15,.15,.15,i%2?'#ffe266':'#ff85ad',j);
    if(z>-39){
      // Scattered leaves and pebbles mark the edges of the dirt path.
      for(let j=0;j<5;j++)k.rock(-82+side*(2+random()*2.9),.042,z+random(),.1+random()*.22,.05,.16,
        ['#bd935e','#cfaf79','#d9c58e','#a1a851'][j%4],j);
    }
  }
  // Understory behind the canopy rail on either side of the ruins.
  for(let i=0;i<32;i++){
    const x=-75+i%16,z=(i<16?-84:-64)+(random()-.5);
    k.rock(x,.42,z,1.28,1.22,1.39,i%2?'#215744':'#416c47',i);
    for(let j=0;j<5;j++)k.shape(new T.OctahedronGeometry(.76),j%2?'#4a9a59':'#699f46',x,1.33,z,.36,1.6,.3,1.14,j*1.26);
    rosette(k,x,1.94,z,.53,i%2?'#fa97af':'#f7ce63');
  }
  k.finish();
}
export function wildView(scene:T.Scene){
  const root=new T.Group();root.name='rimba-liar';scene.add(root);
  const lights=wildIds.map(id=>lantern(root,id));
  ruin(root);forestEdge(root);wildTrail(root);
  const foes=new Map<WildId,{b:Patrol;view:ReturnType<typeof patrolView>}>();
  const ring=new T.Mesh(new T.RingGeometry(echoRadius-.17,echoRadius,64),new T.MeshBasicMaterial({color:'#f7ccff'}));
  ring.rotation.x=-Math.PI/2;
  const disk=new T.Mesh(new T.CircleGeometry(echoRadius,64),new T.MeshBasicMaterial({color:'#b62fff',transparent:true,opacity:.55,depthWrite:false}));
  disk.rotation.x=-Math.PI/2;
  const wave=ring.clone();
  root.add(ring,disk,wave);
  const slip=buildSlipstream(root),sparks=buildSparks(root);
  let clock=0,age=Infinity,burst:Point={x:0,z:0};
  return {
    ignite(id:WildId){age=0;burst=tower(id);},
    draw(run:WildRun,p:Point,dt:number,still:boolean,outro:number){
      if(!still)clock+=dt;
      age+=dt;sparks(burst,2.6,age,still);slip(run,p,still);
      let pose:CombatPose|null=null;
      for(const [index,id] of wildIds.entries()){
        lights[index](run.clears.includes(id),clock);
        const b=run.foes.get(id);
        let entry=foes.get(id);
        if(entry&&entry.b!==b){
          entry.view.dispose();foes.delete(id);entry=undefined;
        }
        if(!b)continue;
        const near=distance(p,b.site)<27;
        if(!entry&&near){
          entry={b,view:patrolView(scene,b,id==='crown')};foes.set(id,entry);
        }
        if(!entry)continue;
        entry.view.setNearby(near,run.active===id);
        if(near){
          const action=entry.view.draw(p,still,outro);
          if(run.active===id)pose=action;
        }
      }
      ring.visible=disk.visible=wave.visible=run.echoLeft>0;
      if(run.echoLeft>0){
        const {x,z}=run.echoPoint;
        ring.position.set(x,.215,z);disk.position.set(x,.2,z);wave.position.set(x,.23,z);
        wave.scale.setScalar(run.echoLeft/run.echoDuration);
      }
      if(run.dashAge<.32)return {action:'dash',strength:kick(run.dashAge,.09,.32),dx:run.direction.x,dz:run.direction.z} as const;
      return pose;
    },
    dispose(){
      for(const item of foes.values())item.view.dispose();
      foes.clear();scene.remove(root);disposeRegion(root);
    }
  };
}
