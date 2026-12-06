import * as THREE from 'three';
import {EnvironmentKit} from './environmentKit';

export function buildPassengerFerry(parent:THREE.Group,region:'river'|'coast') {
  const kit=new EnvironmentKit(parent);
  const hull=new THREE.Shape();
  hull.moveTo(-.85,-1.7);hull.lineTo(.85,-1.7);hull.lineTo(1,.75);
  hull.quadraticCurveTo(.9,1.65,0,2.25);hull.quadraticCurveTo(-.9,1.65,-1,.75);hull.closePath();
  const shell=(height:number)=>new THREE.ExtrudeGeometry(hull,{depth:height,bevelEnabled:true,bevelSize:.07,bevelThickness:.07,bevelSegments:1});
  kit.shape(shell(.40),'#296467',0,-.25,0,1,1,1,-Math.PI/2);
  kit.shape(shell(.06),'#cb9869',0,.18,0,.96,.96,1,-Math.PI/2);
  for (const x of [-.78,.78]) {
    for (const z of [-1.3,-.1,.9]) kit.cylinder(.055,1.32,'#72583c',x,.91,z);
    kit.box(.065,.08,2.5,'#e7d1a7',x,.75,-.15);
  }
  for(const z of [-.9,0,.74]) kit.box(1.48,.13,.33,'#875d40',0,.51,z);
  kit.roof(0,1.28,-.22,1.95,2.45,'#c88d42');
  kit.shape(new THREE.TorusGeometry(.25,.065,8,16),'#e77843',.82,.94,.14,1,1,1,0,Math.PI/2);
  kit.cylinder(.035,1,'#475f5d',0,2.08,.65);
  kit.finishTinted();
  kit.root.name='feri-warga';
  kit.root.userData.place=region==='river'?'riverCoastDock':'coastReturn';
  kit.root.position.set(region==='river'?5.4:3.8,-.04,region==='river'?16.9:17);
  return kit.root;
}
