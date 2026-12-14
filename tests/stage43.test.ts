import {afterEach,expect,it,vi} from 'vitest';
import {CombatClock,ResolutionSampler} from '../src/engine/framePacing';
import {SessionFrames} from '../src/engine/sessionFrames';
import {loadPreferences,savePreferences} from '../src/game/preferences';
import {CanopyBoss,bossSteps,pad,startPoint,court} from '../src/game/canopyBoss';
import {GardenDuel,gardenCourt} from '../src/game/gardenDuel';
import {Patrol} from '../src/game/patrol';
import {regions} from '../src/data/regions';
import {MovementController} from '../src/engine/movement';

afterEach(()=>vi.unstubAllGlobals());

it('reports real intervals with P95, first draw and no time from hidden or paused menus',()=>{
  const frames=new SessionFrames();
  let now=1700;
  const frame=(dt:number,active=true,scene='town')=>frames.drawn(now+=dt,scene,390,844,active);
  frame(500,false);
  expect(frames.snapshot()).toMatchObject({fps:null,firstDrawMs:2200});
  frame(4000);
  for(let i=0;i<100;i++)frame(i%10?30:100);
  frame(50,false);frame(8500);frames.pause();frame(4000);
  expect(frames.snapshot()).toMatchObject({firstDrawMs:2200,activeMs:3700,intervals:100,fps:27,p95ms:100});
  for(let i=0;i<5000;i++)frame(20);
  expect(frames.snapshot()).toMatchObject({activeMs:10000,intervals:500,fps:50,p95ms:20});
  frame(20,true,'A03');
  expect(frames.snapshot()).toMatchObject({fps:null,intervals:0,scene:'A03'});
  frame(20,true,'A03');frames.reset();
  expect(frames.snapshot()).toMatchObject({firstDrawMs:2200,activeMs:0});
});

it('distinguishes sustained overload from one stall, a tab switch or a device wake',()=>{
  const sampler=new ResolutionSampler(),clock=new CombatClock();
  for(const gap of [1.4,.016,1.3,1.25,8,1.15,1.22,1.13])expect(sampler.step(gap,1,true,false)).toBe(1);
  expect(sampler.step(1.2,1,true,false)).toBeCloseTo(.7);
  for(const dt of [.45,.1,.42,9,.52])expect(clock.step(dt,true,dt>.25?0:dt)).toBe(dt>.25?0:dt);
  expect(clock.step(.55,true,0)).toBe(.1);
  expect(clock.step(.44,false,0)).toBe(0);
  expect(clock.step(.44,true,0)).toBe(0);
});

it('uses the old motion preference only as a default and stores tempo independently',()=>{
  let raw=JSON.stringify({cameraDistance:'near',lowQuality:false,reducedMotion:true});
  vi.stubGlobal('localStorage',{getItem:()=>raw,setItem:(_:string,v:string)=>{raw=v;}});
  const previous=loadPreferences(false);
  expect(previous.combatTempo).toBe('relaxed');
  expect(savePreferences({...previous,combatTempo:'challenge'})).toBe(true);
  expect(loadPreferences(false)).toMatchObject({combatTempo:'challenge',reducedMotion:true});
  raw=JSON.stringify({...previous,combatTempo:'unknown',reducedMotion:false});
  expect(loadPreferences(true).combatTempo).toBe('normal');
});

it.each(['normal','relaxed','challenge'] as const)('retains all earned bonuses in %s tempo',tempo=>{
  const slow=tempo==='relaxed',hard=tempo==='challenge',scale=hard?.8:1;
  const bonus={gear:'bloom',skill:'alert',extraTime:.4} as const;
  const patrol=new Patrol('garden',regions.garden.navigation,slow,bonus,undefined,hard);
  const duel=new GardenDuel({bounds:gardenCourt,obstacles:[]},bonus,0,slow,hard);
  const boss=new CanopyBoss('storm',slow,{...bonus,technique:'gust'},hard);
  patrol.phase='warn';duel.phase='warn';boss.begin(startPoint);
  expect(patrol.duration).toBeCloseTo((slow?3.6:2.1*scale)+.8);
  expect(duel.duration).toBeCloseTo((slow?3.6:1.85*scale)+.8);
  expect(boss.duration).toBeCloseTo(1.85*(slow?1.55:scale)+.8);
  patrol.phase='exposed';duel.phase='exposed';
  expect(patrol.duration).toBeCloseTo((slow?4:2.45*scale)+1.6);
  expect(duel.duration).toBeCloseTo((slow?4:2.6*scale)+1.6);
  expect(boss.useTechnique(startPoint,{x:0,z:0})).toBe(true);
  expect(boss.duration).toBeCloseTo((slow?4.5:2.9*scale)+2.6);
  boss.slow=true;expect(boss.duration).toBeCloseTo(7.1);
});

// A player reacting after half a second must be able to cross the entire
// deck even at walking speed, without rare gear, a shield or a technique.
it.each([5,15,30,60,120])('all three challenge phases are winnable at %i FPS by walking',hz=>{
  for(const step of bossSteps){
    const b=new CanopyBoss(step,false,undefined,true),p={...startPoint},move=new MovementController();
    b.begin(p);
    for(let i=0;i<30*hz&&b.phase!=='won';i++){
      const input={x:0,z:0};
      if((b.phase==='warning'&&b.elapsed>=.5||b.phase==='strike')&&!b.safe(p)){
        if(b.pattern==='pods')input.z=-1;
        else input.x=b.side;
      }
      move.step(p,input,0,false,[],1/hz,{bounds:court,obstacles:[]});
      b.tick(1/hz,p);
      if(b.phase==='opening'&&b.elapsed>=.5)expect(b.counter(p)).toBe(true);
    }
    expect(b.phase,step).toBe('won');expect(b).toMatchObject({health:3,turn:1,dodged:2,damageTaken:0,counters:2,missed:0});
  }
});
it('a single slow frame leaves the enemy and player on the same 250 ms simulation step',()=>{
  const b=new CanopyBoss('fans');b.begin(startPoint);
  b.tick(.25,pad(-1));expect(b.elapsed).toBeCloseTo(.25);
});
