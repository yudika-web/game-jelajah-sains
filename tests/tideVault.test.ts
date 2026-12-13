import {expect,it} from 'vitest';
import {vaultScene} from '../src/engine/tideVaultView';
import {initialGame,makeBackup,importBackup} from '../src/game/gameState';
import {explorerStats} from '../src/game/trainingArena';
import {adjacent,cells,Chamber,danger,floorAt,Guardian,melody,mergeVault,newVault,parseVault,
  routeTo,seals,secretOpen,startCell,switches,vaultXP} from '../src/game/tideVault';

it('routes between every walkable tile without jumping holes or wrapping across edges',()=>{
  for(let room=0;room<=5;room++)for(const end of cells){
    const path=routeTo(room,startCell,end);
    if(!floorAt(room,end)){expect(path).toEqual([]);continue;}
    let prev=startCell;
    for(const i of path){
      expect(floorAt(room,i)&&adjacent(prev,i)).toBe(true);
      prev=i;
    }
    expect(prev).toBe(end);
  }
  expect(adjacent(4,5)).toBe(false);
});

it('requires ordered seals and allows every lamp state to be solved',()=>{
  const first=new Chamber(0);
  first.position=seals[2];first.activate();
  expect(first.progress).toBe(0);
  for(const i of seals){first.position=i;first.activate();}
  expect(first.solved).toBe(true);
  for(let mask=0;mask<8;mask++){
    const second=new Chamber(1);
    second.progress=mask;
    // Restore light one with A, light two with B and finally light three with C.
    for(let i=0;i<3;i++)if(!(second.progress&(1<<i))){
      second.position=switches[i];second.activate();
    }
    expect(second.solved).toBe(true);
  }
});

it('resets a missed note and accepts the seven connected steps',()=>{
  const room=new Chamber(5);
  room.position=21;room.activate();
  room.position=22;room.activate();
  expect(room.progress).toBe(0);expect(room.position).toBe(startCell);
  for(const i of melody){
    expect(adjacent(room.position,i)).toBe(true);
    room.position=i;room.activate();
  }
  expect(room.solved).toBe(true);
});

for(const phase of [2,3,4]){
  it('always gives a reachable escape in phase '+(phase-1),()=>{
    for(const i of cells)for(const n of [0,1]){
      const marked=danger(phase,i,n);
      expect(marked).toContain(i);
      expect(cells.some(j=>!marked.includes(j)&&routeTo(phase,i,j).length<=2)).toBe(true);
    }
  });
  it('requires two safe counters and ignores pulses before and after phase '+(phase-1),()=>{
    const b=new Guardian(phase,.4);
    let pos=startCell;
    b.warn(pos);
    for(let n=0;n<2;n++){
      expect(b.pulse(pos)).toBe(false);
      pos=cells.find(i=>!b.marked.includes(i))!;
      for(let t=0;t<80&&b.beat==='warn';t++)b.advance(.05,pos);
      expect(b.beat).toBe('open');expect(b.duration).toBe(3.4);
      expect(b.pulse(pos)).toBe(true);
    }
    expect(b.beat).toBe('won');expect(b.pulse(pos)).toBe(false);
  });
}

it('supports untimed turns, ignores long gaps and ends a failed timed phase',()=>{
  const b=new Guardian(3,0,true);
  b.warn(0);
  for(let n=0;n<50;n++)b.advance(.2,1);
  expect(b.beat).toBe('warn');b.resolve(1);
  for(let n=0;n<50;n++)b.advance(.2,1);
  expect(b.beat).toBe('open');
  b.untimed=false;b.advance(5,1);
  expect(b.elapsed).toBe(0);
  for(let n=0;n<150;n++)b.advance(.2,1);
  expect(b.beat).toBe('lost');expect(b.health).toBe(0);
});

it('keeps unlocks on reimport and derives XP only from completed missions',()=>{
  const old=initialGame(),a=initialGame(),b=initialGame();
  a.expedition.vault={stage:5,pearls:1,secret:false};
  b.expedition.vault={stage:1,pearls:2,secret:false};
  expect(secretOpen(a.expedition.vault)).toBe(false);
  const g=importBackup(makeBackup(b),a).game;
  expect(secretOpen(g.expedition.vault!)).toBe(true);
  expect(vaultXP(g.expedition.vault)).toBe(150);
  g.expedition.vault!.secret=true;
  for(const save of [g,a,old,g]){
    const result=importBackup(makeBackup(save),g).game;
    expect(explorerStats(result.expedition)).toMatchObject({xp:225,level:2});
    expect(result.M01).toEqual(g.M01);
  }
  expect(mergeVault(undefined,newVault())).toEqual(newVault());
  expect(vaultXP(b.expedition.vault)).toBe(0);
});

it('rejects forged phases, pearls and unsatisfied secret prerequisites',()=>{
  for(const v of [null,{stage:6},{stage:2.5},{pearls:2},{pearls:-1},{pearls:4},{secret:true},
    {stage:5,pearls:1,secret:true},{stage:4,pearls:3,secret:true},{secret:1}])
    expect(()=>parseVault(v&&{...newVault(),...v})).toThrow(/Kubah/);
});

it('reuses the boss across chambers and disposes of the room batches',()=>{
  const view=vaultScene();
  const boss=view.scene.getObjectByName('rajapit')!;
  for(const room of [0,1,2,3,4,5,0]){
    view.room(room);view.draw(22,21,.3,1,'warn',0);
    expect(boss.visible).toBe(room>=2&&room<=4);
    expect(view.scene.getObjectsByProperty('name','rajapit')).toHaveLength(1);
  }
  view.dispose();
});
