import {expect,it,vi} from 'vitest';
import {Scene,InstancedMesh} from 'three';
import {gardenNavigation,regions} from '../src/data/regions';
import {createCharacter} from '../src/engine/character';
import {CharacterAnimator} from '../src/engine/characterAnimator';
import {playerPose} from '../src/engine/combatMotion';
import {patrolView} from '../src/engine/patrolView';
import {GardenDuel,gardenCourt} from '../src/game/gardenDuel';
import {Patrol,approach} from '../src/game/patrol';

function encounter(checkpoint=1){
  const battle=new GardenDuel({...gardenNavigation,bounds:gardenCourt},{gear:null,skill:null,extraTime:0},checkpoint,false);
  const scene=new Scene(),p={x:0,z:1},view=patrolView(scene,battle);
  function advance(seconds:number){
    for(let i=0;i<Math.round(seconds*120);i++)battle.step(1/120,p);
    return view.draw(p,false);
  }
  function until(phase:GardenDuel['phase']){
    for(let i=0;i<240&&battle.phase!==phase;i++)battle.step(1/30,p);
    expect(battle.phase).toBe(phase);
    view.draw(p,false);
  }
  return {battle,scene,view,p,advance,until};
}

for(const kind of ['explorer','explorerGirl'] as const){
  it(kind+' uses distinct grounded poses, then releases all combat joints',()=>{
    const rig=createCharacter(kind),anim=new CharacterAnimator(rig);
    rig.root.position.set(1,0,2);
    const poses=new Set<string>();
    for(const action of ['ready','dash','guard','pulse','hit','recover','spent'] as CombatPose['action'][]){
      anim.combatPose=action==='dash'?{action,strength:1,dx:1,dz:0}:{action,strength:1};
      for(let i=0;i<30;i++)anim.update(1/30,0);
      poses.add([rig.torso.rotation.x,rig.torso.rotation.y,rig.rightArm.shoulder.rotation.z].map(n=>n.toFixed(1)).join('/'));
      expect(rig.root.position.toArray()).toEqual([1,0,2]);
      expect(rig.visual.position.y).toBeGreaterThanOrEqual(rig.dimensions.visualY);
    }
    expect(poses.size).toBe(7);
    anim.combatPose=null;
    for(let i=0;i<30;i++)anim.update(1/30,0,true);
    expect(rig.rightArm.shoulder.rotation.x).toBeCloseTo(0);
    expect(rig.torso.rotation.x).toBe(0);
    expect(rig.visual.position.y).toBe(rig.dimensions.visualY);
  });
}

