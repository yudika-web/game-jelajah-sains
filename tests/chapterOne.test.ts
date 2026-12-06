import {expect,it} from 'vitest';
import {chapterComplete,nextChapterOne,parseChapterOne} from '../src/game/chapterOne';
import {initialGame,importBackup,makeBackup} from '../src/game/gameState';
import {explorerStats} from '../src/game/trainingArena';

it('merges expedition checkpoints independently and counts only the first completion of each mission',()=>{
  const game=initialGame();
  const legacy=makeBackup(game);
  const a01=makeBackup(game);
  a01.expedition={...game.expedition,chapterOne:{A01:3,A02:1}};
  const current=importBackup(a01,game).game;
  expect(nextChapterOne(current.expedition.chapterOne)).toBe('A02');
  expect(importBackup(legacy,current).game.expedition.chapterOne).toEqual({A01:3,A02:1});
  const a02=makeBackup(game);
  a02.expedition={...game.expedition,chapterOne:{A01:0,A02:3}};
  const both=importBackup(a02,current).game;
  expect(chapterComplete(both.expedition.chapterOne,'A01')).toBe(true);
  expect(nextChapterOne(both.expedition.chapterOne)).toBe('A03');
  expect(explorerStats(importBackup(a02,both).game.expedition)).toEqual({level:2,xp:200});
  both.expedition.canopy={campaign:{route:'kanopi',step:'complete',wind:{prediction:'barat',observed:'barat',revised:false}}};
  expect(explorerStats(both.expedition)).toEqual({level:3,xp:300});
  expect(()=>parseChapterOne({A02:4})).toThrow();
});
