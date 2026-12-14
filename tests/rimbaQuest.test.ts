import {expect,it} from 'vitest';
import {Scene} from 'three';
import {rimbaNavigation} from '../src/data/rimbaRegion';
import {findPath,walkable} from '../src/engine/navigation';
import {rimbaQuestView} from '../src/engine/rimbaQuestView';
import {nextCanopy,startCanopy} from '../src/game/canopyMission';
import {Patrol,patrols} from '../src/game/patrol';
import {approachSite,inReach,questArea,relays,rescueSites,spawnPoint,stageSites,WindTrial} from '../src/game/rimbaQuest';

for(const open of [false,true])for(const bridge of [false,true]){
  it(`keeps every checkpoint reachable on foot (C=${open}, bridge=${bridge})`,()=>{
    const base=rimbaNavigation(open,false,bridge);
    const count=base.obstacles.length;
    for(const route of ['tanah','kanopi','relay'] as const){
      const sites=route==='relay'?relays:rescueSites(route);
      for(const [i,site] of sites.entries()){
        const step=(['trail','ranger','wind','console'] as const)[i];
        const run=route==='relay'?undefined:{route,step,wind:null};
        const area=questArea(base,stageSites(sites,run));
        const start=spawnPoint(site,false),end=approachSite(site);
        expect(inReach(site,start)).toBe(false);
        expect(inReach(site,end)).toBe(true);
        expect(findPath(start,end,area).at(-1),site.name).toEqual(end);
        if(i&&step!=='console'){
          expect(findPath(approachSite(sites[i-1]),end,area).length,site.name).toBeGreaterThan(0);
        }
        if(site.kind!=='tracks')expect(walkable(site,area)).toBe(false);
      }
    }
    expect(base.obstacles).toHaveLength(count);
  });
}
for(const route of ['kanopi','tanah'] as const){
  it(`lets the player move away from a real drone on ${route} and return a pulse`,()=>{
    const sites=rescueSites(route),site=sites[0];
    const area=questArea(rimbaNavigation(),stageSites(sites,nextCanopy(startCanopy(route))));
    const player=spawnPoint(site,true);
    const drone=new Patrol('town',area,false,undefined,{x:site.x,z:site.z-4});
    drone.cores=1;
    expect(patrols.town.x).toBe(1);
    for(let frame=0;frame<600&&!drone.canPulse;frame++){
      if(drone.canShield&&player.x<site.x+2.2)player.x+=.1;
      expect(walkable(player,area)).toBe(true);
      drone.step(1/60,player);
    }
    expect(drone.health).toBe(3);
    expect(drone.counter()).toBe(true);
    expect(drone.phase).toBe('won');
  });
  it(`keeps the first prediction and wind evidence through the console on ${route}`,()=>{
    const wind=new WindTrial(route);
    wind.blow(wind.direction);expect(wind.record()).toBeNull();
    const wrong=route==='kanopi'?'timur':'barat';
    wind.prediction=wrong;wind.blow(wrong);
    expect(wind.record()).toBeNull();
    wind.blow(wind.direction);
    expect(wind.record()).toEqual({prediction:wrong,observed:wind.direction,revised:true});
    let run=nextCanopy({route,step:'wind',wind:null},wind.record());
    while(run.step!=='complete')run=nextCanopy(run);
    expect(run.wind).toEqual(wind.record());
    const sites=rescueSites(route),scene=new Scene(),view=rimbaQuestView(scene,sites);
    stageSites(sites,{route,step:'wind',wind:null});
    view.draw(.02,2,true,1,false,wind.direction,wind.observed);
    const ranger=scene.getObjectByName('rimba-ranger')!;
    expect(Math.sign(ranger.position.x-sites[2].x)).toBe(wind.direction==='barat'?1:-1);
    expect(ranger.visible).toBe(true);
    view.draw(.02,3,false,0,false,wind.direction);
    expect(ranger.visible).toBe(false);
    view.dispose();expect(scene.children).toHaveLength(0);
  });
}
