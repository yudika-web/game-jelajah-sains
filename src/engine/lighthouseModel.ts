import * as THREE from 'three';
import {beaconOffsetZ,lighthousePlaces} from '../data/lighthouseContent';
import {EnvironmentKit} from './environmentKit';

export function addLighthouse(root:THREE.Group){
  const [,station]=lighthousePlaces;
  const k=new EnvironmentKit(root);
  k.root.position.set(station.x,0,station.z-beaconOffsetZ);
  const navy='#233f52',brass='#cc8b42',red='#b94733',ivory='#f6e6c5';
  const z=beaconOffsetZ-.7;
  k.box(2,.13,.85,'#967254',0,.90,z);
  for(const x of [-.82,.82]){
    k.box(.1,.89,.71,'#795130',x,.39,z);
    k.box(.15,.08,.75,navy,x,.08,z);
  }
  k.box(1.7,.1,.08,brass,0,.31,z-.2);
  // Sound receiver and slotted instrument with a waveform on its display.
  k.box(.58,.055,.43,navy,-.57,.993,z);
  k.cylinder(.045,.23,brass,-.57,1.11,z);
  k.shape(new THREE.CylinderGeometry(.21,.05,.23,12,1,true),brass,-.57,1.3,z,1,1,1,1.28);
  k.shape(new THREE.CylinderGeometry(.194,.045,.23,12,1,true).rotateY(Math.PI/12).scale(-1,1,1),navy,-.57,1.3,z,1,1,1,1.28);
  k.cylinder(.054,.17,ivory,-.57,1.3,z,1.28);
  k.box(.65,.39,.29,navy,.55,1.16,z);
  k.box(.42,.25,.028,'#24636b',.48,1.17,z+.148);
  for(let i=0;i<14;i++)k.box(.021,.023+.14*Math.abs(Math.sin(i*.68)),.015,'#96ead8',.307+i*.026,1.17,z+.17);
  for(const y of [1.09,1.26])k.cylinder(.046,.04,brass,.792,y,z+.16,Math.PI/2);

  // Tapered courses share exact radii at the seams. Only the lens and light change during a trial.
  const tier=(bottom:number,top:number,y:number,h:number,c:string)=>
    k.shape(new THREE.CylinderGeometry(top,bottom,h,12),c,0,y+h/2,0);
  tier(.475,.42,-.05,.19,navy);
  for(let i=0;i<5;i++)tier(.398-i*.033,.365-i*.033,.14+i*.29,.29,i%2?red:ivory);
  tier(.25,.42,1.59,.085,navy);
  tier(.42,.42,1.675,.045,brass);
  for(let i=0;i<8;i++){
    const a=Math.PI*i/4;
    k.box(.026,.36,.026,navy,.235*Math.sin(a),1.89,.235*Math.cos(a));
    k.box(.021,.17,.021,navy,.38*Math.sin(a),1.8,.38*Math.cos(a));
  }
  k.shape(new THREE.TorusGeometry(.38,.015,4,16),navy,0,1.88,0,1,1,1,Math.PI/2);
  tier(.29,.33,2.06,.045,navy);
  tier(.355,.058,2.105,.19,red);
  tier(.048,.015,2.295,.13,brass);
  k.finish();
  const lens=new THREE.Mesh(new THREE.CylinderGeometry(.223,.223,.34,12),new THREE.MeshBasicMaterial({color:'#6b8791'}));
  lens.position.y=1.89;k.root.add(lens);
  const glow=new THREE.PointLight('#ffd479',5,4);
  glow.position.y=1.9;glow.visible=false;k.root.add(glow);
  k.root.traverse(node=>node.userData.place=station.id);
  return {lens,glow,setBeacon(lit:boolean){
    lens.material.color.set(lit?'#ffda79':'#6b8791');
    glow.visible=lit;
  }};
}
