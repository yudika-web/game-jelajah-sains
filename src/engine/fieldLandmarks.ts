import * as THREE from 'three';
import { EnvironmentKit } from './environmentKit';
import type { RegionId } from '../game/gameState';
import type { FieldNotes } from '../game/fieldNotes';
import { cosmetic } from '../data/appearanceCatalog';

// Landmarks are fitted to occupied footprints. No new route crosses the scenery.
export function schoolClock(k:EnvironmentKit){
  const x=-9,z=-9;
  k.box(2.55,.27,2.55,'#425c58',x,5.03,z);
  k.box(2.03,2.42,1.96,'#d0a875',x,6.15,z);
  for(const dx of [-.92,.92])for(const dz of [-.94,.94])k.box(.18,2.45,.18,'#efe3bd',x+dx,6.15,z+dz);
  k.box(2.45,.22,2.43,'#355a56',x,7.38,z);
  k.shape(new THREE.ConeGeometry(1.82,1.46,4), '#397975',x,8.16,z,1,1,1,0,Math.PI/4);
  k.cylinder(.08,.63,'#bc914c',x,9.03,z);
  k.shape(new THREE.SphereGeometry(.15,12,8),'#d3a653',x,9.32,z);
  for(const side of [-1,1]){
    const face=z+side*1.01;
    k.cylinder(.74,.12,'#4e6257',x,6.32,face,Math.PI/2);
    k.cylinder(.62,.035,'#f1deb2',x,6.32,face+side*.075,Math.PI/2);
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      k.box(.035,.12,.024,'#53635b',x+.49*Math.sin(a),6.32+.49*Math.cos(a),face+side*.103,0,0,-a);
    }
    k.cylinder(.061,.082,'#bc914c',x,6.32,face+side*.16,Math.PI/2);
  }
  // The two faces share one draw call. Update only when the displayed minute changes.
  const hands=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1).translate(0,.5,0),
    new THREE.MeshBasicMaterial({color:'#213138'}),4);
  hands.name='school-clock-hands';hands.position.set(x,6.32,z);
  hands.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1.5);
  hands.raycast=()=>{};k.root.add(hands);
  const transform=new THREE.Matrix4(),size=new THREE.Vector3();
  let last=-1;
  function showTime(hour:number){
    const minute=Math.floor(hour*60)%720;
    if(minute===last)return;
    last=minute;
    for(let i=0;i<4;i++){
      const side=i<2?1:-1,short=i%2===0;
      const angle=minute*2*Math.PI/(short?720:60);
      transform.makeRotationZ(-side*angle).scale(size.set(short?.068:.045,short?.3:.44,.018));
      transform.setPosition(0,0,side*(short?1.14:1.165));
      hands.setMatrixAt(i,transform);
    }
    hands.instanceMatrix.needsUpdate=true;
  }
  showTime(8);
  return showTime;
}

export function coastalCanopies(root:THREE.Group){
  const k=new EnvironmentKit(root);
  for(const [index,[x,z]] of [[-15,-2],[-16,-13],[-5,-14]].entries()){
    k.cylinder(.25,2.7,'#766652',x,1.4,z);
    for(let n=0;n<7;n++){
      const a=n*2.399+index,dx=Math.cos(a),dz=Math.sin(a);
      const base=new THREE.Vector3(x+dx*.85,.04,z+dz*.85),joint=new THREE.Vector3(x+dx*.30,.82,z+dz*.30);
      const span=joint.clone().sub(base),g=new THREE.CylinderGeometry(.08,.13,span.length(),7);
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),span.normalize()));
      const mid=base.lerp(joint,.5);k.shape(g,'#806c52',mid.x,mid.y,mid.z);
      const h=2.7+n%3*.34;
      k.rock(x+dx*.95,h,z+dz*.95,1.10,.63,1.08,n%2?'#427965':'#638c60',n);
      k.rock(x+dx*.98,h+.35,z+dz*.98,.81,.42,.77,n%2?'#719756':'#83a568',n+1);
    }
    k.rock(x,3.67,z,1.16,.55,1.12,'#709c6a',index);
  }
  k.finishTinted();
}

export function buildFieldDisplay(root:THREE.Group,region:RegionId){
  if(region!=='town'&&region!=='garden')return;
  const groups=new Map<string,THREE.Group>();
  if(region==='town'){
    const fixture=new EnvironmentKit(root);
    fixture.box(1.20,.10,.44,'#9b744d',-10.50,1.10,.61);
    fixture.sign('RAK PENJELAJAH',-10.50,.91,.68,1.16);fixture.finishTinted();
    for(const id of ['cap-explorer','hat-widebrim','pack-mustard','pack-expedition']){
      const k=new EnvironmentKit(root),item=cosmetic(id)!,color=item.visual.color!;
      if(item.category==='backpack'){
        k.box(.48,.49,.24,color,0,.29,0);k.box(.36,.21,.11,color,0,.18,.14);
        k.box(.42,.055,.06,'#ecd6a2',0,.28,.21);
        for(const dx of [-.16,.16])k.box(.05,.47,.04,'#68553e',dx,.29,.139);
      } else {
        k.shape(new THREE.SphereGeometry(.24,14,9,0,Math.PI*2,0,Math.PI/2),color,0,.055,0,1,.89,1);
        k.shape(new THREE.CylinderGeometry(.32,.34,.045,16),color,0,.055,id==='cap-explorer'?.09:0,1,1,id==='cap-explorer'?.83:1);
        k.cylinder(.24,.055,'#735a3c',0,.11,0);
      }
      k.finishTinted();k.root.position.set(-10.50,1.15,.63);k.root.traverse(n=>n.userData.movableDisplay=true);k.root.visible=false;groups.set(id,k.root);
    }
  } else {
    for(const seed of ['beans','lettuce']){
      const k=new EnvironmentKit(root);
      for(const dx of [-.42,0,.42]){
        k.cylinder(.027,.56,'#4d7146',dx,.28,0);
        for(let i=0;i<6;i++){
          const s=i%2?1:-1;
          k.shape(new THREE.SphereGeometry(1,8,5),i%2?'#879b4a':'#498058',dx+s*.10,.14+i*.061,0,seed==='lettuce'?.18:.13,.038,.069,0,.29*i,s*.36);
        }
        if(seed==='beans')k.rock(dx,.60,.03,.07,.08,.07,'#e2b9a0',2);
      }
      k.finishTinted();k.root.position.set(-4,.48,-9.3);k.root.traverse(n=>n.userData.movableDisplay=true);k.root.visible=false;groups.set(seed,k.root);
    }
  }
  return (notes:FieldNotes)=>{
    for(const [id,g] of groups){
      g.visible=id===notes.display || id===notes.seed;
      if(region==='garden')g.scale.setScalar(.40+.30*notes.growth);
    }
  };
}
