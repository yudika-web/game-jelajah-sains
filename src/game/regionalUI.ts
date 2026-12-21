import {Plane,Raycaster,Vector2,Vector3,WebGLRenderer} from 'three';
import {analogInput} from '../engine/movement';
import {portrait,regionalView} from '../engine/regionalView';
import {AdventureDisplay,type DisplayOptions} from '../engine/adventureDisplay';
import type {Appearance} from './appearance';
import {budget,treeLabel,spent,blankTree} from './talentTree';
import type {Profile} from './explorerKit';
import {bosses,bossIds,bossXP,limit,RegionalDuel,type BossId,type BossRecord} from './regionalBoss';
import {tempoLabels,type CombatTempo} from './combatTempo';
import './regional.css';

interface Context extends DisplayOptions{
  record:BossRecord;appearance?:Appearance;reduced:boolean;
  tempo:CombatTempo;profile():Profile;tree(tempo:CombatTempo):void;
  save(record:BossRecord):Promise<boolean>;leave():void;cue(warning:boolean):void;
}
const button=(id:string,text:string)=>`<button type="button" id="rb-${id}">${text}</button>`;
const set=(el:HTMLElement,s:string)=>{if(el.textContent!==s)el.textContent=s;};
export function mountBosses(root:HTMLElement,c:Context){
  root.innerHTML=`<section id="rb" aria-label="Bos wilayah">
    <div id="rb-play" hidden>
      <header><div><small id="rb-phase"></small><strong id="rb-title"></strong></div>
        <div id="rb-vitals"></div>${button('pause','Jeda')}<i id="rb-time"></i></header>
      <div id="rb-stage"><canvas aria-hidden="true"></canvas></div>
      <div id="rb-tip" role="status"></div>
      <div id="rb-stick" aria-label="Joystick"><i></i></div>
      <div id="rb-pad">
        <button id="rb-dash" title="Hindar (Spasi)"><svg viewBox="0 0 32 32"><path d="m7 5 11 11-11 11m11-22 11 11-11 11M2 12h6m-6 8h6"/></svg>Hindar</button>
        <button id="rb-pulse" title="Pulsa (F)"><svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="4"/><path d="M9 9Q2 16 9 23M23 9Q30 16 23 23M5 5Q-5 16 5 27M27 5Q37 16 27 27"/></svg>Pulsa</button>
      </div>
    </div>
    <div id="rb-lobby"></div><div id="rb-sheet" hidden></div>
  </section>`;
  const hud=root.querySelector<HTMLElement>('#rb')!,canvas=hud.querySelector('canvas')!;
  const el=(name:string)=>hud.querySelector<HTMLElement>('#rb-'+name)!;
  const bind=(name:string,fn:()=>void)=>el(name).onclick=fn;
  const play=el('play'),sheet=el('sheet'),lobby=el('lobby'),stick=el('stick');
  const dash=el('dash') as HTMLButtonElement,pulse=el('pulse') as HTMLButtonElement;
  const renderer=new WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
  const display=new AdventureDisplay(renderer,c);
  const images=new Map(bossIds.map(id=>[id,portrait(renderer,id)]));
  const events=new AbortController(),{signal}=events;
  const keys=new Set<string>();
  let record=c.record,duel:RegionalDuel|undefined,view:ReturnType<typeof regionalView>|undefined;
  let joy={x:0,z:0},pointer=-1,frame=0,last=0,busy=false,disposed=false,tempo=c.tempo;
  const active=()=>!!duel&&!busy&&!disposed&&sheet.hidden&&!duel.done;
  function clear(){
    pointer=-1;keys.clear();joy={x:0,z:0};stick.firstElementChild!.removeAttribute('style');
    if(duel)duel.target=undefined;
    last=0;display.pause();
  }
  function openLobby(){
    clear();cancelAnimationFrame(frame);play.hidden=sheet.hidden=true;lobby.hidden=false;
    view?.dispose();view=undefined;duel=undefined;hud.dataset.beat='lobby';
    const p=c.profile(),free=budget(p.level)-spent(p.kit.tree??blankTree());
    lobby.innerHTML=`<section>
      <div class="rb-top"><div><small>EKSPEDISI 2.0 · ${bossXP(record)} XP</small><h2>Bos wilayah</h2></div>
      ${button('leave','Pusat Misi')}</div>
      <div id="rb-list">${bossIds.map(id=>{
        const meta=bosses[id],n=record[id];
        return `<button data-boss="${id}" style="--tone:${meta.color}">
          <img alt="" src="${images.get(id)}">
          <span><small>${meta.place}</small><strong>${meta.name}</strong><em>${meta.hint}</em>
          <b>${n===3?'✓ Tuntas · Main lagi':n?'Lanjut fase '+(n+1):'Mulai fase 1'} ›</b></span>
        </button>`;
      }).join('')}</div>
      <div class="rb-rules">
      <button id="rb-tree">Pohon kemampuan<span>${free?free+' poin tersisa':treeLabel(p.kit.tree)} ›</span></button>
      <span>Hindari bidang merah, lalu balas dengan <b>Pulsa</b> saat inti hijau.</span>
      <label>Tempo <select id="rb-tempo">${Object.entries(tempoLabels).map(([key,name])=>`<option value="${key}">${name}</option>`).join('')}</select></label></div></section>`;
    const select=el('tempo') as HTMLSelectElement;
    select.value=tempo;select.onchange=()=>tempo=select.value as CombatTempo;
    bind('leave',c.leave);bind('tree',()=>c.tree(tempo));
    lobby.querySelectorAll<HTMLButtonElement>('[data-boss]').forEach((btn,i)=>{
      const id=bossIds[i];
      btn.onclick=()=>start(id,record[id]===3?1:record[id]+1);
    });
    lobby.scrollTop=0;el('leave').focus({preventScroll:true});
  }
  function resize(){
    if(!view||!duel)return;
    const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);
    display.resize(w,h,devicePixelRatio,matchMedia('(pointer:coarse)').matches);view.resize(w/h);
    view.draw(duel,0,c.reduced);renderer.render(view.scene,view.camera);
  }
  function start(id:BossId,phase:number){
    if(disposed||busy)return;
    clear();cancelAnimationFrame(frame);lobby.hidden=sheet.hidden=true;play.hidden=play.inert=false;
    duel=new RegionalDuel(id,phase,tempo,c.profile().adventure);
    view??=regionalView(id,c.appearance);
    hud.dataset.boss=id;hud.dataset.phase=String(phase);
    set(el('title'),bosses[id].name);set(el('phase'),'FASE '+phase+'/3 · '+bosses[id].phases[phase-1]);
    resize();update(duel);frame=requestAnimationFrame(loop);
  }
  function resume(){
    if(!duel||duel.done||sheet.hidden)return;
    last=0;sheet.hidden=true;play.inert=false;frame=requestAnimationFrame(loop);
  }
  function menu(reward=0){
    const b=duel;
    if(!b||!sheet.hidden||disposed||busy)return;
    cancelAnimationFrame(frame);clear();play.inert=true;
    const won=b.beat==='clear',lost=b.beat==='lost',meta=bosses[b.id];
    const title=lost?'Energi habis':won?b.phase===3?meta.name+' ditaklukkan':'Fase '+b.phase+' selesai':'Pertarungan dijeda';
    const p=c.profile(),free=budget(p.level)-spent(p.kit.tree??blankTree());
    const reminder=free?' '+free+' poin tersedia di Pohon kemampuan.':'';
    const info=won?(reward?'+50 XP tersimpan. ':'Fase ini sudah pernah diselesaikan. ')+(b.phase<3?'Berikutnya, '+meta.phases[b.phase]+'.':'Ketiga fase sudah selesai.')+reminder:
      meta.hint+' Gerakkan pemain dengan joystick, WASD atau ketuk lantai. Hindar (Spasi) tersedia '+(b.talents.agile?'dua kali':'sekali')+' tiap serangan. Tanpa arah, pemain mencari ruang aman. Tekan Pulsa (F) saat inti terbuka.';
    sheet.innerHTML=`<section><small>${meta.place} · ${tempoLabels[tempo]}</small><strong>${title}</strong>
      <p>${info}</p>${p.kit.tree&&spent(p.kit.tree)?'<p>'+treeLabel(p.kit.tree)+'</p>':''}${button('next',lost?'Coba lagi':won?b.phase===3?'Pilih bos':'Lanjut fase '+(b.phase+1):'Lanjut bermain')}
      ${lost&&tempo!=='relaxed'?button('slow','Ulangi · Santai'):''}
      ${won&&b.phase===3?'':button('select','Pilih bos')}
      ${button('exit','Ke Pusat Misi')}</section>`;
    sheet.hidden=false;
    bind('next',()=>{if(lost)start(b.id,b.phase);else if(!won)resume();else if(b.phase===3)openLobby();else start(b.id,b.phase+1);});
    if(el('slow'))bind('slow',()=>{tempo='relaxed';start(b.id,b.phase);});
    if(el('select'))bind('select',openLobby);
    bind('exit',c.leave);el('next').focus({preventScroll:true});
  }
  async function finish(b:RegionalDuel){
    if(b.beat!=='clear'||record[b.id]>=b.phase){menu();return;}
    busy=true;clear();set(el('tip'),'Menyimpan fase…');
    const next={...record,[b.id]:b.phase};
    const ok=await c.save(next);busy=false;
    if(disposed)return;
    if(!ok){set(el('tip'),'Progres belum tersimpan.');return;}
    record=next;menu(50);
  }
  function update(b:RegionalDuel){
    const beat=b.beat;
    if(hud.dataset.beat!==beat)hud.dataset.beat=beat;
    if(hud.dataset.hp!==String(b.health))hud.dataset.hp=String(b.health);
    if(hud.dataset.cores!==String(b.cores))hud.dataset.cores=String(b.cores);
    set(el('vitals'),'♥'.repeat(b.health)+'♡'.repeat(b.maxHealth-b.health)+'  '+'◆'.repeat(b.cores)+'◇'.repeat(2-b.cores));
    const tip=beat==='approach'?'Bersiap · Gerak dengan joystick atau WASD':
      beat==='warn'?bosses[b.id].tips[b.phase-1]:beat==='strike'?b.id==='manta'?'Tunggu ombak lewat!':'Serangan masuk!':
      beat==='exposed'?b.quickShot?'Kilatan · Pulsa ganda sekarang!':b.shielded?'Serangan tertahan · Balas sekarang!':'Inti terbuka · Pulsa sekarang!':beat==='hurt'?'Terkena serangan · Hindari tanda merah':
      beat==='pulse'?'Pulsa meluncur!':beat==='lost'?'Energi habis':'Fase selesai!';
    const label=b.talents.agile&&beat==='warn'?'Hindar · '+b.dashesLeft:'Hindar';
    if(dash.lastChild!.textContent!==label)dash.lastChild!.textContent=label;
    set(el('tip'),tip);if(dash.disabled===b.canDash)dash.disabled=!b.canDash;
    if(pulse.disabled===b.canShoot)pulse.disabled=!b.canShoot;
    el('time').style.transform='scaleX('+(beat==='warn'||beat==='exposed'?1-b.fraction:0)+')';
  }
  function input(){
    return {x:joy.x+Number(keys.has('d'))-Number(keys.has('a')),z:joy.z+Number(keys.has('s'))-Number(keys.has('w'))};
  }
  function loop(now:number){
    if(!active()||!duel||!view)return;
    if(!display.tick(now)){frame=requestAnimationFrame(loop);return;}
    const b=duel,beat=b.beat;
    const dt=last?Math.min(.12,(now-last)/1000):0;
    last=now;b.advance(dt,input());
    if(beat!==b.beat){
      if(b.beat==='warn'||b.beat==='hurt')c.cue(true);
      if(b.beat==='exposed'||b.beat==='clear')c.cue(false);
    }
    update(b);view.draw(b,dt,c.reduced);renderer.render(view.scene,view.camera);
    if(b.done){void finish(b);return;}
    frame=requestAnimationFrame(loop);
  }
  function act(shoot:boolean){
    if(!active()||!duel)return;
    if(shoot?duel.shoot():duel.dash(input())){c.cue(false);update(duel);}
  }
  for(const btn of [dash,pulse]){
    btn.onpointerdown=e=>{if(!e.button){e.preventDefault();act(btn===pulse);}};
    btn.onclick=e=>{if(!e.detail)act(btn===pulse);};
  }
  const ray=new Raycaster(),floor=new Plane(new Vector3(0,1,0),0),point=new Vector3();
  canvas.onpointerdown=e=>{
    if(!active()||!duel||!view)return;
    const r=canvas.getBoundingClientRect();
    ray.setFromCamera(new Vector2((e.clientX-r.left)*2/r.width-1,1-(e.clientY-r.top)*2/r.height),view.camera);
    if(ray.ray.intersectPlane(floor,point))duel.target=limit(point);
  };
  function move(e:PointerEvent){
    if(pointer!==e.pointerId)return;
    const r=stick.getBoundingClientRect(),size=r.width*.33;
    joy=analogInput((e.clientX-r.left-r.width/2)/size,(e.clientY-r.top-r.height/2)/size);
    (stick.firstElementChild as HTMLElement).style.transform='translate('+joy.x*size+'px,'+joy.z*size+'px)';
  }
  stick.onpointerdown=e=>{
    if(!active()||pointer!==-1)return;
    pointer=e.pointerId;stick.setPointerCapture(pointer);move(e);
  };
  stick.onpointermove=move;
  stick.onlostpointercapture=e=>{
    if(e.pointerId===pointer){pointer=-1;joy={x:0,z:0};stick.firstElementChild!.removeAttribute('style');}
  };
  const direction:Record<string,string>={w:'w',s:'s',d:'d',a:'a',arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d'};
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    const key=e.key.toLowerCase();
    e.stopImmediatePropagation();
    if(key==='escape'||key==='p'){
      e.preventDefault();if(e.repeat)return;
      if(!duel){if(key==='escape')c.leave();}
      else if(sheet.hidden)menu();else if(duel.done)openLobby();else resume();
      return;
    }
    if(!active())return;
    if(Object.hasOwn(direction,key)){e.preventDefault();keys.add(direction[key]);}
    else if(key==='f'||key===' '){e.preventDefault();if(!e.repeat)act(key==='f');}
  },{signal,capture:true});
  window.addEventListener('keyup',e=>keys.delete(direction[e.key.toLowerCase()]),{signal});
  const pause=()=>{if(active())menu();};
  bind('pause',pause);
  window.addEventListener('blur',pause,{signal});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();},{signal});
  const observer=new ResizeObserver(resize);observer.observe(canvas);
  openLobby();
  return ()=>{
    disposed=true;events.abort();cancelAnimationFrame(frame);observer.disconnect();
    view?.dispose();renderer.dispose();renderer.forceContextLoss();hud.remove();
  };
}
