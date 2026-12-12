// Visual time belongs to the current session. No mission, save or experiment reads this clock.
export const hours = {auto:'Otomatis', dawn:'Fajar', day:'Siang', dusk:'Senja', night:'Malam'};
export const skies = {auto:'Dinamis', clear:'Cerah', cloud:'Berawan', rain:'Hujan', mist:'Berkabut'};
export type Period = Exclude<keyof typeof hours,'auto'>;
export type Weather = Exclude<keyof typeof skies,'auto'>;
export type ClimateSettings = {time:keyof typeof hours, weather:keyof typeof skies};
const key='jelajah-sains.climate.v1';
const fixedHours={dawn:6,day:12,dusk:18,night:22};
export function climateSettings(time:unknown, weather:unknown):ClimateSettings {
  return {
    time:typeof time==='string' && Object.hasOwn(hours,time) ? time as keyof typeof hours : 'auto',
    weather:typeof weather==='string' && Object.hasOwn(skies,weather) ? weather as keyof typeof skies : 'auto',
  };
}
export function loadClimate(){
  try {
    const raw=JSON.parse(localStorage.getItem(key)??'null');
    return climateSettings(raw?.time,raw?.weather);
  } catch { return climateSettings('auto','auto'); }
}
export function saveClimate(settings:ClimateSettings){
  try { localStorage.setItem(key,JSON.stringify(settings)); return true; }
  catch { return false; }
}

const daylight:readonly [number, Period][]=[
  [0,'night'],[4.5,'night'],[6,'dawn'],[8,'day'],[16,'day'],[18,'dusk'],[19.5,'night'],[24,'night']
];
const forecast:readonly [number, Weather][]=[
  [0,'clear'],[32,'clear'],[50,'cloud'],[72,'cloud'],[88,'rain'],[121,'rain'],
  [139,'cloud'],[156,'mist'],[182,'mist'],[210,'clear']
];
function smooth(t:number){return t*t*(3-2*t);}
function interval<T>(points:readonly [number,T][],now:number) {
  let i=0;
  while(i<points.length-2 && now>=points[i+1][0])i++;
  return i;
}

export class Climate {
  private clock=0;
  private cycle=0;
  motion=0;
  hour=8;
  from:Period='day';
  to:Period='day';
  blend=0;
  weather:Weather='clear';
  clouds=0;
  rain=0;
  mist=0;
  get period(){return this.blend<.5?this.from:this.to;}
  get timeLabel(){
    const minutes=Math.floor(this.hour*60);
    return String(Math.floor(minutes/60)).padStart(2,'0')+'.'+String(minutes%60).padStart(2,'0');
  }
  constructor(public settings:ClimateSettings=climateSettings('auto','auto')){this.advance(0,true);}
  advance(seconds:number,reduced:boolean){
    const dt=Number.isFinite(seconds)?Math.max(0,seconds):0;
    if(!reduced)this.motion=(this.motion+dt)%1200;
    const {time,weather}=this.settings;
    if(time==='auto')this.clock=(this.clock+dt)%480;
    this.hour=time==='auto'?(8+this.clock/20)%24:fixedHours[time];
    const d=interval(daylight,this.hour);
    this.from=daylight[d][1]; this.to=daylight[d+1][1];
    this.blend=smooth((this.hour-daylight[d][0])/(daylight[d+1][0]-daylight[d][0]));
    if(weather==='auto')this.cycle=(this.cycle+dt)%210;
    const w=interval(forecast,this.cycle);
    const a=weather==='auto'?forecast[w][1]:weather;
    const b=weather==='auto'?forecast[w+1][1]:weather;
    const ratio=smooth((this.cycle-forecast[w][0])/(forecast[w+1][0]-forecast[w][0]));
    this.weather=ratio<.5?a:b;
    this.clouds=(a==='clear'?0:1-ratio)+(b==='clear'?0:ratio);
    this.rain=(a==='rain'?1-ratio:0)+(b==='rain'?ratio:0);
    this.mist=(a==='mist'?1-ratio:0)+(b==='mist'?ratio:0);
  }
}
