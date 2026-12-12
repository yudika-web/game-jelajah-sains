import {describe,it,expect,vi,afterEach} from 'vitest';
import {Climate,climateSettings,loadClimate,saveClimate} from '../src/game/climate';

describe('visual field clock',()=>{
  afterEach(()=>vi.unstubAllGlobals());
  it('cycles once per 480 seconds and crosses midnight',()=>{
    const c=new Climate();
    for(const [elapsed,label,period] of [[0,'08.00','day'],[200,'18.00','dusk'],[120,'00.00','night'],[120,'06.00','dawn'],[40,'08.00','day']] as const){
      c.advance(elapsed,false);
      expect([c.timeLabel,c.period]).toEqual([label,period]);
    }
  });
  it('blends cloud, rain and mist continuously, including the loop boundary',()=>{
    const c=new Climate(),seen=new Set();
    for(let i=0;i<420;i++){
      const {clouds,rain,mist}=c;
      c.advance(1,false);seen.add(c.weather);
      for(const change of [c.clouds-clouds,c.rain-rain,c.mist-mist])expect(Math.abs(change)).toBeLessThan(.1);
      expect(c.rain+c.mist).toBeLessThanOrEqual(c.clouds);
    }
    expect([...seen]).toEqual(['clear','cloud','rain','mist']);
    expect(c.clouds).toBe(0);
  });
  it('freezes the independent presets and resumes the previous automatic phase',()=>{
    const c=new Climate({time:'night',weather:'auto'});
    c.advance(105,true);
    expect([c.hour,c.rain,c.motion]).toEqual([22,1,0]);
    c.settings={time:'auto',weather:'clear'};c.advance(200,false);
    expect([c.hour,c.rain,c.motion]).toEqual([18,0,200]);
    c.settings.weather='auto';c.advance(0,false);
    expect(c.rain).toBe(1);
    const before={...c};
    for(const dt of [0,-1,Infinity,NaN])c.advance(dt,false);
    expect({...c}).toEqual(before);
  });
  it('allows only known strings and tolerates blocked or corrupt storage',()=>{
    const auto={time:'auto',weather:'auto'};
    expect(climateSettings('constructor',['rain'])).toEqual(auto);
    expect(loadClimate()).toEqual(auto);
    expect(saveClimate(new Climate().settings)).toBe(false);
    const getItem=vi.fn().mockReturnValueOnce('{').mockReturnValueOnce('{"time":"dusk","weather":"__proto__"}');
    vi.stubGlobal('localStorage',{getItem});
    expect(loadClimate()).toEqual(auto);
    expect(loadClimate()).toEqual({time:'dusk',weather:'auto'});
  });
});
