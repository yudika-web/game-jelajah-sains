import {expect,it} from 'vitest';
import {gardenNavigation} from '../src/data/regions';
import {walkable,type Point} from '../src/engine/navigation';
import {GardenDuel,gardenCourt} from '../src/game/gardenDuel';

const area={...gardenNavigation,bounds:gardenCourt};
const noKit={gear:null,skill:null,extraTime:0};
const idle={x:0,z:0};
function until(b:GardenDuel,p:Point,phase:GardenDuel['phase'],fps=30){
  for(let i=0;i<fps*10&&b.phase!==phase;i++)b.step(1/fps,p);
  expect(b.phase).toBe(phase);
}
it('keeps the dock, spawn and movement bounds on the actual garden path',()=>{
  for(let x=gardenCourt.minX;x<=gardenCourt.maxX;x+=.1)for(let z=gardenCourt.minZ;z<=gardenCourt.maxZ;z+=.1){
    if(!walkable({x,z},area))throw Error('Jalur terhalang '+x+', '+z);
  }
  const b=new GardenDuel(area,noKit,0,false);
  expect(b.fire(idle)).toBe(false);
  expect(b.interact({x:0,z:3})).toBe(false);
  expect(b.interact(idle)).toBe(true);
  expect(b.interact(idle)).toBe(false);
});
it('standing still loses even when spamming shield and pulse',()=>{
  const b=new GardenDuel(area,noKit,1,false);
  for(let n=0;n<1200&&!b.done;n++){
    b.protect();b.fire(idle);b.step(.05,idle);
  }
  expect(b.phase).toBe('lost');
  expect(b.health).toBe(0);
  expect(b.cores).toBe(3);
  expect(b.armor).toBe(1);
  expect(b.dodged).toBe(0);
  expect(b.fire(idle)).toBe(false);
});
it('tests the position at impact, even if the player returned after a dash',()=>{
  const b=new GardenDuel(area,noKit,1,false),p={x:0,z:1};
  until(b,p,'warn');
  expect(b.evade({x:-1,z:0},p)).toBe(true);
  expect(b.evade({x:1,z:0},p)).toBe(false);
  b.step(.22,p);
  expect(p.x).toBeCloseTo(-2.4);
  expect(b.aim).toEqual({x:0,z:1});
  p.x=0;until(b,p,'chase');
  expect(b.health).toBe(2);
  expect(b.defence).toBe('hit');
});
it('sweeps dodges against obstacles and ignores suspended-tab time',()=>{
  const b=new GardenDuel({...area,obstacles:[{x:1.5,z:0,width:.1,depth:3}]},noKit,1,false),p={x:0,z:0};
  b.evade(idle,p);
  for(const bad of [-1,0,.26,Infinity,NaN])b.step(bad,p);
  expect(b.time).toBe(0);
  b.step(.25,p);
  expect(p.x).toBeGreaterThan(0);expect(p.x).toBeLessThan(1.5);
  expect(walkable(p,b.area)).toBe(true);
});
for(const fps of [4,30,120])it('supports movement, aimed pulses and return to the dock at '+fps+' fps',()=>{
  const b=new GardenDuel(area,noKit,0,false),p={x:0,z:0};
  b.interact(p);
  for(let i=0;i<3;i++){
    until(b,p,'warn',fps);
    expect(b.fire(p)).toBe(true);
    expect(b.evade(idle,p)).toBe(true);
    expect(b.fire(p)).toBe(false);
    until(b,p,'exposed',fps);
    // The second volley starts behind the right screen and is intercepted both ways.
    const armor=i===1?4:3;
    expect(b.pulseResult).toBe(i===1?'blocked':'hit');
    expect(b.armor).toBe(armor);
    expect(b.fire(p)).toBe(true);
    expect(b.armor).toBe(armor);
    for(let j=0;j<fps;j++)b.step(1/fps,p);
    expect(b.armor).toBe(armor-2);
    expect(b.fire(p)).toBe(true);
    until(b,p,i<2?'chase':'repair',fps);
    expect(b.cores).toBe(2-i);
  }
  expect(b.dodged).toBe(3);
  expect(b.health).toBe(3);
  expect(b.interact(p)).toBe(false);
  expect(b.interact(idle)).toBe(true);
  expect(b.phase).toBe('won');
});
it('restores old checkpoints and keeps a completed replay playable',()=>{
  const resume=new GardenDuel(area,noKit,2,true);
  expect(resume.cores).toBe(2);
  until(resume,idle,'warn');
  expect(resume.duration).toBeGreaterThan(3);
  const replay=new GardenDuel(area,noKit,3,false);
  expect(replay.phase).toBe('dock');expect(replay.cores).toBe(3);
});
