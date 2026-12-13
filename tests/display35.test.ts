import {expect,it,vi,afterEach} from 'vitest';
import {Box3,PerspectiveCamera,Vector3} from 'three';
import {FollowCamera,stepCamera,distances} from '../src/engine/cameraController';
import {renderRatio} from '../src/engine/screenResolution';
import {loadPreferences,savePreferences} from '../src/game/preferences';

afterEach(()=>vi.unstubAllGlobals());

it('separates density from scene detail on a high-density phone in either orientation',()=>{
  for(const [w,h] of [[390,844],[844,390]])for(const light of [false,true]){
    expect(renderRatio('auto',3,w,h,true,light)).toBe(2);
    expect(renderRatio('auto',3,w,h,true,light,.55)).toBe(1.5);
    expect(renderRatio('hd',3,w,h,true,light,.55)).toBe(3);
    expect(renderRatio('economy',3,w,h,true,light)).toBe(1);
  }
});

it('respects device density, low-resolution screens and the HD pixel budget',()=>{
  expect(renderRatio('auto',2,1400,810,false,false)).toBe(1.5);
  expect(renderRatio('auto',2,1400,810,false,true)).toBe(1);
  expect(renderRatio('hd',3,1920,1080,false,false)**2*1920*1080).toBeCloseTo(3e6);
  for(const mode of ['auto','hd','economy'] as const){
    expect(renderRatio(mode,.8,360,670,true,true)).toBe(.8);
    expect(renderRatio(mode,NaN,390,844,true,true)).toBe(1);
  }
});

it('reads legacy settings and stores zoom independently of mission data',()=>{
  let raw=JSON.stringify({cameraDistance:'far',reducedMotion:true,lowQuality:true});
  vi.stubGlobal('localStorage',{getItem:()=>raw,setItem:(k:string,v:string)=>{expect(k).toBe('jelajah-sains.preferences.v1');raw=v;}});
  const before=loadPreferences(false,true);
  expect(before).toMatchObject({resolution:'auto',cameraDistance:'far',reducedMotion:true});
  expect(savePreferences({...before,cameraDistance:'panorama',resolution:'hd'})).toBe(true);
  expect(loadPreferences(false,true)).toMatchObject({cameraDistance:'panorama',resolution:'hd',lowQuality:true});
  raw=JSON.stringify({...before,resolution:'illegal'});
  expect(loadPreferences(false).resolution).toBe('auto');
});

it('zooms monotonically through five views without changing the manual orbit',()=>{
  const cam=new PerspectiveCamera(48,1,.1,110);
  const follow=new FollowCamera(cam,[]);
  follow.resize(390,844);
  follow.distance='near';
  const pos=new Vector3(),above=new Vector3(0,1.4,0);
  let previous=0;
  for(const d of distances){
    expect(follow.distance).toBe(d);
    follow.update(pos,.016,true);
    expect(cam.position.distanceTo(above)).toBeGreaterThan(previous);
    previous=cam.position.distanceTo(above);
    expect(follow.pitch).toBe(.46);
    follow.distance=stepCamera(follow.distance,1);
  }
  expect(follow.distance).toBe('panorama');
  expect(stepCamera('near',-1)).toBe('near');
  expect(stepCamera('wide',-1)).toBe('far');
});

it('temporarily reframes conversations, experiments and special travel, then restores panorama',()=>{
  const follow=new FollowCamera(new PerspectiveCamera(48,1,.1,110),[]);
  follow.distance='panorama';follow.resize(844,390);
  const update=()=>{follow.update(new Vector3(),.1,true);return follow.safeDistance;};
  expect(update()).toBe(24);
  follow.conversation=true;expect(update()).toBe(10.8);
  follow.conversation=false;follow.inspectionWidth=3;expect(update()).toBe(10.8);
  follow.inspectionWidth=0;follow.exploration=false;expect(update()).toBe(10.8);
  follow.exploration=true;expect(update()).toBe(24);
});

it('does not move the panoramic camera through a wall',()=>{
  const wall=new Box3(new Vector3(-12,-1,5),new Vector3(12,26,7));
  const camera=new PerspectiveCamera(48,1,.1,110),follow=new FollowCamera(camera,[wall]);
  follow.resize(390,844);follow.distance='panorama';follow.yaw=0;
  follow.update(new Vector3(),.016,true,true);
  expect(camera.position.z).toBeLessThan(5);
  expect(follow.safeDistance).toBeLessThan(24);
});
