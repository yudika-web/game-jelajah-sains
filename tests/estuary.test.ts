import { expect,it } from 'vitest';
import * as THREE from 'three';
import { buildPassengerFerry } from '../src/engine/passengerFerry';
import { walkable } from '../src/engine/navigation';
import { regions } from '../src/data/regions';
import { coastalDocks } from '../src/data/coastalRegion';
import { makeBackup, importBackup, initialGame } from '../src/game/gameState';
import { parseEstuary } from '../src/game/estuary';
import { explorerStats } from '../src/game/trainingArena';

it('restores old and concurrent expedition saves without losing the discovery or duplicating XP',()=>{
  const game=initialGame(),legacy=makeBackup(game),survey=makeBackup(game),boss=makeBackup(game);
  survey.expedition={...game.expedition,estuary:{A04:3,A05:2,buoy:true}};
  boss.expedition={...game.expedition,estuary:{A05:1,A06:3}};
  let saved=game;
  for(const backup of [survey,boss,legacy,survey]) saved=importBackup(backup,saved).game;
  expect(saved.expedition.estuary).toEqual({A04:3,A05:2,A06:3,buoy:true});
  expect(explorerStats(saved.expedition).xp).toBe(325);
  for(const invalid of [{A04:4},{buoy:true},{A05:1,buoy:false},{A06:'3'},{A05:1.5}])
    expect(()=>parseEstuary(invalid)).toThrow();
});
it('uses walkable ferry landings and one batched mesh at each port',()=>{
  expect(walkable(coastalDocks.irrigation.land,regions.coast.navigation)).toBe(true);
  for(const region of ['river','coast'] as const) {
    const place=regions[region].places.find(p=>p.id===(region==='river'?'riverCoastDock':'coastReturn'))!;
    expect(walkable(place,regions[region].navigation)).toBe(true);
    const root=buildPassengerFerry(new THREE.Group(),region),meshes:THREE.Mesh[]=[];
    root.traverse(child=>{if(child instanceof THREE.Mesh) meshes.push(child);});
    expect(meshes).toHaveLength(1);
    expect(meshes[0].geometry.getAttribute('position').count).toBeLessThan(12000);
  }
});
