import * as THREE from 'three';
import {buildWorkshop} from '../src/engine/workshopWorld';
import { describe,it,expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { initialWorkshop,workshopTransition,parseWorkshop,correctCircuitAnswers,type WorkshopEvent } from '../src/game/workshopMission';
import { evaluateCircuit,connectionResult } from '../src/game/circuitModel';
import { initialGame,makeBackup,importBackup } from '../src/game/gameState';
import { workshopPlaces,workshopNavigation } from '../src/data/workshopRegion';
import { regions,regionOf } from '../src/data/regions';
import { findPath,walkable } from '../src/engine/navigation';
import { createCharacter } from '../src/engine/character';
import { characterBodyBounds } from '../src/engine/characterModel';
import { workshopAct,inspectedWorkshop,repairedWorkshop,finishedWorkshop } from './helpers/workshop';

describe('M17-E1 circuit model and evidence',()=>{
 for(const sourceConnected of [false,true])for(const switchClosed of [false,true])for(const repaired of [false,true])it(`lamp truth table: source=${sourceConnected} switch=${switchClosed} repaired=${repaired}`,()=>{
  const p={sourceConnected,switchClosed,repaired},r=evaluateCircuit(p);expect(r.lampOn).toBe(sourceConnected&&switchClosed&&repaired);expect(r.voltage).toBe(3);
 });
 it('rejects direct source shorts and accepts only the diagnosed pair in either direction',()=>{expect(connectionResult('B+','B-')).toBe('short');expect(connectionResult('B-','B+')).toBe('short');expect(connectionResult('S1','L2')).toBe('wrong');expect(connectionResult('L1','S2')).toBe('correct');});
 it('cannot repair or finish without real evidence, or take replacement before tests',()=>{for(const e of [{type:'conclude',answers:correctCircuitAnswers},{type:'repair',a:'S2',b:'L1'},{type:'takeWire'},{type:'reconnect'},{type:'observe'}] as WorkshopEvent[])expect(workshopTransition(initialWorkshop(),e).ok).toBe(false);});
 it('does not run continuity or component tests with an attached source',()=>{let p=workshopAct(initialWorkshop(),{type:'accept'});for(const source of ['loop','notes'] as const)p=workshopAct(p,{type:'read',source});p=workshopAct(p,{type:'hypothesis',choice:'wire'});p=workshopAct(p,{type:'inspect',component:'wire'});expect(workshopTransition(p,{type:'continuity'}).ok).toBe(false);expect(workshopTransition(p,{type:'inspect',component:'lamp'}).ok).toBe(false);expect(p.sourceConnected).toBe(true);});
 it('isolates before continuity and records working source/lamp plus the exact break',()=>{const p=inspectedWorkshop();expect(p.sourceConnected).toBe(false);expect(p.switchClosed).toBe(false);expect(p.continuity).toBe(true);expect(Object.values(p.inspected).every(Boolean)).toBe(true);expect(p.tests.before).toEqual({lampOn:false,voltage:3});expect(p.tests.after).toBeNull();expect(parseWorkshop(p)).toEqual(p);});
 it('keeps wrong connection attempts without applying them or consuming the wire',()=>{let p=workshopAct(inspectedWorkshop(),{type:'takeWire'});for(const [a,b] of [['B+','B-'],['S1','L2']] as const){const r=workshopTransition(p,{type:'repair',a,b});expect(r.ok).toBe(false);p=r.progress;expect(p.repaired).toBe(false);expect(p.spareWire).toBe(true);expect(p.connections).toEqual([]);}expect(p.wiringAttempts).toHaveLength(2);expect(parseWorkshop(p)).toEqual(p);});
 it('stale/double repair does not consume or install twice',()=>{const p=workshopAct(inspectedWorkshop(),{type:'takeWire'}),e={type:'repair',a:'S2',b:'L1',revision:p.revision} as const;const n=workshopAct(p,e);expect(workshopTransition(n,e).progress).toBe(n);expect(n.connections).toHaveLength(1);expect(n.spareWire).toBe(false);expect(evaluateCircuit(n).lampOn).toBe(false);});
 it('reconnecting alone does not light an open circuit and a real closed path lights it',()=>{let p=workshopAct(inspectedWorkshop(),{type:'takeWire'});p=workshopAct(p,{type:'repair',a:'L1',b:'S2'});p=workshopAct(p,{type:'reconnect'});expect(evaluateCircuit(p).lampOn).toBe(false);p=workshopAct(p,{type:'switch',closed:true});expect(evaluateCircuit(p).lampOn).toBe(true);});
 it('requires after-test and explicit observation; preserves wrong conclusion and corrections',()=>{let p=repairedWorkshop();expect(workshopTransition(p,{type:'conclude',answers:correctCircuitAnswers}).ok).toBe(false);p=workshopAct(p,{type:'test',stage:'after'});expect(workshopTransition(p,{type:'conclude',answers:correctCircuitAnswers}).ok).toBe(false);p=workshopAct(p,{type:'observe'});const wrong=workshopTransition(p,{type:'conclude',answers:{...correctCircuitAnswers,cause:'empty-battery'}});expect(wrong.ok).toBe(false);expect(wrong.progress.attempts).toHaveLength(1);p=workshopAct(wrong.progress,{type:'conclude',answers:correctCircuitAnswers});expect(p.reward).toBe(50);expect(p.attempts.map(a=>a.correct)).toEqual([false,true]);expect(parseWorkshop(p)).toEqual(p);});
 it('opening switch after completion preserves recorded successful test and reward',()=>{const p=workshopAct(finishedWorkshop(),{type:'switch',closed:false});expect(evaluateCircuit(p).lampOn).toBe(false);expect(p.completed).toBe(true);expect(p.tests.after?.lampOn).toBe(true);expect(parseWorkshop(p)).toEqual(p);});
 it('reset, repeat completion and reload cannot award twice',()=>{const first=finishedWorkshop(),reset=workshopAct(first,{type:'reset'});expect(reset.reward).toBe(50);expect(reset.completed).toBe(false);expect(parseWorkshop(reset)).toEqual(reset);let p=reset;for(const e of first.history)p=workshopAct(p,e);expect(p.reward).toBe(50);expect(p.firstCompletedAt).toBe(first.firstCompletedAt);expect(parseWorkshop(p)).toEqual(p);});
 for(const field of ['continuity','repaired','completed','sourceConnected','switchClosed','reward'] as const)it(`rejects inconsistent saved ${field}`,()=>{const p=structuredClone(finishedWorkshop()) as any;p[field]=field==='reward'?100:!p[field];expect(()=>parseWorkshop(p)).toThrow('M17-E1');});
 it('rejects overflowing revision counters',()=>{const p=initialWorkshop();expect(()=>parseWorkshop({...p,epoch:Number.MAX_SAFE_INTEGER,revision:Number.MAX_SAFE_INTEGER+1,history:[{type:'accept'}]})).toThrow('M17-E1');});
 it('rejects missing, reordered or forged inspection history',()=>{const p=finishedWorkshop();for(const history of [p.history.filter(e=>e.type!=='continuity'),[...p.history].reverse(),[...p.history,{type:'reset'}],p.history.map(e=>e.type==='repair'?{...e,a:'B+',b:'B-'}:e)]){expect(()=>parseWorkshop({...p,history})).toThrow('M17-E1');}});
 it('rejects a claimed reward without a complete retained first-award proof',()=>{const p=workshopAct(finishedWorkshop(),{type:'reset'});expect(()=>parseWorkshop({...p,rewardProof:null})).toThrow('M17-E1');const proof=structuredClone(p.rewardProof!);proof.history=proof.history.filter(e=>e.type!=='continuity');expect(()=>parseWorkshop({...p,rewardProof:proof})).toThrow('M17-E1');});
 it('supports object key order changes and stores ungraded reflection text',()=>{const p=workshopAct(finishedWorkshop(),{type:'reflect',text:'Bukti uji membantu saya meninjau dugaan.'});const reordered=Object.fromEntries(Object.entries(p).reverse());expect(parseWorkshop(reordered)).toEqual(p);expect(p.reward).toBe(50);});
});
describe('W06 navigation and backup compatibility',()=>{
 it('routes between every interaction approach using W06 obstacles',()=>{const approaches=[regions.workshop.spawn,...workshopPlaces.map(p=>({x:p.x,z:p.z+1.4}))];for(const a of approaches)for(const b of approaches){expect(walkable(b,workshopNavigation)).toBe(true);const route=findPath(a,b,workshopNavigation);expect(route.length,`${JSON.stringify(a)} -> ${JSON.stringify(b)}`).toBeGreaterThan(0);expect(route.every(p=>walkable(p,workshopNavigation))).toBe(true);}for(const p of workshopPlaces)expect(regionOf(p.id)).toBe('workshop');});
 it('keeps each field instrument inside its own tabletop and attaches the place to its visible mesh',()=>{
  const root=new THREE.Group();buildWorkshop({root,box:()=>{},label:()=>{},npc:()=>{}});
  for(const id of ['liftBench','circuitSource','circuitSwitch','circuitWire','inspectionBench']){
   const group=root.getObjectByName(id)!;
   const bounds=new THREE.Box3().setFromObject(group);
   const bench=id==='liftBench'?{halfWidth:1.9,halfDepth:.56}:{halfWidth:.75,halfDepth:.325};
   expect(bounds.min.x).toBeGreaterThanOrEqual(group.position.x-bench.halfWidth);
   expect(bounds.max.x).toBeLessThanOrEqual(group.position.x+bench.halfWidth);
   expect(bounds.min.z).toBeGreaterThanOrEqual(group.position.z-bench.halfDepth);
   expect(bounds.max.z).toBeLessThanOrEqual(group.position.z+bench.halfDepth);
   expect(bounds.min.y).toBeGreaterThanOrEqual(group.position.y-.001);
   expect(group.getObjectByName('environment-batch')!.userData.place).toBe(id);
  }
 });
 it('actual lamp materials and replacement mesh track the same circuit without adding scene objects per update',()=>{
  const root=new THREE.Group(),view=buildWorkshop({root,box:()=>{},label:()=>{},npc:()=>{}}),count=root.children.length;
  const post=root.getObjectByName('research-post-bulb') as THREE.Mesh<THREE.BufferGeometry,THREE.MeshLambertMaterial>;
  const board=root.getObjectByName('circuit-board-bulb') as THREE.Mesh<THREE.BufferGeometry,THREE.MeshLambertMaterial>;
  const on=repairedWorkshop(),off=workshopAct(on,{type:'switch',closed:false});
  for(const p of [initialWorkshop(),on,off,workshopAct(on,{type:'isolate'}),on]){
   view.update(p);expect(root.getObjectByName('field-switch')!.rotation.z===0).toBe(p.switchClosed);expect(post.material.emissive.getHex()!==0).toBe(evaluateCircuit(p).lampOn);expect(board.material.emissive.getHex()).toBe(post.material.emissive.getHex());expect(root.getObjectByName('research-post-glow')!.visible).toBe(evaluateCircuit(p).lampOn);expect(root.getObjectByName('replacement-wire')!.visible).toBe(p.repaired);expect(root.children).toHaveLength(count);
  }
 });
 it('Kak Bima uses the same six-block rig and a measured 1.72 unit silhouette',()=>{const rig=createCharacter('bima','bima'),bounds=characterBodyBounds(rig);expect(rig.core).toHaveLength(6);expect(bounds.max.y-bounds.min.y).toBeCloseTo(1.72);expect(rig.root.getObjectByName('technician-helmet')).toBeTruthy();rig.root.traverse(n=>expect(n.userData.place).toBe('bima'));});
 it('round-trips current backup and rejects invalid circuit before mutating the current state',()=>{const game={...initialGame(),M17E1:finishedWorkshop(),world:{region:'workshop',activeMission:'M17-E1'} as const};const b=makeBackup(game);expect(b.version).toBe(40);expect(importBackup(b,initialGame()).game).toEqual(game);b.missions['M17-E1'].connections=[['B+','B-']];expect(()=>importBackup(b,game)).toThrow('M17-E1');expect(game.M17E1.connections).toEqual([['S2','L1']]);});
 for(const file of ['m01-v1.json','m01-m14-v2.json','m01-m14-rimba-v3.json','m01-rimba-garden-s13-v4.json','all-through-s14-v5.json','all-through-s15-v6.json'])it(`imports ${file} while preserving M17-E1`,()=>{const game={...initialGame(),M17E1:finishedWorkshop()};const old=JSON.parse(readFileSync(new URL(`./fixtures/${file}`,import.meta.url),'utf8'));expect(importBackup(old,game).game.M17E1).toEqual(game.M17E1);});
 it('keeps first reward when importing an earlier trial without resetting old mission data',()=>{const current={...initialGame(),M17E1:finishedWorkshop()},old=makeBackup({...initialGame(),M17E1:inspectedWorkshop()});const imported=importBackup(old,current).game;expect(imported.M17E1.reward).toBe(50);expect(imported.M17E1.completed).toBe(false);expect(parseWorkshop(imported.M17E1)).toEqual(imported.M17E1);expect(imported.M14.tank).toBe(5000);expect(imported.Rimba.source).toBe(40000);});
});
