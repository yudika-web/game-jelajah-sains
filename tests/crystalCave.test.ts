import {expect,it} from 'vitest';
import {approach,caveArea,caveXP,chambers,doors,newCave,openSun,parseCave,rotate,routes,solved,spawn,traceBeam} from '../src/game/crystalCave';
import {findPath,walkable} from '../src/engine/navigation';
import {initialGame,makeBackup,importBackup} from '../src/game/gameState';
import {explorerStats,parseExpedition} from '../src/game/trainingArena';
import {crystalView} from '../src/engine/crystalView';

it('has one valid light path per chamber, each with perpendicular reflections',()=>{
  for(const id of routes){
    const room=chambers[id];
    let count=0;
    for(let mask=0;mask<2**room.mirrors.length;mask++){
      const {points,hits,lit}=traceBeam(id,mask);
      for(let i=1;i<points.length-1;i++){
        const a=points[i-1],b=points[i],c=points[i+1];
        expect((b.x-a.x)*(c.x-b.x)+(b.z-a.z)*(c.z-b.z)).toBeCloseTo(0);
      }
      if(lit){
        count++;expect(hits).toHaveLength(room.mirrors.length);
        expect(points.at(-1)).toEqual(room.target);
        expect(mask).not.toBe(room.start);
      }
    }
    expect(count).toBe(1);
  }
});
it('connects every approach position without passing through mirrors or gates',()=>{
  for(const id of ['hall',...routes] as const){
    const area=caveArea(id),objects=id==='hall'?Object.values(doors):chambers[id].mirrors;
    for(const p of objects){
      expect(walkable(p,area)).toBe(false);
      for(const start of [spawn(),...objects.map(approach)])expect(findPath(start,approach(p),area).length).toBeGreaterThan(0);
    }
  }
});
it('unlocks the last room after either branch and keeps all awards through backup merging',()=>{
  const old=initialGame(),a=initialGame(),b=initialGame();
  a.expedition.cave={...newCave(),room:'azur'};
  a.expedition.cave=rotate(a.expedition.cave,0);
  expect(openSun(a.expedition.cave)).toBe(false);
  const checkpoint=importBackup(makeBackup(a),old).game.expedition.cave!;
  expect(checkpoint).toEqual(a.expedition.cave);
  a.expedition.cave=rotate(checkpoint,1);
  expect(openSun(a.expedition.cave)).toBe(true);
  b.expedition.cave={...newCave(),room:'amethyst'};
  for(const i of [0,1,2])b.expedition.cave=rotate(b.expedition.cave,i);
  expect(openSun(b.expedition.cave)).toBe(true);
  b.expedition.cave.room='sun';
  for(const i of [0,1,3])b.expedition.cave=rotate(b.expedition.cave,i);
  expect(caveXP(b.expedition.cave)).toBe(150);
  expect(rotate(b.expedition.cave,0)).toBe(b.expedition.cave);
  let game=initialGame();
  for(const g of [b,a,old,b,a])game=importBackup(makeBackup(g),game).game;
  expect(explorerStats(game.expedition).xp).toBe(200);
  expect(game.M01).toEqual(old.M01);
});
it('rejects impossible saves and never reads supplied XP',()=>{
  const p=newCave();
  for(const bad of [null,{...p,room:'sun'},{...p,room:'invalid'},...[-1,NaN,.1,4,'0'].map(azur=>({...p,angles:{...p.angles,azur}})),{...p,angles:{...p.angles,sun:12}}]){
    expect(()=>parseExpedition({...initialGame().expedition,cave:bad})).toThrow();
  }
  expect(caveXP(parseCave({...p,xp:999}))).toBe(0);
  expect(solved(p,'sun')).toBe(false);
});
it('releases cave models when returning to the game',()=>{
  const v=crystalView();
  for(const room of ['hall','azur','amethyst','sun'] as const){
    v.layout({...newCave(),room});v.resize(1.3);v.draw(spawn(),0,0,.05,false);
  }
  v.dispose();expect(v.scene.children).toHaveLength(0);
});
