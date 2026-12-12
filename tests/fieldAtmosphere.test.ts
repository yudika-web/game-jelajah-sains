import {afterEach,expect,it,vi} from 'vitest';
import * as THREE from 'three';
import {Climate} from '../src/game/climate';
import {buildRegionalEnvironment} from '../src/engine/regionalEnvironment';
import {FieldAtmosphere} from '../src/engine/fieldAtmosphere';
import {configureEnvironment,environmentStyle} from '../src/engine/environmentStyle';
import {disposeRegion} from '../src/engine/disposeRegion';

afterEach(()=>vi.restoreAllMocks());
function setup(){
  const map=new THREE.Texture();
  vi.spyOn(THREE.TextureLoader.prototype,'load').mockReturnValue(map);
  const scene=new THREE.Scene(),root=new THREE.Group(),camera=new THREE.PerspectiveCamera();
  configureEnvironment({setPixelRatio:vi.fn()} as unknown as THREE.WebGLRenderer,scene,1);
  const view=new FieldAtmosphere(scene,root,'town');
  const sun=scene.children.find(n=>n instanceof THREE.DirectionalLight)!;
  const rain=root.getObjectByName('field-rain') as THREE.LineSegments;
  const glow=root.getObjectByName('lantern-glow')!;
  const clock=new Climate({time:'night',weather:'rain'});
  return {map,scene,root,camera,view,sun,rain,glow,clock};
}
it('keeps the field readable and leaves the water fog to the diving camera',()=>{
  const {view,camera,scene,sun,clock,rain,glow}=setup();
  view.frame(clock,camera,640,false,false,false,false);
  expect(rain.visible&&glow.visible).toBe(true);
  expect(sun.intensity).toBeLessThan(environmentStyle.sun.intensity);
  const full=rain.geometry.drawRange.count;
  view.frame(clock,camera,640,true,false,false,false);
  expect(rain.geometry.drawRange.count).toBeLessThan(full);
  view.frame(clock,camera,640,true,true,false,false);
  expect(rain.visible).toBe(false);
  expect(glow.visible).toBe(true);
  view.frame(clock,camera,640,false,false,false,true);
  expect(sun.intensity).toBe(environmentStyle.sun.intensity);
  expect(rain.visible||glow.visible).toBe(false);
  expect(view.sky.visible).toBe(true);
  const fog=scene.fog as THREE.Fog;
  fog.near=4;fog.far=24;fog.color.set('#448f9e');
  view.frame(clock,camera,640,false,false,true,false);
  expect([fog.near,fog.far,fog.color.getHexString()]).toEqual([4,24,'448f9e']);
  expect(rain.visible||glow.visible||view.sky.visible).toBe(false);
});
it('returns to daylight and releases every region-owned weather effect on departure',()=>{
  const {view,clock,camera,sun,map,rain,root,glow}=setup();
  const disposals=[map,rain.geometry,glow.children[0] as THREE.InstancedMesh].map(obj=>vi.spyOn(obj,'dispose'));
  view.frame(clock,camera,540,false,false,false,false);
  disposeRegion(root);
  view.resetLight();
  expect(sun.color.getHexString()).toBe(environmentStyle.sun.color.slice(1));
  for(const spy of disposals)expect(spy).toHaveBeenCalledTimes(1);
});
it('both school clock faces match the chosen hour and skip redundant uploads',()=>{
  const root=new THREE.Group(),town=buildRegionalEnvironment(root,'town');
  const hands=root.getObjectByName('school-clock-hands') as THREE.InstancedMesh;
  const point=(i:number)=>{
    const m=new THREE.Matrix4();hands.getMatrixAt(i,m);
    return new THREE.Vector3(0,1,0).applyMatrix4(m);
  };
  town.showTime!(18);
  expect(point(0).y).toBeCloseTo(-.3);
  expect(point(1).y).toBeCloseTo(.44);
  const version=hands.instanceMatrix.version;
  town.showTime!(18.001);
  expect(hands.instanceMatrix.version).toBe(version);
  town.showTime!(22.25);
  expect(point(0).x).toBeLessThan(0);
  expect(point(1).x).toBeCloseTo(.44);
  expect(point(2).x).toBeCloseTo(-point(0).x);
  expect(point(3).x).toBeCloseTo(-.44);
  disposeRegion(root);
});