it('plays the dash along the travelled path and disables the wake in reduced motion',()=>{
  const {battle,p,advance,view,scene}=encounter();
  battle.evade({x:-1,z:0},p);
  expect(advance(.1)).toMatchObject({action:'dash',dx:-1});
  const wake=scene.getObjectByName('dash-wake')!;
  expect(wake.visible).toBe(true);
  expect(wake.scale.z).toBeCloseTo(Math.abs(p.x));
  view.draw(p,true);
  expect(wake.visible).toBe(false);
  advance(.4);
  expect(wake.visible).toBe(false);
  view.dispose();
});
it('reacts to damage, recovers, then slumps at zero hearts without changing the outcome',()=>{
  const {battle,until,advance}=encounter();
  until('warn');until('chase');
  expect(advance(.1)?.action).toBe('hit');
  expect(advance(.44)?.action).toBe('recover');
  expect(advance(.4)?.action).toBe('ready');
  until('lost');
  expect(playerPose(battle,.6)).toMatchObject({action:'spent',strength:1});
  expect(battle.health).toBe(0);
});
it('reacts only on contact, keeps the falling drone briefly, and disposes all instance buffers',()=>{
  const {battle,p,view,scene,advance,until}=encounter(2);
  const a=scene.getObjectByName('opponent-A')!,b=scene.getObjectByName('opponent-B')!;
  const sparks=a.getObjectByName('energy-sparks')!;
  const buffers:InstancedMesh[]=[];
  scene.traverse(o=>{if(o instanceof InstancedMesh)buffers.push(o);});
  const release=buffers.map(mesh=>vi.spyOn(mesh,'dispose'));
  until('warn');
  battle.evade({x:1,z:0},p);until('exposed');
  battle.fire(p);battle.select('B');
  expect(advance(.12)?.action).toBe('pulse');
  expect(sparks.visible).toBe(false);
  advance(.38);
  expect(sparks.visible).toBe(true);
  expect(b.getObjectByName('energy-sparks')!.visible).toBe(false);
  advance(.12);
  battle.select('A');battle.fire(p);until('chase');
  expect(battle.lead).toBe('B');
  expect(battle.lastImpact).toMatchObject({id:'A',retired:true});
  advance(.30);
  expect(a.visible).toBe(true);
  expect(a.getObjectByName('patrol-drone')!.position.y).toBeLessThan(1.9);
  expect(b.visible).toBe(true);
  view.draw(p,true);expect(a.visible).toBe(false);
  advance(.57);expect(a.visible).toBe(false);
  view.dispose();
  expect(scene.children).toHaveLength(0);
  expect(release.length).toBeGreaterThan(0);
  for(const spy of release)expect(spy).toHaveBeenCalledOnce();
});
it('does not jolt a drone when the pulse hits a screen',()=>{
  const {battle,p,advance,until}=encounter();
  p.x=2.4;
  until('warn');battle.fire(p);advance(.5);
  expect(battle.pulseResult).toBe('blocked');
  expect(battle.lastImpact).toBeNull();
});
for(const region of ['town','garden','workshop'] as const){
  it(region+' shows a windup, hit and shutdown without altering combat state',()=>{
    const fight=new Patrol(region,regions[region].navigation);
    const scene=new Scene(),view=patrolView(scene,fight),p=approach(region);
    const body=scene.getObjectByName('patrol-'+fight.site.kind)!;
    const iris=scene.getObjectByName('core-iris')!;
    for(let i=0;i<400&&!fight.done;i++){
      fight.step(.1,p);
      view.draw(p,false);
      if(fight.phase==='warn'){
        expect(iris.visible).toBe(true);
        fight.protect();
      }
      if(fight.canPulse)fight.counter();
    }
    expect(fight.phase).toBe('won');
    fight.step(.25,p);fight.step(.25,p);
    const before=JSON.stringify(fight);
    view.draw(p,false,.12);
    expect(scene.getObjectByName('energy-sparks')!.visible).toBe(true);
    view.draw(p,false,.65);
    expect(Math.abs(body.rotation.x)+Math.abs(body.rotation.z)).toBeGreaterThan(.1);
    view.draw(p,true,.65);
    expect(body.rotation.x).toBe(0);
    expect(scene.getObjectByName('energy-sparks')!.visible).toBe(false);
    expect(JSON.stringify(fight)).toBe(before);
    view.dispose();
  });
}
it('banks toward the dash in world space even when facing a target behind the avatar',()=>{
  const rig=createCharacter('explorer'),anim=new CharacterAnimator(rig);
  anim.combatPose={action:'dash',strength:1,dx:1,dz:0};
  for(const yaw of [0,Math.PI]){
    rig.root.rotation.y=yaw;
    anim.update(1/30,0);
    expect(rig.torso.rotation.z*Math.cos(yaw)).toBeLessThan(0);
  }
});
it('shows no hit effect if an Atlas patrol simply returns after losing sight',()=>{
  const fight=new Patrol('town',regions.town.navigation);
  const scene=new Scene(),view=patrolView(scene,fight),p=approach('town');
  fight.step(.1,p);
  for(let i=0;i<7;i++)fight.step(.1,{x:50,z:50});
  expect(fight.phase).toBe('return');
  view.draw(p,false);
  expect(scene.getObjectByName('energy-sparks')!.visible).toBe(false);
  view.dispose();
});
