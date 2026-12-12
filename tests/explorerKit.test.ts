import {expect,it} from 'vitest';
import {Scene} from 'three';
import {regions} from '../src/data/regions';
import {patrolView} from '../src/engine/patrolView';
import {newEconomy} from '../src/game/coinEconomy';
import {canBuild,changeKit,emptyKit,moduleIds,profile,sites,type ModuleId,type PatrolBonuses} from '../src/game/explorerKit';
import {initialFieldNotes,parseFieldNotes} from '../src/game/fieldNotes';
import {initialGame,importBackup,makeBackup} from '../src/game/gameState';
import {approach,Patrol} from '../src/game/patrol';
import {initialExpedition,parseExpedition} from '../src/game/trainingArena';

it('counts old discoveries, campaign and patrol receipts once up to level ten',()=>{
  const done=parseExpedition({version:1,checkpoint:'complete',chapterOne:{A01:3,A02:3},
    canopy:{campaign:{route:'kanopi',step:'complete',wind:{prediction:'barat',observed:'barat',revised:false}}},
    estuary:{A04:3,A05:2,A06:3,buoy:true},ridge:{A07:2,A08:3,A09:3},orbit:{A10:2,A11:2,A12:3}});
  const p=profile(done,{...initialFieldNotes(),patrols:[...sites,'town']});
  expect(p).toMatchObject({xp:1625,level:10,next:undefined,alloy:6,bonuses:{extraTime:.6}});
});

it('gates recipes and abilities and allows both slots to be cleared',()=>{
  const p=profile(initialExpedition(),{...initialFieldNotes(),patrols:['town']});
  expect(p).toMatchObject({xp:100,level:2,alloy:2});
  expect(canBuild(p,'lens')).toBe(true);
  for(const id of ['crystal','bloom','aurora'] as const)expect(changeKit(p,{kind:'build',id})).toBeNull();
  expect(changeKit(p,{kind:'gear',id:'lens'})).toBeNull();
  expect(changeKit(p,{kind:'skill',id:'mend'})).toBeNull();
  p.kit=changeKit(p,{kind:'skill',id:'alert'})!;
  p.kit=changeKit(p,{kind:'build',id:'lens'})!;
  expect(p.kit).toEqual({gear:'lens',skill:'alert',crafted:['lens']});
  p.kit=changeKit(p,{kind:'gear',id:'lens'})!;
  expect(changeKit(p,{kind:'skill',id:'alert'})).toEqual({...emptyKit(),crafted:['lens']});
});

it('can craft all four modules in any order with no repeated cost or soft lock',()=>{
  let paths=0;
  function visit(crafted:ModuleId[]){
    const p=profile(initialExpedition(),{...initialFieldNotes(),patrols:sites,kit:{...emptyKit(),crafted}});
    if(crafted.length===4){
      expect(p.alloy).toBe(0);expect(p.unused).toEqual([]);paths++;
    }
    for(const id of moduleIds){
      const next=changeKit(p,{kind:'build',id});
      if(crafted.includes(id))expect(next).toBeNull();
      else visit(next!.crafted);
    }
  }
  visit([]);expect(paths).toBe(24);
});

it('rejects invalid equipment, unavailable skills, and duplicated costs',()=>{
  for(const invalid of [null,{gear:'lens'},{crafted:['lens','lens']},{skill:'echo'},{skill:'constructor'},
    {crafted:['bloom']},{crafted:['aurora']},{crafted:['unknown']}]){
    const kit=invalid&&{...emptyKit(),...invalid};
    expect(()=>parseFieldNotes({...initialFieldNotes(),patrols:['town'],kit})).toThrow(/Perlengkapan/);
  }
});

it('merges former v40 saves on one profile without duplicating materials or changing science coins',()=>{
  const g=initialGame();g.economy=newEconomy();
  g.fieldNotes.patrols=['town'];
  const old=makeBackup(g);
  g.fieldNotes.kit={crafted:['lens'],gear:'lens',skill:'alert'};
  const current=makeBackup(g);
  let merged=initialGame();
  for(const save of [current,old,old,current,old])merged=importBackup(save,merged).game;
  expect(merged.fieldNotes.kit).toEqual(g.fieldNotes.kit);
  expect(profile(merged.expedition,merged.fieldNotes)).toMatchObject({xp:100,alloy:1});
  expect(merged.economy).toEqual(g.economy);
  const other=initialGame();other.economy=newEconomy();
  const replaced=importBackup(makeBackup(other),merged,{replaceProfile:true}).game;
  expect(replaced.fieldNotes).toEqual(other.fieldNotes);
});

const start=approach('garden');
function fight(bonus:Partial<PatrolBonuses>){
  return new Patrol('garden',regions.garden.navigation,false,{gear:null,skill:null,extraTime:0,...bonus});
}
function reach(b:Patrol,phase:Patrol['phase'],pos=start){
  for(let i=0;i<500&&b.phase!==phase;i++)b.step(.05,pos);
  expect(b.phase).toBe(phase);
}

it('stacks warning, level and exposure bonuses in the correct phases',()=>{
  const b=fight({gear:'bloom',skill:'alert',extraTime:.6});
  reach(b,'warn');expect(b.duration).toBeCloseTo(2.9);
  reach(b,'exposed');expect(b.duration).toBeCloseTo(4.25);
});

it('reserves automatic guard for a missed shield and doubles only a manual counter',()=>{
  const b=fight({gear:'aurora',skill:'echo'});
  reach(b,'exposed');expect(b.defence).toBe('aurora');expect(b.doublePulse).toBe(false);
  reach(b,'warn');reach(b,'exposed');expect(b.health).toBe(2);
  reach(b,'warn');b.protect();reach(b,'exposed');expect(b.doublePulse).toBe(true);
  b.counter();expect(b.cores).toBe(1);
  reach(b,'warn');b.protect();reach(b,'exposed');expect(b.doublePulse).toBe(false);
  b.counter();expect(b.cores).toBe(0);expect(b.phase).toBe('won');
});

it('recovers only once after a real dodge while hurt',()=>{
  const b=fight({gear:'crystal',skill:'mend'});
  expect(b.maxHealth).toBe(4);
  for(const expected of [4,3]){
    reach(b,'warn');reach(b,'exposed');expect(b.health).toBe(3);
    reach(b,'warn');reach(b,'exposed',{...start,x:-2.4});
    expect(b.health).toBe(expected);
  }
});

it('extends pulse reach with the lens',()=>{
  for(const gear of ['lens',null] as const){
    const b=fight({gear});
    reach(b,'warn');reach(b,'exposed',{x:0,z:7.2});
    expect(b.canPulse).toBe(gear==='lens');
  }
});

it('removes each companion with the patrol scene',()=>{
  const scene=new Scene();
  for(const gear of moduleIds){
    const view=patrolView(scene,fight({gear}));
    expect(scene.getObjectByName('companion-'+gear)).toBeDefined();
    view.dispose();expect(scene.children).toHaveLength(0);
  }
});
