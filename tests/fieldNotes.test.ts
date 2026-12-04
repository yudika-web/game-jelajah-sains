import { it, expect } from 'vitest';
import { makeBackup, importBackup, initialGame } from '../src/game/gameState';
import { initialFieldNotes, parseFieldNotes } from '../src/game/fieldNotes';
import { habitats } from '../src/game/fieldNotes';
import { regions } from '../src/data/regions';

it('places each observation in its own region',()=>{
  for(const [id,h] of Object.entries(habitats))expect(regions[id as keyof typeof habitats].places.some(p=>p.id===h.place),id).toBe(true);
});
it('retains the local field journal on v39 import and exports independent copies',()=>{
  const game=initialGame();game.fieldNotes.visited.push('river');game.fieldNotes.fishing.A.push(0);
  const backup=makeBackup(game);
  expect(importBackup(backup,initialGame()).game.fieldNotes).toEqual(game.fieldNotes);
  backup.fieldNotes.visited.length=0;
  expect(importBackup({...backup,version:39},game).game.fieldNotes.visited).toEqual(['river']);
});
it('requires ownership to mount a paid item and checks imported plot and catch data',()=>{
  const base=initialFieldNotes();expect(()=>parseFieldNotes({...base,display:'hat-widebrim'})).toThrow();
  expect(parseFieldNotes({...base,display:'hat-widebrim'},['hat-widebrim']).display).toBe('hat-widebrim');
  for(const bad of [{growth:2},{seed:['lettuce']},{visited:[['town']]},{visited:['town','town']},{fishing:{A:[1,1],B:[]}}])
    expect(()=>parseFieldNotes({...base,...bad})).toThrow();
});
