import {it,expect,vi} from 'vitest';
import * as THREE from 'three';
import {FramePacing, ResolutionSampler} from '../src/engine/framePacing';
import {finishScenery} from '../src/engine/staticScenery';
import {buildHinterland} from '../src/engine/landscape';
import {disposeRegion} from '../src/engine/disposeRegion';
import {configureFieldShadows} from '../src/engine/daylight';
import {movementDelta,MovementController} from '../src/engine/movement';

it('paces 60, 90, 120 and 144 Hz displays without changing distance travelled',()=>{
  const distances:number[]=[];
  for(const hz of [60,90,120,144]) for(const limited of [false,true]){
    const gate=new FramePacing(),controller=new MovementController(),position={x:0,z:0};
    let frames=0,last=0;
    for(let i=0;i<=hz*2;i++) {
      const now=i*1000/hz;
      if(!gate.accept(now,limited)) continue;
      controller.step(position,{x:1,z:0},0,false,[],movementDelta((now-last)/1000),
        {bounds:{minX:-20,maxX:20,minZ:-20,maxZ:20},obstacles:[]});
      last=now;frames++;
    }
    expect(frames).toBe(1+(limited?60:2*hz));
    distances.push(position.x);
    expect(gate.accept(10000,true)).toBe(true);
    expect(gate.accept(10001,true)).toBe(false);
    expect(gate.accept(10002,false)).toBe(true);
  }
  expect(distances[0]).toBeGreaterThan(9);
  expect(Math.max(...distances)-Math.min(...distances)).toBeLessThan(.05);
});

it('only adapts to sustained load, recovers when capped and stays within the scale budget',()=>{
  const sampler=new ResolutionSampler();
  let scale=1;
  function run(frames:number,dt:number,limited=false){
    for(let i=0;i<frames;i++) scale=sampler.step(dt,scale,true,limited);
    return scale;
  }
  expect(run(1,.7)).toBe(1);
  expect(run(1,20)).toBe(1);
  expect(run(300,.05)).toBe(.55);
  sampler.reset();
  expect(run(200,1/30)).toBe(.55);
  expect(run(500,1/30,true)).toBe(1);
});

it('packs indexed and flat shapes together with the original triangle winding, color and normals',()=>{
  const root=new THREE.Group(),cube=new THREE.BoxGeometry(),rock=new THREE.IcosahedronGeometry(1,0);
  const source=[cube,rock],spies=source.map(g=>vi.spyOn(g,'dispose'));
  const batches=new Map([['#124569',[cube]],['#fbd3ab',[rock]]]);
  finishScenery(root,batches,'test');
  expect(batches.size).toBe(0);
  expect(root.children).toHaveLength(1);
  const g=(root.children[0] as THREE.Mesh).geometry;
  expect(g.getAttribute('uv')).toBeUndefined();
  expect(g.index!.array).toBeInstanceOf(Uint16Array);
  let at=0;
  for(const part of source){
    const expected=new THREE.Color(part===cube?'#124569':'#fbd3ab');
    for(let i=0;i<(part.index?.count??part.attributes.position.count);i++){
      const vertex=part.index?.getX(i)??i,packed=g.index!.getX(at++);
      for(const axis of ['getX','getY','getZ'] as const){
        expect(g.attributes.position[axis](packed)).toBe(part.attributes.position[axis](vertex));
        expect(g.attributes.normal[axis](packed)).toBeCloseTo(part.attributes.normal[axis](vertex),4);
      }
      expect(new THREE.Color().fromBufferAttribute(g.attributes.color,packed).getHex()).toBe(expected.getHex());
    }
  }
  expect(at).toBe(g.index!.count);
  for(const spy of spies)expect(spy).toHaveBeenCalledTimes(1);
  disposeRegion(root);
});

it('keeps distant trees lazy and reusable, and releases instance buffers and shadow maps',()=>{
  const root=new THREE.Group(),show=buildHinterland(root,'town');
  show(false);
  expect(root.getObjectByName('horizon-grove')).toBeUndefined();
  show(true);
  const grove=root.getObjectByName('horizon-grove')!;
  expect(grove).toBeDefined();
  show(false);show(true);
  expect(root.getObjectByName('horizon-grove')).toBe(grove);
  const flowers=new THREE.InstancedMesh(new THREE.BoxGeometry(),new THREE.MeshLambertMaterial(),1);
  root.add(flowers);
  const release=vi.spyOn(flowers,'dispose');
  disposeRegion(root);
  expect(release).toHaveBeenCalledOnce();
  const scene=new THREE.Scene(),sun=new THREE.DirectionalLight();
  scene.add(sun);
  sun.shadow.map=new THREE.WebGLRenderTarget(64,64);
  const dispose=vi.spyOn(sun.shadow.map,'dispose');
  const renderer={shadowMap:{}} as THREE.WebGLRenderer;
  configureFieldShadows(renderer,scene,new THREE.Group(),'town',true);
  expect(dispose).toHaveBeenCalledOnce();
  expect(sun.shadow.map).toBeNull();
});
