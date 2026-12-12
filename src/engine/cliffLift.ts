import * as THREE from 'three';
import {EnvironmentKit} from './environmentKit';
import {geoPlaces} from '../data/geoparkRegion';

const terminal=geoPlaces.find(place=>place.id==='geoReturn')!;
const plateau=geoPlaces.find(place=>place.id==='geoMuster')!;
export function liftPosition(t:number) {
  return {x:terminal.x*(1-t)+plateau.x*t,y:5.5*Math.sin(Math.PI*t),z:terminal.z*(1-t)+plateau.z*t};
}

export function buildCliffLift(parent:THREE.Group) {
  const structure=new EnvironmentKit(parent);
  structure.root.name='jalur-lift';
  const rail=Array.from({length:41},(_,index)=>{
    const point=liftPosition(index/40);
    return new THREE.Vector3(point.x,point.y+3.06,point.z);
  });
  structure.shape(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rail),48,.065,6,false),'#3f5050',0,0,0);
  for(const stop of [terminal,plateau]) {
    for(const side of [-1,1]) {
      structure.cylinder(.095,3.25,'#395955',stop.x+side*1.42,1.63,stop.z);
      structure.cylinder(.15,.28,'#c69749',stop.x+side*1.42,3.24,stop.z);
    }
    structure.box(3.1,.2,.25,'#b57c36',stop.x,3.26,stop.z);
  }
  structure.finishTinted();
  const cabin=new EnvironmentKit(structure.root);
  cabin.root.name='lift-tebing';
  const bronze='#b57c36',steel='#364f50',wood='#c39561';
  cabin.box(2.3,.18,2.3,steel,0,-.11,0);
  for(let i=-4;i<=4;i++) cabin.box(.225,.045,2.14,wood,i*.24,-.016,0);
  for(const x of [-1,1]) {
    for(const z of [-1,1]) cabin.cylinder(.064,2.4,bronze,x,1.2,z);
    for(const y of [.35,.9]) cabin.box(.065,.07,2,steel,x,y,0);
    cabin.box(.1,.33,2.18,bronze,x,.17,0);
  }
  cabin.box(2.3,.12,2.35,steel,0,2.42,0);
  cabin.box(2.14,.08,2.17,bronze,0,2.52,0);
  for(const z of [-.36,.36]) {
    cabin.shape(new THREE.TorusGeometry(.24,.05,6,16),steel,0,2.85,z,1,1,1,0,Math.PI/2);
    cabin.cylinder(.045,.65,bronze,0,2.79,z);
  }
  cabin.finishTinted();
  cabin.root.visible=false;
  return {root:structure.root,cabin:cabin.root};
}
