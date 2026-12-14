import {expect,it} from 'vitest';
import {Scene} from 'three';
import {CanopyBoss,bossSteps,pad,padRadius,podRadius,guardian,startPoint,court,sweepEdge} from '../src/game/canopyBoss';
import {canopyBossView} from '../src/engine/canopyBossView';
import {walkable,type Point} from '../src/engine/navigation';
import {rimbaNavigation} from '../src/data/rimbaRegion';

function until(b:CanopyBoss,phase:CanopyBoss['phase'],p:Point=startPoint){
  for(let n=0;n<300&&b.phase!==phase;n++)b.tick(.05,p);
  expect(b.phase).toBe(phase);
}
it('keeps both fan pads and all legal positions on the Rimba deck before and after restoration',()=>{
  for(const open of [true,false]){
    const area=rimbaNavigation(open,false,open);
    for(let x=court.minX;x<=court.maxX;x+=.5)for(let z=court.minZ;z<=court.maxZ;z+=.5)
      expect(walkable({x,z},area)).toBe(true);
    for(const s of [-1,1])expect(walkable(pad(s),area)).toBe(true);
  }
});
it('locks the sweep at the warning and samples the physical position at impact',()=>{
  const b=new CanopyBoss('sweep');
  b.begin(startPoint);
  const edge={...startPoint,x:guardian.x-sweepEdge};
  expect(b.safe({...edge,x:edge.x+.01})).toBe(false);
  expect(b.safe({...edge,x:edge.x-.01})).toBe(true);
  until(b,'strike');
  expect(b.counter(startPoint)).toBe(false);
  until(b,'opening',pad(-1));expect(b.result).toBe('safe');
  expect(b.counter(pad(-1))).toBe(true);
  expect(b.counter(pad(-1))).toBe(false);
  until(b,'warning',pad(-1));expect(b.side).toBe(1);
});
it('allows one shield and requires the next attack to be dodged',()=>{
  const b=new CanopyBoss('sweep');
  expect(b.protect()).toBe(false);
  b.begin(startPoint);expect(b.protect()).toBe(true);expect(b.protect()).toBe(false);
  until(b,'opening');expect(b.result).toBe('blocked');expect(b.health).toBe(3);
  until(b,'warning');expect(b.protect()).toBe(false);
  until(b,'recover');expect(b.health).toBe(2);expect(b.counter(startPoint)).toBe(false);
  until(b,'warning');expect(b.canShield).toBe(true);
});
it('requires proximity to the active fan even with a shield',()=>{
  const b=new CanopyBoss('fans');b.begin(startPoint);b.protect();until(b,'opening');
  expect(b.counter(pad(1))).toBe(false);expect(b.counter(startPoint)).toBe(false);
  expect(b.counter({...b.fan,z:b.fan.z+padRadius+.05})).toBe(false);
  expect(b.counter(pad(-1))).toBe(true);
  until(b,'warning');expect(b.side).toBe(1);
});
it('leaves the capsule footprints fixed after the player moves',()=>{
  const b=new CanopyBoss('storm');b.begin(startPoint);until(b,'opening',pad(-1));
  b.counter(pad(-1));until(b,'warning');
  expect(b.pattern).toBe('pods');expect(b.pods).toHaveLength(3);
  const moved={...startPoint,z:startPoint.z-podRadius-.1};
  expect(b.safe(moved)).toBe(true);until(b,'strike',moved);
  expect(b.safe(startPoint)).toBe(false);until(b,'opening',moved);
  b.counter(moved);until(b,'won');expect(b.health).toBe(3);
});
it.each(bossSteps)('fails when idle in %s without losing other phases',step=>{
  const b=new CanopyBoss(step,true);
  b.begin(startPoint);const duration=b.duration;
  b.tick(0,startPoint);b.tick(NaN,startPoint);expect(b.progress).toBe(0);
  b.slow=false;expect(b.duration).toBeLessThan(duration);
  for(let i=0;i<600;i++)b.tick(.05,startPoint);
  expect(b.phase).toBe('lost');expect(b.health).toBe(0);expect(b.counter(startPoint)).toBe(false);
  expect(new CanopyBoss(step).health).toBe(3);
});
it('renders all attack patterns, reduced motion and cleanup without retaining scene objects',()=>{
  const scene=new Scene(),view=canopyBossView(scene);
  for(const step of bossSteps){
    const b=new CanopyBoss(step);b.begin(startPoint);
    for(let i=0;i<200&&b.phase!=='won';i++){
      const p=b.pattern==='pods'?{x:guardian.x,z:court.minZ}:pad(b.side);
      b.tick(.1,p);
      view.draw(b,p,.1,i%2===0);
      if(b.canCounter(p))b.counter(p);
    }
    expect(b.phase).toBe('won');
  }
  expect(scene.getObjectByName('penjaga-kanopi')).toBeDefined();
  view.dispose();expect(scene.children).toHaveLength(0);
});
