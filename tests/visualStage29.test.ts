import * as THREE from 'three';
import {expect,it} from 'vitest';
import {addTownInstrument} from '../src/engine/townInstruments';
import {addRegionalDetails} from '../src/engine/regionalDetails';
import {addLighthouse} from '../src/engine/lighthouseModel';
import {EnvironmentKit} from '../src/engine/environmentKit';
import {FollowCamera} from '../src/engine/cameraController';
import {spaceCameraBoxes} from '../src/engine/spaceStation';
import {regions} from '../src/data/regions';
import type {RegionId} from '../src/game/gameState';

for(const id of ['cellScope','sampleA','sampleB'] as const){
  it(id+' fits its table and can be picked as a single instrument',()=>{
    const model=addTownInstrument(new THREE.Group(),id,.95);
    const bounds=new THREE.Box3().setFromObject(model);
    expect(bounds.min.y).toBeCloseTo(.95);
    expect(bounds.min.x).toBeGreaterThan(-.66);
    expect(bounds.max.x).toBeLessThan(.66);
    expect(Math.max(-bounds.min.z,bounds.max.z)).toBeLessThan(.30);
    const ray=new THREE.Raycaster(new THREE.Vector3(0,1.18,2),new THREE.Vector3(0,0,-1));
    expect(ray.intersectObject(model)[0]?.object.userData.place).toBe(id);
    expect(model.children.filter(o=>o instanceof THREE.Mesh)).toHaveLength(1);
  });
}

it('keeps the mission beacon switch on the lens and light only',()=>{
  const root=new THREE.Group();
  const {glow,lens,setBeacon}=addLighthouse(root);
  root.traverse(n=>{if(n instanceof THREE.Mesh)expect(n.userData.place).toBe('lighthouseStation');});
  for(const lit of [false,true,false]){
    setBeacon(lit);
    expect(glow.visible).toBe(lit);
    expect(lens.material.color.getHexString()).toBe(lit?'ffda79':'6b8791');
  }
});

it('places the orbit camera in front of the inner airlock when facing it',()=>{
  const camera=new THREE.PerspectiveCamera(48,1,.1,110);
  const follow=new FollowCamera(camera,spaceCameraBoxes());
  const {x,z}=regions.space.spawn;
  follow.resize(390,844);
  follow.update(new THREE.Vector3(x,0,z),.016,true,true);
  expect(camera.position.z).toBeLessThan(18.8);
  expect(follow.safeDistance).toBeGreaterThan(1.5);
});

it('limits added static details to one opaque batch per region',()=>{
  for(const id of Object.keys(regions) as RegionId[]){
    const k=new EnvironmentKit(new THREE.Group());
    addRegionalDetails(k,id);
    k.finish();
    const meshes=k.root.children.filter(o=>o instanceof THREE.Mesh);
    expect(meshes,id).toHaveLength(1);
    expect(meshes[0].material.transparent,id).toBe(false);
    expect(meshes[0].geometry.attributes.position.count,id).toBeLessThan(2400);
  }
});
