import {expect,it} from 'vitest';
import {Orb,along,contact,firstBarrier} from '../src/game/flight';
import {GardenDuel,gardenCourt} from '../src/game/gardenDuel';
import {Patrol,approach,patrols} from '../src/game/patrol';
import {walkable,type Point} from '../src/engine/navigation';
import {gardenNavigation} from '../src/data/regions';

const a={x:0,z:0},b={x:0,z:10},mid={x:0,z:5};
const area={...gardenNavigation,bounds:gardenCourt};
const noKit={gear:null,skill:null,extraTime:0};
function wait(b:GardenDuel|Patrol,p:Point,phase:GardenDuel['phase']|Patrol['phase'],fps=30){
  for(let i=0;i<fps*14&&b.phase!==phase;i++)b.step(1/fps,p);
  expect(b.phase).toBe(phase);
}
it('orders narrow barriers even for parallel, reversed and zero-length segments',()=>{
  const far={x:0,z:7,width:1,depth:.01},near={...far,z:2};
  expect(firstBarrier(a,b,[far,near],.1).index).toBe(1);
  expect(firstBarrier(b,a,[far,near],.1).index).toBe(0);
  expect(firstBarrier(near,near,[near],.1).fraction).toBe(0);
  expect(firstBarrier(a,a,[near],.1).fraction).toBe(Infinity);
  expect(firstBarrier(a,b,[{...near,x:1}],.1).index).toBe(-1);
  expect(contact(a,b,{x:-3,z:5},{x:3,z:5},.5)).toBeLessThan(.5);
  expect(contact(a,b,{x:3,z:5},{x:3,z:6},.5)).toBe(Infinity);
});
it('ends a projectile at the first impact, with no splash through a screen',()=>{
  const orb=new Orb(a,b,2),panel={x:0,z:9,width:1,depth:.04};
  orb.lock([panel]);
  expect(orb.advance(1,b,b)).toBe('cover');
  expect(orb.position.z).toBeCloseTo(8.72);
  expect(orb.advance(1,mid,mid)).toBe('cover');
  orb.lock([panel]);
  expect(orb.advance(.8,mid,mid)).toBe('hit');
  expect(orb.position.z).toBeLessThan(5);
});
it('allows high spores to fly over the explorer and resolves their landing',()=>{
  const orb=new Orb(a,b,2,true);
  orb.lock([]);
  for(let i=1;i<=60;i++)orb.advance(i/60,mid,mid);
  expect(orb.result).toBe('miss');
  orb.lock([]);
  const edge={x:1.95,z:10};
  expect(orb.advance(1,edge,edge)).toBe('hit');
});
for(const fps of [4,30,120]){
  it('A01 follows, locks, then hits a player crossing the line before landing at '+fps+' fps',()=>{
    const duel=new GardenDuel(area,noKit,1,false),p={x:0,z:2.45};
    wait(duel,p,'warn',fps);
    const origin={...duel.enemy},aim={...duel.aim};
    p.z=-.85;
    duel.step(1/fps,p);
    expect(duel.enemy).toEqual(origin);
    expect(duel.phase).toBe('warn');
    expect(duel.aim).toEqual(aim);
    wait(duel,p,'chase',fps);
    expect(duel.health).toBe(2);
    expect(duel.orb.position.z).toBeLessThan(p.z);
    expect(duel.orb.result).toBe('hit');
    wait(duel,p,'warn',fps);
    expect(duel.health).toBe(2);
    expect(duel.enemy.z).toBeLessThan(origin.z);
  });
  it('A01 uses cover both ways, drops it, flanks and recharges at '+fps+' fps',()=>{
    const duel=new GardenDuel(area,noKit,1,false),p={x:2.4,z:0};
    wait(duel,p,'warn',fps);
    expect(duel.enemy.x).toBeGreaterThan(1.5);
    expect(duel.protectedAim).toBe(true);
    expect(duel.fire(p)).toBe(true);
    wait(duel,p,'exposed',fps);
    expect(duel.pulseResult).toBe('blocked');
    expect(duel.armor).toBe(4);
    expect(duel.coverCount).toBe(1);
    expect(duel.health).toBe(3);
    expect(duel.fire(p)).toBe(true);
    wait(duel,p,'chase',fps);
    expect(duel.armor).toBe(2);
    expect(duel.flanking).toBe(true);
    expect(duel.screenActive(1)).toBe(false);
    wait(duel,p,'warn',fps);
    expect(duel.enemy.x).toBeLessThan(-1);
    expect(duel.protectedAim).toBe(false);
    wait(duel,p,'chase',fps);
    expect(duel.health).toBe(2);
    expect(duel.screenActive(1)).toBe(false);
    wait(duel,p,'warn',fps);
    wait(duel,p,'chase',fps);
    expect(duel.screenActive(1)).toBe(true);
    expect(duel.health).toBe(1);
  });
}
for(const region of ['town','workshop'] as const){
  it(region+' takes a detour after spotting the explorer and returns without clipping',()=>{
    const site=patrols[region],player=approach(region);
    const maze={bounds:{minX:-12,maxX:26,minZ:-15,maxZ:15},obstacles:[
      {x:site.x,z:site.z+2,width:3,depth:.4},
    ]};
    const patrol=new Patrol(region,maze);
    const sight={x:site.x+4,z:site.z};
    wait(patrol,sight,'chase');
    patrol.step(.05,player);
    expect(patrol.pursuing).toBe(true);
    let wide=false;
    for(let i=0;i<210&&patrol.phase==='chase';i++){
      patrol.step(1/30,player);
      expect(walkable(patrol.enemy,maze)).toBe(true);
      if(Math.abs(patrol.enemy.x-site.x)>1.9)wide=true;
    }
    expect(wide).toBe(true);
    expect(patrol.phase).toBe('warn');
    const far={x:site.x+10,z:site.z+4};
    wait(patrol,far,'return');
    for(let i=0;i<180&&patrol.phase==='return';i++){
      patrol.step(1/30,far);expect(walkable(patrol.enemy,maze)).toBe(true);
    }
    expect(patrol.phase).toBe('patrol');
    expect(patrol.enemy.x).toBeCloseTo(site.x,1);
    expect(patrol.enemy.z).toBeCloseTo(site.z,1);
  });
}

it('Drone Prisma hits a crossing explorer before the marked landing point',()=>{
  const duel=new Patrol('town',{bounds:{minX:-12,maxX:12,minZ:-12,maxZ:12},obstacles:[]});
  const player=approach('town');
  wait(duel,player,'warn');
  const target={...duel.aim};
  along(player,duel.enemy,duel.aim,.5);
  wait(duel,player,'exposed');
  expect(duel.aim).toEqual(target);
  expect(duel.defence).toBe('hit');
  expect(duel.orb.position.z).toBeLessThan(target.z-1.5);
  expect(duel.health).toBe(2);
});
it('a launched pulse keeps its original line and can miss a moving drone',()=>{
  const duel=new GardenDuel(area,noKit,1,false),player={x:0,z:0};
  wait(duel,player,'warn');
  player.x=-2.4;
  wait(duel,player,'exposed');
  wait(duel,player,'chase');
  player.x=0;
  expect(duel.fire(player)).toBe(true);
  const marked={...duel.enemy};
  for(let i=0;i<40;i++)duel.step(1/60,player);
  expect(duel.pulseTarget).toEqual(marked);
  expect(duel.pulseResult).toBe('miss');
  expect(duel.armor).toBe(4);
});
