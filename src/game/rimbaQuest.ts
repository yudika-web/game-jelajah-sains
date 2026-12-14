import type {NavigationArea,Point} from '../engine/navigation';
import type {CanopyRun,Direction,Route} from './canopyMission';
import {safeWind} from './canopyMission';

export type Site=Point&{kind:'relay'|'tracks'|'radio'|'ranger'|'wind'|'console';name:string;action:string};
export const relays:Site[]=[
  {kind:'relay',name:'Pos Rimba',action:'Kirim ping di Pos Rimba',x:-81,z:4},
  {kind:'relay',name:'Relai Titian',action:'Kirim ping di Titian',x:-84,z:-40},
  {kind:'relay',name:'Antena jembatan',action:'Atur antena',x:-79,z:-47},
];
export const bridgePanel:Site={kind:'console',name:'Konsol jembatan',action:'Turunkan jembatan',x:-79,z:-52};
export function rescueSites(route:Route):Site[]{
  const upper=route==='kanopi';
  return [
    upper?{kind:'tracks',name:'Jejak roda',action:'Periksa jejak roda',x:-81,z:-58}
      :{kind:'radio',name:'Radio di akar',action:'Dengarkan radio',x:-82,z:-19},
    {kind:'ranger',name:'Lentera penjaga',action:'Hampiri lentera radio',x:upper?-84:-74,z:upper?-68:-29},
    {kind:'wind',name:'Stasiun angin',action:'Amati pita',x:upper?-81:-82,z:upper?-74:-34},
    bridgePanel,
  ];
}
export function fieldStep(run:CanopyRun){
  return ['trail','drone','ranger','wind','console'].includes(run.step);
}
export function siteIndex(run:CanopyRun){
  return run.step==='console'?3:run.step==='wind'?2:run.step==='ranger'?1:0;
}
export function stageSites(sites:Site[],run?:CanopyRun){
  if(!run||run.step==='trail')return sites;
  // Once found, the ranger waits on the hazardous side of the fan.
  if(run.step==='wind'){
    const [,ranger,station]=sites;
    ranger.x=station.x+(safeWind(run.route)==='barat'?2.25:-2.25);
    ranger.z=station.z+.25;
  }
  // The recovered radio and rescued ranger no longer block the trail.
  return sites.slice(run.step==='console'?2:1);
}
export function spawnPoint(site:Site,drone:boolean){
  return drone?approachSite(site):{x:site.x,z:site.z+(site===relays[0]?8:6)};
}
export function approachSite(site:Site){return {x:site.x,z:site.z+1.95};}
export function inReach(site:Site,p:Point){
  return Math.hypot(site.x-p.x,site.z-p.z)<=2.55;
}
export function questArea(base:NavigationArea,sites:Site[]){
  const props=sites.filter(site=>site.kind!=='tracks').map(s=>({
    x:s.x,z:s.z,width:s.kind==='wind'?3.3:s.kind==='ranger'?.8:1.48,depth:1.1,
  }));
  return {...base,obstacles:[...base.obstacles,...props]};
}

// Keep the first prediction even when the player tests several fan settings.
export class WindTrial{
  prediction?:Direction;
  observed?:Direction;
  private revised=false;
  constructor(readonly route:Route){}
  get direction(){return safeWind(this.route);}
  blow(direction:Direction){
    if(!this.prediction)return;
    this.observed=direction;
    if(direction!==this.direction)this.revised=true;
  }
  record(){
    if(!this.prediction||this.observed!==this.direction)return null;
    return {prediction:this.prediction,observed:this.observed,revised:this.revised||this.prediction!==this.observed};
  }
}
