import {Plane,Raycaster,Vector2,Vector3,WebGLRenderer} from 'three';
import {crystalView} from '../engine/crystalView';
import {MovementController,analogInput} from '../engine/movement';
import {findPath,type Point} from '../engine/navigation';
import {AdventureDisplay,type DisplayOptions} from '../engine/adventureDisplay';
import {approach,caveArea,caveXP,chambers,doors,openSun,rotate,routes,solved,spawn,traceBeam,
  type CaveProgress,type Room,type Route} from './crystalCave';
import type {Appearance} from './appearance';
import './crystal.css';

interface Options extends DisplayOptions{
  progress:CaveProgress;appearance?:Appearance;reduced:boolean;
  leave():void;save(p:CaveProgress):Promise<boolean>;cue(positive:boolean):void;
}
const dist=(p:Point,q:Point)=>Math.hypot(p.x-q.x,p.z-q.z);
export function mountCrystal(root:HTMLElement,c:Options){
  root.innerHTML=`<section id="cave" aria-label="Gua Kristal">
    <header><div><small id="cave-progress"></small><strong id="cave-title"></strong></div>
      <button id="cave-back">Simpang</button><button id="cave-menu">Jeda</button></header>
    <div id="cave-stage"><canvas aria-hidden="true"></canvas><div id="cave-pins"></div></div>
    <div id="cave-tip" role="status"></div>
    <div id="cave-stick" aria-label="Joystick"><i></i></div>
    <button id="cave-action"></button>
    <div id="cave-sheet" hidden></div></section>`;
  const get=(s:string)=>root.querySelector<HTMLElement>('#cave-'+s)!;
  const hud=root.querySelector<HTMLElement>('#cave')!,canvas=root.querySelector('canvas')!;
  const pins=get('pins'),sheet=get('sheet'),tip=get('tip'),action=get('action'),stick=get('stick');
  const events=new AbortController(),{signal}=events;
  const view=crystalView(c.appearance);
  const renderer=new WebGLRenderer({canvas,antialias:true,powerPreference:'low-power'});
  const display=new AdventureDisplay(renderer,c);
  const mover=new MovementController(),keys=new Set<string>();
  let practice:CaveProgress|undefined;
  let state=c.progress,pos=spawn(),area=caveArea(state.room),path:Point[]=[];
  let objects:Point[]=[],focus=-1,arrival=-1,stickId=-1,input={x:0,z:0};
  let busy=false,disposed=false,frame=0,last=0,dirty=true;
  const set=(el:HTMLElement,text:string)=>{if(el.textContent!==text)el.textContent=text;};
  const paused=()=>busy||!sheet.hidden||disposed;
  const locked=(id:Route)=>id==='sun'&&!openSun(state);
  const complete=()=>state.room!=='hall'&&solved(state,state.room);
  function stop(){
    keys.clear();input={x:0,z:0};stickId=-1;stick.firstElementChild!.removeAttribute('style');
    path=[];arrival=-1;mover.stop();dirty=true;
  }
  function positions(){
    const hall=state.room==='hall';
    objects.forEach((p,i)=>{
      const v=new Vector3(p.x,hall?1.1:2.45,p.z).project(view.camera);
      const el=pins.children[i] as HTMLElement;
      el.style.left=(1+v.x)*50+'%';el.style.top=(1-v.y)*50+'%';
    });
  }
  function resize(){
    const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);
    display.resize(w,h,devicePixelRatio,matchMedia('(pointer:coarse)').matches);view.resize(w/h);positions();dirty=true;
  }
  function layout(){
    const room=state.room,hall=room==='hall';
    const profile=practice??state;
    hud.dataset.room=room;
    hud.dataset.mode=practice?'practice':'story';
    hud.dataset.lit=String(complete());
    set(get('title'),hall?'Simpang Kristal':chambers[room].name);
    set(get('progress'),practice?'LATIHAN · TANPA XP':'GUA KRISTAL  ·  '+routes.filter(r=>solved(profile,r)).length+'/3  ·  '+caveXP(profile)+' XP');
    get('back').hidden=hall;
    objects=hall?routes.map(r=>doors[r]):chambers[room].mirrors;
    pins.replaceChildren();
    objects.forEach((_,i)=>{
      const b=document.createElement('button'),id=routes[i];
      if(hall){
        b.dataset.gate=id;b.disabled=locked(id);
        b.textContent=(b.disabled?'Terkunci':solved(state,id)?'✓ ':'')+(b.disabled?'':chambers[id].name.split(' ').pop());
        b.setAttribute('aria-label',chambers[id].name);
      }else{
        b.dataset.mirror=String(i);b.textContent=String(i+1);b.disabled=complete();
        b.setAttribute('aria-label','Cermin '+(i+1));
      }
      b.onclick=()=>choose(i);pins.append(b);
    });
    positions();view.layout(state);dirty=true;
    set(tip,hall?caveXP(state)===200?'Ketiga kristal menyala. Masuk kembali untuk berlatih.':openSun(state)?'Gerbang Surya terbuka. Pilih gerbang untuk masuk.':'Pilih Azur atau Kecubung untuk membuka Surya.':
      complete()?practice?'Latihan selesai. XP dan progres tetap.':'Kristal menyala! Progres tersimpan.':'Arahkan sinar ke kristal jingga. Pilih nomor cermin untuk mendekat.');
    controls();
  }
  function controls(){
    const hall=state.room==='hall';
    let near=-1,range=2.04;
    for(let i=0;i<objects.length;i++){
      const d=dist(pos,objects[i]);
      if(d<range){near=i;range=d;}
    }
    focus=near;
    const label=complete()?'Ke simpang':arrival>=0?'Berhenti':near<0?hall?'Pilih jalur':'Petunjuk':
      hall?locked(routes[near])?'Terkunci':'Masuk':'Putar '+(near+1);
    set(action,label);if(hud.dataset.focus!==String(focus))hud.dataset.focus=String(focus);
    for(let i=0;i<pins.children.length;i++)pins.children[i].classList.toggle('near',i===near);
  }
  function closeSheet(){
    sheet.hidden=true;sheet.replaceChildren();last=0;dirty=true;
    for(const el of hud.children)if(el!==sheet)(el as HTMLElement).inert=false;
    get('menu').focus({preventScroll:true});
  }
  function menu(win=0){
    if(paused())return;
    stop();
    const room=state.room;
    const title=win?room==='sun'?'Jantung Surya menyala!':'Kristal menyala!':'Jelajah dijeda';
    const hint=room==='hall'?'Pilih salah satu gerbang samping untuk membuka Jantung Surya. Kamu dapat kembali untuk menyelesaikan cabang kedua.':
      'Cermin miring membelokkan sinar 90°. Ikuti cahaya dari sumber di kiri. Putar cermin terakhir yang terkena sinar bila arah berikutnya menjauhi sasaran.';
    sheet.innerHTML=`<div><small>GUA KRISTAL · ${caveXP(practice??state)} XP</small><strong>${title}</strong>
      <p>${win?'+'+win+' XP tersimpan. '+(caveXP(state)===200?'Ketiga kristal sudah menyala!':room==='sun'?'Kamu berhasil menerangi gua.':'Gerbang Surya kini terbuka.'):hint}</p>
      ${!win?`<p>Gerak dengan joystick, WASD atau ketuk lantai. Ketuk gerbang atau nomor cermin untuk mendekat. Tekan F atau tombol aksi untuk berinteraksi. ${practice?'Latihan tidak mengubah progres.':'Susunan cermin tersimpan otomatis.'}</p>`:''}
      <button id="cave-resume">${win?'Lihat ruangan':'Lanjutkan'}</button>
      ${complete()?'<button id="cave-replay">Latih ulang · tanpa XP</button>':''}
      ${room==='hall'?'':'<button id="cave-hall">Kembali ke simpang</button>'}
      <button id="cave-leave">Ke Pusat Misi</button></div>`;
    for(const el of hud.children)if(el!==sheet)(el as HTMLElement).inert=true;
    sheet.hidden=false;get('resume').onclick=closeSheet;get('resume').focus({preventScroll:true});
    get('leave').onclick=c.leave;
    if(room!=='hall'&&complete())get('replay').onclick=()=>{
      practice??=state;
      state={...state,angles:{...state.angles,[room]:chambers[room].start}};
      pos=spawn();closeSheet();layout();
    };
    if(room!=='hall')get('hall').onclick=()=>{closeSheet();enter('hall');};
  }
  async function commit(next:CaveProgress){
    if(paused()||next===state)return;
    stop();
    if(practice){
      if(next.room!=='hall'){
        state=next;layout();c.cue(complete());return;
      }
      state=practice;practice=undefined;
      next={...state,room:'hall'};
    }
    busy=true;set(tip,'Menyimpan…');
    const saved=await c.save(next);
    busy=false;if(disposed)return;
    if(!saved){set(tip,'Progres belum tersimpan.');return;}
    const reward=caveXP(next)-caveXP(state);
    if(state.room!==next.room){pos=spawn();area=caveArea(next.room);}
    state=next;layout();c.cue(!!reward);
    if(reward)menu(reward);
    else if(document.hidden||!document.hasFocus())menu();
  }
  function enter(room:Room){
    if(room==='sun'&&locked(room))return;
    void commit({...state,room});
  }
  function choose(i:number){
    if(paused()||!objects[i]||complete())return;
    const hall=state.room==='hall',id=routes[i];
    if(hall&&locked(id)){set(tip,'Pulihkan satu kristal di gerbang samping.');return;}
    if(dist(pos,objects[i])<2.04){
      if(hall)enter(id);else void commit(rotate(state,i));
      return;
    }
    stop();path=findPath(pos,approach(objects[i]),area);
    if(path.length)arrival=i;
    else set(tip,'Geser sedikit lalu pilih kembali.');
  }
  function use(){
    if(paused())return;
    if(complete())enter('hall');
    else if(arrival>=0)stop();
    else if(focus>=0)choose(focus);
    else if(state.room==='hall')set(tip,'Ketuk nama gerbang atau tekan angka 1, 2 atau 3.');
    else{
      const beam=traceBeam(state.room,state.angles[state.room]);
      set(tip,'Sinar terakhir menyentuh cermin '+(beam.hits.at(-1)!+1)+'. Coba arah pantul yang lain.');
    }
  }
  action.onclick=use;get('menu').onclick=()=>menu();get('back').onclick=()=>enter('hall');
  const ray=new Raycaster(),floor=new Plane(new Vector3(0,1,0),0);
  canvas.onpointerdown=e=>{
    if(paused())return;
    const r=canvas.getBoundingClientRect(),point=new Vector3();
    ray.setFromCamera(new Vector2((e.clientX-r.left)*2/r.width-1,1-(e.clientY-r.top)*2/r.height),view.camera);
    if(!ray.ray.intersectPlane(floor,point))return;
    const i=objects.findIndex(p=>dist(p,point)<1.15);
    if(i>=0){choose(i);return;}
    stop();path=findPath(pos,{x:point.x,z:point.z},area);
  };
  stick.onpointerdown=e=>{
    if(paused()||stickId!==-1)return;
    stop();stickId=e.pointerId;stick.setPointerCapture(stickId);moveStick(e);
  };
  function moveStick(e:PointerEvent){
    if(e.pointerId!==stickId)return;
    const r=stick.getBoundingClientRect(),size=r.width*.33;
    input=analogInput((e.clientX-r.left-r.width/2)/size,(e.clientY-r.top-r.height/2)/size);
    (stick.firstElementChild as HTMLElement).style.transform='translate('+input.x*size+'px,'+input.z*size+'px)';
  }
  stick.onpointermove=moveStick;
  stick.onlostpointercapture=e=>{if(e.pointerId===stickId)stop();};
  const direction:Record<string,string>={w:'w',a:'a',s:'s',d:'d',arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d'};
  window.addEventListener('keydown',e=>{
    const key=e.key.toLowerCase();
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(key==='escape'||key==='p'){
      e.preventDefault();e.stopImmediatePropagation();
      if(!e.repeat){if(sheet.hidden)menu();else closeSheet();}return;
    }
    if(!sheet.hidden)return;
    e.stopImmediatePropagation();
    if(paused())return;
    if(Object.hasOwn(direction,key)){
      e.preventDefault();arrival=-1;path=[];keys.add(direction[key]);
    }else if(!e.repeat){
      if(key==='e'||key==='f')use();
      if(/^[1-4]$/.test(key))choose(Number(key)-1);
    }
  },{capture:true,signal});
  window.addEventListener('keyup',e=>keys.delete(direction[e.key.toLowerCase()]),{signal});
  window.addEventListener('blur',()=>menu(),{signal});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)menu();},{signal});
  function animate(now:number){
    frame=requestAnimationFrame(animate);
    if(paused()){display.pause();last=0;if(!dirty)return;}
    const x=input.x+Number(keys.has('d'))-Number(keys.has('a'));
    const z=input.z+Number(keys.has('s'))-Number(keys.has('w'));
    const idle=!x&&!z&&!path.length&&!mover.speed&&arrival<0;
    if(!dirty&&idle&&c.reduced){last=0;display.pause();return;}
    if(!dirty&&!display.tick(now,idle))return;
    const dt=last?Math.min(.15,(now-last)/1000):0;
    last=now;
    const step=mover.step(pos,{x,z},0,false,path,paused()?0:dt,area);
    if(arrival>=0&&(step.arrived||step.blocked)){
      const i=arrival;arrival=-1;
      if(step.arrived&&state.room==='hall')choose(i);
      else if(step.arrived)set(tip,'Cermin '+(i+1)+' siap diputar. Tekan Putar atau F.');
    }
    if(!paused())controls();
    dirty=false;view.draw(pos,step.dx,step.dz,dt,c.reduced);
    renderer.render(view.scene,view.camera);
  }
  const observer=new ResizeObserver(resize);
  observer.observe(canvas);layout();resize();frame=requestAnimationFrame(animate);
  return ()=>{
    disposed=true;events.abort();observer.disconnect();cancelAnimationFrame(frame);
    view.dispose();renderer.dispose();renderer.forceContextLoss();hud.remove();
  };
}
