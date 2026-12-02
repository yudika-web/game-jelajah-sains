import { describe, expect, test } from 'vitest';
import { classAllows, classConfig, classFirstPlace, classGameScope, classLaunch, classSelectedAttempt, extraClassTargets, initialClassRun, checkClassRun, resetClassAttempt, type ClassTarget } from '../src/game/classroom';
import { initialGame } from '../src/game/gameState';
import { missionRecords } from '../src/game/missionRecords';
import { regionOf, regions } from '../src/data/regions';
import { walkable } from '../src/engine/navigation';

const config = classConfig({ grade:'VII', code:' a-12 ', target:'M09-E2', start:'first', help:'guided', minutes:15, sideMissions:false });

describe('local class settings, supported exercises and placement', () => {
  test('validates class and normalizes group codes', () => {
    expect(config.code).toBe('A-12');
    for (const patch of [{code:'<html>'},{code:''},{minutes:0},{minutes:180.5},{target:'M25'},{grade:'X'},{help:'unknown'}]) {
      expect(()=>classConfig({...config,...patch})).toThrow();
    }
    expect(classConfig({...config,minutes:null}).minutes).toBeNull();
  });
  test('every runnable chapter and episode offers a safe start close to its first activity', () => {
    const targets = new Set<ClassTarget>([...Object.keys(missionRecords) as ClassTarget[], ...extraClassTargets.map(([id])=>id)]);
    for (const target of targets) {
      const launch = classLaunch(target,'first'), place = classFirstPlace(target);
      const region = regions[regionOf(place)];
      const object = region.places.find(candidate=>candidate.id===place)!;
      expect(walkable(launch.point,region.navigation), target).toBe(true);
      expect(Math.hypot(launch.point.x-object.x,launch.point.z-object.z), target).toBeLessThan(2.5);
      expect(classLaunch(target,'post').point, target).toEqual(region.spawn);
    }
  });
  test('restricts a single episode and enables additional missions only when configured', () => {
    expect(classAllows(config,'M09')).toBe(true);
    expect(classAllows(config,'S01')).toBe(false);
    expect(classAllows({...config,sideMissions:true},'S01')).toBe(true);
    expect(classAllows({...config,target:'M17'},'M17-E3')).toBe(true);
    expect(classAllows({...config,target:'M17-E1'},'M17-E3')).toBe(false);
    expect(classSelectedAttempt(config,'M09')).toBe('M09-E2');
    expect(()=>checkClassRun({...initialClassRun(),attempts:{M01:2}},config)).toThrow();
  });
  test('scope and retry keep the unrelated class activity, source data and adventure settings separate', () => {
    const adventure = initialGame();
    const session = {...adventure, S01:{...adventure.S01,accepted:true}, M01:{...adventure.M01,accepted:true}};
    const scoped = classGameScope(session,{...config,sideMissions:true});
    expect(scoped.S01.accepted).toBe(true);
    expect(scoped.M01.accepted).toBe(false);
    expect(resetClassAttempt(scoped,'M09-E2').S01).toEqual(scoped.S01);
    expect(resetClassAttempt(scoped,'S01').S01).toEqual(initialGame().S01);
    expect(session.M01.accepted).toBe(true);
  });
});
