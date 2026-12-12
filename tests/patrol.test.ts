import {expect,it,vi} from 'vitest';
import * as THREE from 'three';
import {approach,Patrol,patrols,distance,type PatrolRegion} from '../src/game/patrol';
import {regions} from '../src/data/regions';
import {findPath,walkable,type Point} from '../src/engine/navigation';
import {patrolView} from '../src/engine/patrolView';
import {initialGame,importBackup,makeBackup} from '../src/game/gameState';
import {parseFieldNotes} from '../src/game/fieldNotes';

function until(b:Patrol,p:Point,phase:Patrol['phase'],fps=30){
  for(let n=0;n<fps*16&&b.phase!==phase;n++)b.step(1/fps,p);
  expect(b.phase).toBe(phase);
}
for(const region of Object.keys(patrols) as PatrolRegion[]){
  const {navigation,spawn}=regions[region];
  it(region+' has a real entry route, detection, retreat and no contact through walls',()=>{
    const b=new Patrol(region,navigation);
    expect(findPath(spawn,approach(region),navigation).length).toBeGreaterThan(0);
    const far={x:50,z:50};
    for(let i=0;i<25;i++)b.step(.1,far);
    expect(b.phase).toBe('patrol');
    if(region!=='garden')expect(distance(b.enemy,b.site)).toBeGreaterThan(0);
    until(b,approach(region),'chase');
    b.step(.1,far);expect(b.phase).toBe('return');
    until(b,far,'patrol');
    const wall=new Patrol(region,{...navigation,obstacles:[...navigation.obstacles,{x:b.site.x,z:b.site.z+2,width:6,depth:.3}]});
    for(let i=0;i<40;i++)wall.step(.1,approach(region));
    expect(wall.phase).toBe('patrol');
  });
  it(region+' supports a full shield and counter sequence at different frame rates',()=>{
    for(const fps of [5,15,60]){
      const b=new Patrol(region,navigation),p=approach(region);
      expect(b.counter()).toBe(false);
      for(let i=0;i<3;i++){
        until(b,p,'warn',fps);
        expect(b.protect()).toBe(true);expect(b.protect()).toBe(false);
        expect(b.counter()).toBe(false);
        until(b,p,'strike',fps);
        until(b,p,'exposed',fps);
        expect(b.defence).toBe('shield');expect(b.health).toBe(3);
        expect(b.counter()).toBe(true);expect(b.counter()).toBe(false);
        expect(b.cores).toBe(2-i);
      }
      expect(b.phase).toBe('won');expect(b.blocked).toBe(3);
    }
  });
  it(region+' locks the warning, permits a sidestep and suspends on long gaps',()=>{
    const b=new Patrol(region,navigation,true),p=approach(region);
    until(b,p,'warn');
    expect(b.duration).toBeGreaterThan(3);
    const state=JSON.stringify(b);
    for(const dt of [NaN,0,-1,1,Infinity])b.step(dt,p);
    expect(JSON.stringify(b)).toBe(state);
    const side={...p,x:p.x-2.4};
    expect(walkable(side,navigation)).toBe(true);
    until(b,side,'exposed');
    expect(b.aim).toEqual(p);expect(b.defence).toBe('dodge');
    expect(b.canPulse).toBe(true);
    b.step(.1,{x:50,z:50});expect(b.counter()).toBe(false);
  });
  it(region+' loses only once and frees its 3D resources',()=>{
    const scene=new THREE.Scene(),p=approach(region);
    const b=new Patrol(region,navigation),view=patrolView(scene,b);
    const meshes:THREE.Mesh[]=[];
    scene.traverse(o=>{if(o instanceof THREE.Mesh)meshes.push(o);});
    expect(meshes.length).toBeGreaterThan(10);
    const spies=[...new Set(meshes.map(m=>m.geometry))].map(g=>vi.spyOn(g,'dispose'));
    for(let i=0;i<350&&!b.done;i++){
      b.step(.1,p);view.draw(p,i%2===0);
      expect(walkable(b.enemy,navigation)).toBe(true);
    }
    expect(b.phase).toBe('lost');
    expect(b.health).toBe(0);expect(b.protect()).toBe(false);
    view.dispose();expect(scene.children).toEqual([]);
    for(const s of spies)expect(s).toHaveBeenCalledTimes(1);
  });
}
it('validates optional first clears without changing old saves, missions or XP',()=>{
  const g=initialGame(),prior=makeBackup(g);
  expect(importBackup(prior,g).game.fieldNotes).toEqual(g.fieldNotes);
  g.fieldNotes.patrols=['town','garden'];
  const save=makeBackup(g),restored=importBackup(save,initialGame()).game;
  expect(restored.fieldNotes.patrols).toEqual(['town','garden']);
  expect(save.missions).toEqual(prior.missions);expect(save.expedition).toEqual(prior.expedition);
  for(const patrols of [['town','town'],['space'],['constructor'],[{}],'garden',null])
    expect(()=>parseFieldNotes({...g.fieldNotes,patrols})).toThrow();
});
