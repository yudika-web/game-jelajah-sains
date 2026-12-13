import {expect,it} from 'vitest';
import {PerspectiveCamera,Vector3} from 'three';
import {DuelCamera} from '../src/engine/duelCamera';
import {gardenNavigation} from '../src/data/regions';
import {GardenDuel,gardenCourt} from '../src/game/gardenDuel';

const duel=()=>new GardenDuel({...gardenNavigation,bounds:gardenCourt},{gear:null,skill:null,extraTime:0},2,false);
for(const [width,height] of [[320,568],[390,700],[844,390],[568,320],[890,470],[1366,768]]){
  it('keeps paired drones, markers and the player in view at '+width+'×'+height,()=>{
    const b=duel(),camera=new PerspectiveCamera(48,width/height,.1,110),framing=new DuelCamera(camera);
    const header=height<500?74:92;
    for(const x of [-3.45,0,3.45])for(const z of [-1,2.55]){
      const p={x,z};
      for(let i=0;i<6;i++)b.step(.2,p);
      framing.frame(b,p,width,height,header,.016,false);
      const check=(v:Vector3)=>{
        v.project(camera);
        expect(Math.abs(v.x)).toBeLessThan(1);
        const y=height*(1-v.y)/2;
        expect(y).toBeGreaterThan(header);
        expect(y).toBeLessThan(height);
      };
      check(new Vector3(x,0,z));check(new Vector3(x,2,z));
      for(const drone of [b.enemy,b.wing]){
        check(new Vector3(drone.x-1.7,2.5,drone.z));
        check(new Vector3(drone.x+1.7,2.5,drone.z));
        const m=framing.marker(drone,width,height,header);
        expect(m.y-22).toBeGreaterThanOrEqual(header);
        expect(m.edge).toBe('');
      }
    }
  });
}
it('points to the offscreen attacker and allows picking the body after changing focus',()=>{
  const b=duel(),camera=new PerspectiveCamera(48,390/700,.1,110),framing=new DuelCamera(camera);
  const p={x:2.4,z:0};
  for(let i=0;i<6;i++)b.step(.2,p);
  framing.focused=true;
  framing.frame(b,p,390,700,90,.016,true);
  expect(framing.marker(b.wing,390,700,90).edge).toBe('left');
  b.select('B');
  framing.frame(b,p,390,700,90,.016,true);
  expect(framing.marker(b.wing,390,700,90).edge).toBe('');
  const pos=new Vector3(b.wing.x,2,b.wing.z).project(camera);
  expect(framing.pick(b,(pos.x+1)*195,(1-pos.y)*350,390,700)).toBe('B');
  expect(framing.pick(b,0,699,390,700)).toBeNull();
});
