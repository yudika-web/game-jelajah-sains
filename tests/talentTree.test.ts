import {it,expect} from 'vitest';
import {blankTree,branches,budget,editPath,parseTree,preset,spent,Talents,type Tree} from '../src/game/talentTree';
import {emptyKit,profile,changeKit} from '../src/game/explorerKit';
import {initialGame,makeBackup,importBackup} from '../src/game/gameState';
import {RegionalDuel,attack} from '../src/game/regionalBoss';
import {WildRun,landing,wildArea} from '../src/game/wildRun';
import {rimbaNavigation} from '../src/data/rimbaRegion';

it('derives every preset and custom branch from the current level, refunds descendants and never mutates the saved build',()=>{
  for(let level=1;level<=10;level++)for(const key of branches){
    const build=preset(key,level);
    expect(spent(parseTree(build,level))).toBe(budget(level));
    expect(build[key]).toBe(Math.min(3,level));
    for(const branch of branches)for(const rank of [1,2,3]){
      const edited=editPath(build,branch,rank,level);
      if(rank>build[branch])expect(edited).toBeNull();
      else expect(edited?.[branch]).toBe(rank-1);
    }
    expect(spent(build)).toBe(budget(level));
  }
  expect(editPath(blankTree(),'pulse',3,3)).toEqual(preset('pulse',3));
  expect(editPath(blankTree(),'guard',2,1)).toBeNull();
});
it('rejects invalid rank, unknown, extra or overspent branches during import',()=>{
  const game=initialGame();
  for(const tree of [{agile:1},null,[],{...blankTree(),guard:'1'},{...blankTree(),guard:0.5},
    {...blankTree(),pulse:-1},{...blankTree(),xp:500},{...blankTree(),agile:4},preset('guard',2)]){
    const backup=makeBackup(game);
    backup.fieldNotes.kit={...emptyKit(),tree:tree as Tree};
    expect(()=>importBackup(backup,game)).toThrow(/pohon/);
  }
  expect(()=>parseTree({agile:3,pulse:2,guard:1},10)).toThrow();
});
it('restores old profiles, preserves builds on legacy import and never grants XP, materials or coins for changing paths',()=>{
  let game=initialGame();
  game.expedition.bosses={orchid:3,manta:3,falcon:3};
  game.fieldNotes.patrols=['town'];game.fieldNotes.kit={crafted:['lens'],gear:'lens',skill:'alert'};
  const old=makeBackup(game);
  for(const key of [...branches,...branches]){
    const tree=preset(key,5);
    game.fieldNotes.kit={...game.fieldNotes.kit!,tree};
    const backup=makeBackup(game);
    for(const b of [backup,old,backup,backup,old])game=importBackup(b,game).game;
    const p=profile(game.expedition,game.fieldNotes);
    expect(p).toMatchObject({xp:550,level:5,alloy:1,adventure:{tree,gear:'lens',skill:'alert'}});
    expect(p.bonuses.tree).toBeUndefined();
    expect(changeKit(p,{kind:'skill',id:'mend'})?.tree).toEqual(tree);
    expect(game.economy??null).toEqual(old.economy);
  }
  const cleared=makeBackup(game);
  cleared.fieldNotes.kit!.tree=blankTree();
  expect(importBackup(cleared,game).game.fieldNotes.kit?.tree).toEqual(blankTree());
});

