import {it,expect} from 'vitest';
import {Box3,Vector3} from 'three';
import {createCharacter} from '../src/engine/character';
import {CharacterAnimator} from '../src/engine/characterAnimator';
import {NpcAnimator} from '../src/engine/npcAnimator';
import {movementConfig} from '../src/engine/movement';

it('a passing boot lifts while the stance boot is planted, including under low frame rates',()=>{
  for(const fps of [15,30,60])for(const speed of [movementConfig.walkSpeed,movementConfig.runSpeed]){
    const rig=createCharacter('explorerGirl'),anim=new CharacterAnimator(rig);
    const legs=rig.core.filter(o=>o.name.endsWith('leg-block'));
    let lift=0;
    for(let n=0;n<fps;n++){
      anim.update(1/fps,speed/fps);
      rig.root.updateMatrixWorld(true);
      const feet=legs.map(o=>new Box3().setFromObject(o).min.y);
      expect(Math.min(...feet)).toBeCloseTo(rig.dimensions.groundY,3);
      lift=Math.max(lift,Math.max(...feet)-rig.dimensions.groundY);
    }
    expect(lift).toBeGreaterThan(.032);
    const stride=anim.stride;
    for(let n=0;n<fps;n++)anim.update(1/fps,0);
    expect(anim.stride).toBe(stride);
    expect(rig.root.position).toEqual(new Vector3());
    expect(rig.leftLeg.hip.position.y).toBeCloseTo(1.35,5);
  }
});

it('leans into turns then settles and suppresses the lean for reduced motion',()=>{
  const animator=new CharacterAnimator(createCharacter('explorer'));
  for(let i=0;i<16;i++){animator.steer(.1,.02);animator.update(.02,.14);}
  expect(animator.rig.torso.rotation.z).toBeLessThan(-.035);
  animator.update(.02,.14,true);
  expect(animator.rig.torso.rotation.y).toBe(0);
  expect(animator.rig.torso.rotation.z).toBe(0);
});

it('keeps a lifted water sample upright and returns the tool after closing',()=>{
  const rig=createCharacter('explorer'),animator=new CharacterAnimator(rig);
  animator.setPose('sample');
  for(let i=0;i<50;i++)animator.update(1/60,0);
  expect(rig.tools.sample.visible).toBe(true);
  expect(rig.rightArm.shoulder.rotation.x).toBeLessThan(-1.18);
  expect(rig.rightArm.hand.rotation.x+rig.rightArm.shoulder.rotation.x).toBeCloseTo(0,4);
  animator.setPose('none');
  for(let i=0;i<60;i++)animator.update(1/60,0);
  expect(rig.tools.sample.visible).toBe(false);
});

it('a wave is finite, stays connected at the shoulder and cannot compete with a tool or vehicle',()=>{
  const rig=createCharacter('explorer'),animator=new CharacterAnimator(rig);
  const base=rig.rightArm.shoulder.position.x;
  animator.greet();
  for(let i=0;i<150;i++){
    animator.update(1/60,0);
    if(i===35)expect(rig.rightArm.shoulder.rotation.z).toBeGreaterThan(1.6);
    if(rig.rightArm.shoulder.rotation.z>1.6)expect(rig.rightArm.shoulder.position.x).toBeLessThan(.64);
  }
  expect(animator.greeting).toBe(false);
  expect(rig.rightArm.shoulder.position.x).toBe(base);
  animator.greet();animator.setPose('water');animator.update(.1,0);
  expect(animator.greeting).toBe(false);
  expect(rig.tools.wateringCan.visible).toBe(true);
  animator.setPose('none');animator.greet();animator.boating=true;animator.update(.1,0);
  expect(animator.greeting).toBe(false);
});

for(const kind of ['nara','wira','mira','ratri','sari','damar','lestari','bima','raka'] as const){
  it(kind+' looks up from work, replies once, turns to a speaker behind and stays at the anchor',()=>{
    const rig=createCharacter(kind,'citizen'),a=new NpcAnimator(rig,.5);
    const anchor=rig.root.position.set(2,0,-2).clone();
    a.follow(.1,0,6,false,false);
    expect(a.pose).not.toBe('none');
    a.reply();a.follow(.1,0,5,false,false);
    expect(a.waving).toBe(false);
    for(let i=0;i<7;i++)a.follow(.1,0,5,false,false);
    expect(a.waving).toBe(true);
    for(let i=0;i<17;i++)a.follow(.1,0,5,false,false);
    expect(a.greeting).toBe(false);
    for(let i=0;i<35;i++)a.follow(.1,0,-2,true,false);
    expect(a.pose).toBe('greet');
    expect(a.waving).toBe(false);
    expect(Math.abs(rig.root.rotation.y)).toBeCloseTo(Math.PI,3);
    expect(rig.root.position).toEqual(anchor);
    rig.root.traverse(n=>expect(n.userData.place).toBe('citizen'));
  });
}
