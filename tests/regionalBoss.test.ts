import {expect,it} from 'vitest';
import {attack,bossIds,bossXP,clearance,field,mergeRecord,newRecord,parseRecord,RegionalDuel} from '../src/game/regionalBoss';
import {initialGame,makeBackup,importBackup} from '../src/game/gameState';
import {explorerStats,parseExpedition} from '../src/game/trainingArena';

const idle={x:0,z:0};
function until(b:RegionalDuel,beat:RegionalDuel['beat'],dt=.05){
  for(let i=0;i<220&&b.beat!==beat&&!b.done;i++)b.advance(dt,idle);
  expect(b.beat,b.id+' '+b.phase).toBe(beat);
}
it('keeps an escape open at the walls, corners and interior, in all nine patterns',()=>{
  for(const id of bossIds)for(const phase of [1,2,3]){
    for(let i=0;i<=10;i++)for(let j=0;j<=8;j++){
      const p={x:field.minX+(field.maxX-field.minX)*i/10,z:field.minZ+(field.maxZ-field.minZ)*j/8};
      const zones=attack(id,phase,p,0);
      expect(clearance(p,zones)).toBeLessThan(0);
      const b=new RegionalDuel(id,phase,'challenge');
      b.pos=p;until(b,'warn',.2);
      expect(b.dash(idle)).toBe(true);
      expect(b.dash(idle)).toBe(false);
      expect(clearance(b.dashEnd,zones),JSON.stringify({id,phase,p})).toBeGreaterThan(.25);
      until(b,'exposed',.2);expect(b.health).toBe(3);
    }
  }
});
it('permits walking to safety without dash and counters only once per opening',()=>{
  for(const id of bossIds)for(const phase of [1,2,3]){
    const b=new RegionalDuel(id,phase,'normal');
    for(const target of [{x:-3.1,z:1},{x:0,z:3.45}]){
      until(b,'warn');expect(b.shoot()).toBe(false);
      b.target=target;until(b,'exposed');
      expect(b.shoot()).toBe(true);expect(b.shoot()).toBe(false);
    }
    until(b,'clear');expect(b.health).toBe(3);expect(b.cores).toBe(0);
  }
});
it('loses when standing still, ignores background gaps and never awards missed counters',()=>{
  for(const id of bossIds){
    const b=new RegionalDuel(id,3,'normal');
    b.advance(8,idle);expect(b.age).toBe(0);
    until(b,'warn');b.dash(idle);until(b,'exposed');until(b,'approach');
    expect(b.cores).toBe(2);until(b,'lost',.2);expect(b.health).toBe(0);
    expect(b.shoot()).toBe(false);
  }
});
it('supports relaxed warnings and persistent loadout bonuses',()=>{
  const b=new RegionalDuel('manta',3,'relaxed',{gear:'aurora',skill:'alert',extraTime:.3});
  until(b,'warn');expect(b.duration).toBeCloseTo(4.45);
  until(b,'exposed');expect(b.health).toBe(3);expect(b.duration).toBeCloseTo(4.5);
  until(b,'hurt');expect(b.health).toBe(2);
});
it('keeps high water marks per boss across imports and recomputes XP',()=>{
  const a=initialGame(),b=initialGame(),old=initialGame();
  a.expedition.bosses={orchid:3,manta:2,falcon:0};
  b.expedition.bosses={orchid:1,manta:0,falcon:3};
  const merged=mergeRecord(a.expedition.bosses,b.expedition.bosses);
  expect(merged).toEqual({orchid:3,manta:2,falcon:3});
  let game=initialGame();
  for(const g of [a,b,old,a])game=importBackup(makeBackup(g),game).game;
  expect(game.expedition.bosses).toEqual(merged);
  expect(explorerStats(game.expedition).xp).toBe(400);
  expect(game.M01).toEqual(old.M01);
  expect(bossXP(parseRecord({...newRecord(),xp:455}))).toBe(0);
  for(const bosses of [null,{},[],...[-1,1.3,4,'3',Infinity].map(manta=>({...newRecord(),manta}))])
    expect(()=>parseExpedition({...old.expedition,bosses})).toThrow();
});