const idle={x:0,z:0};
const perks=(tree:Tree)=>({tree,skill:null,gear:null,extraTime:0});
function until(b:RegionalDuel,beat:RegionalDuel['beat']){
  for(let i=0;i<600&&b.beat!==beat&&!b.done;i++)b.advance(.05,idle);
  expect(b.beat).toBe(beat);
}
it('extends warnings, grants two distinct dodges and heals once after a genuine dodge',()=>{
  const b=new RegionalDuel('falcon',1,'normal',perks(preset('agile',3)));
  until(b,'warn');expect(b.duration).toBeCloseTo(2.86);
  for(const hp of [3,2]){
    until(b,'hurt');until(b,'warn');
    expect(b.dash(idle)).toBe(true);expect(b.dash(idle)).toBe(false);
    b.advance(.25,idle);expect(b.dash(idle)).toBe(true);
    b.advance(.25,idle);expect(b.canDash).toBe(false);
    until(b,'exposed');expect(b.health).toBe(hp);
  }
});
it('stacks one guard with Aurora and one heal on the first injured counter',()=>{
  const b=new RegionalDuel('orchid',1,'normal',{...perks(preset('guard',3)),gear:'aurora'});
  expect(b.maxHealth).toBe(4);
  for(let i=0;i<2;i++){until(b,'exposed');expect(b.shielded).toBe(true);until(b,'approach');}
  for(const hp of [4,3]){
    until(b,'hurt');until(b,'warn');b.dash(idle);until(b,'exposed');
    expect(b.shoot()).toBe(true);expect(b.health).toBe(hp);
  }
  until(b,'clear');
});
it('narrows danger zones and grants Kilatan only for fast unshielded counters',()=>{
  const tree=preset('pulse',3);
  for(const scenario of ['slow','guard','fast']){
    const b=new RegionalDuel('orchid',1,'normal',{...perks(tree),gear:'aurora'});
    until(b,'warn');
    const zone=b.zones[0],normal=attack('orchid',1,b.pos,0)[0];
    expect(zone.kind==='spore'&&normal.kind==='spore'&&zone.radius<normal.radius).toBe(true);
    if(scenario!=='guard')b.dash(idle);
    until(b,'exposed');expect(b.duration).toBeCloseTo(3.3);
    if(scenario==='slow')for(let i=0;i<6;i++)b.advance(.22,idle);
    expect(b.quickShot).toBe(scenario==='fast');
    expect(b.shoot()).toBe(true);expect(b.shoot()).toBe(false);
    until(b,scenario==='fast'?'clear':'approach');
    expect(b.cores).toBe(scenario==='fast'?0:1);
  }
});
it('applies mixed talents to a real wild encounter, including faster dash and quick counter',()=>{
  const run=new WildRun(wildArea(rimbaNavigation()),[],perks({agile:2,pulse:3,guard:0}),'normal');
  const p=landing('root',true);
  for(let i=0;i<100&&run.current?.phase!=='warn';i++)run.step(.05,p);
  const b=run.current!;
  expect(b.duration).toBeCloseTo(2.6);
  expect(run.dash(p,idle)).toBe(true);expect(run.dashLeft).toBeCloseTo(1.69);
  for(let i=0;i<130&&!b.canPulse;i++)run.step(.05,p);
  expect(b.quickShot).toBe(true);
  expect(run.counter()).toBe(true);expect(b.phase).toBe('won');
  expect(run.restore()).toBe('root');
});
it('keeps one-shot recovery available at full health and independent for each opponent',()=>{
  const t=new Talents({agile:3,guard:2,pulse:0});
  for(const source of ['pulse','dodge'] as const){
    expect(t.heal(source,4,4)).toBe(4);
    expect(t.heal(source,0,4)).toBe(0);
    expect(t.heal(source,1,4)).toBe(2);
    expect(t.heal(source,1,4)).toBe(1);
  }
});

it('shows two converging projectiles only during a Kilatan shot and releases the arena',async()=>{
  const {regionalView}=await import('../src/engine/regionalView');
  const view=regionalView('manta');
  const duel=new RegionalDuel('manta',2,'normal',perks(preset('pulse',3)));
  until(duel,'warn');duel.dash(idle);until(duel,'exposed');
  expect(duel.shoot()).toBe(true);
  duel.advance(.2,idle);view.draw(duel,.2,false);
  const twin=view.scene.getObjectByName('kilatan')!;
  expect(twin.visible).toBe(true);
  expect(Math.abs(twin.position.x-(duel.shot.x+(duel.enemy.x-duel.shot.x)*duel.fraction/.64))).toBeGreaterThan(.3);
  until(duel,'clear');view.draw(duel,.05,true);expect(twin.visible).toBe(false);
  view.dispose();expect(view.scene.children).toHaveLength(0);
});
