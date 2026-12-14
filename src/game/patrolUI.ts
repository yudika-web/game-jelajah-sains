import {type Profile,materials,modules,skills} from './explorerKit';
import {patrolXP} from './trainingArena';
import {approach,distance,hasPatrol,Patrol,patrols,type PatrolRegion} from './patrol';
import {patrolView} from '../engine/patrolView';
import type {World} from '../engine/world';
import type {FieldNotes} from './fieldNotes';
import './patrol.css';

interface Context {
  world:()=>World|null;
  notes:()=>FieldNotes;
  available:()=>boolean;
  open:(title:string,html:string,kicker:string)=>void;
  close:()=>void;
  atlas:()=>void;
  clear:()=>void;
  cue:(low:boolean)=>void;
  save:()=>Promise<boolean>;
  profile:()=>Profile;
  openKit:(back:()=>void)=>void;
  toast:(message:string)=>void;
}
const get=(id:string)=>document.getElementById(id)!;
const button=(id:string)=>get(id) as HTMLButtonElement;
const steps='<ol class="patrol-guide"><li><b>Merah</b> · Hindari jalur dan sasaran serangan atau tekan <b>Perisai (Q)</b> sebelum serangan tiba.</li><li><b>Hijau</b> · Tekan <b>Pulsa (F)</b> satu kali saat inti terbuka. Pecahkan ketiga inti.</li></ol>';
const symbols={
  shield:'<path d="M12 2 3 6v6c1 5 4 8 9 10 5-2 8-5 9-10V6Z"/><path d="M8 12l3 3 5-6"/>',
  pulse:'<circle cx="12" cy="12" r="3"/><path d="M7 7q-5 5 0 10M17 7q5 5 0 10M4 4q-8 8 0 16M20 4q8 8 0 16"/>',
  track:'<circle cx="12" cy="12" r="8"/><path d="M12 1v6m0 10v6M1 12h6m10 0h6"/>'
};
function icon(id:keyof typeof symbols){return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">${symbols[id]}</svg>`;}
function prompt(b:Patrol){
  if(b.phase==='lost')return 'Energi habis';
  if(b.phase==='won'||b.pulse>0)return 'Inti pecah!';
  if(b.phase==='strike'&&!b.canShield&&!b.shield)return 'Terkena terjangan';
  if(b.phase==='warn'||b.phase==='strike')return b.shield?'Perisai aktif':b.site.kind==='beetle'?'Menyamping atau perisai!':'Hindar atau perisai!';
  if(b.phase==='exposed'){
    if(!b.inRange)return 'Dekati lawan';
    if(b.doublePulse)return 'Resonansi · Pulsa ganda!';
    const label={hit:'Terkena',shield:'Ditahan',dodge:'Lolos',aurora:'Aurora',mend:'+1 energi'};
    return label[b.defence!]+' · Pulsa sekarang!';
  }
  if(b.pursuing)return 'Musuh memutari penghalang';
  if(b.phase==='chase')return b.site.kind==='vine'?'Sulur membidik':'Musuh mengejar';
  return b.phase==='return'?'Musuh mundur':'Dekati musuh · Lacak';
}

export function createPatrolUI(c:Context){
  const hud=document.createElement('section');
  hud.id='patrol-hud';hud.hidden=true;
  hud.innerHTML=`<div class="patrol-top">
    <div><b id="patrol-enemy"></b><span id="patrol-cores"></span></div>
    <div class="patrol-meter"><span id="patrol-hint" role="status"></span><i></i></div>
    <div><span id="patrol-hp"></span><button id="patrol-pause" aria-label="Jeda patroli"><span aria-hidden="true"></span> Jeda</button></div>
  </div>
  <div class="patrol-actions">
    <button id="patrol-track">${icon('track')}Lacak<kbd>R</kbd></button>
    <button id="patrol-shield">${icon('shield')}Perisai<kbd>Q</kbd></button>
    <button id="patrol-pulse">${icon('pulse')}Pulsa<kbd>F</kbd></button>
  </div>`;
  document.querySelector('.hud')!.append(hud);
  const shield=button('patrol-shield'),pulse=button('patrol-pulse'),hint=get('patrol-hint');
  const bar=hud.querySelector('i')!;
  let active:Patrol|undefined,cleanup:(()=>void)|undefined;
  function stop(){
    cleanup?.();cleanup=undefined;active=undefined;
    hud.hidden=true;document.body.classList.remove('patrolling');
  }
  function brief(){
    const w=c.world();
    if(!w||!hasPatrol(w.region)||!c.available())return;
    const site=patrols[w.region];
    const {kit,level}=c.profile();
    const equipped=[kit.gear&&modules[kit.gear].name,kit.skill&&skills[kit.skill].name].filter(Boolean);
    c.open(site.name,`<p>${site.hint}</p>${steps}
      <label class="check-label"><input type="checkbox" id="patrol-relaxed" ${w.combatTempo==='relaxed'?'checked':''}> Waktu reaksi lebih panjang</label>
      <p>Ikuti jalur otomatis atau bergerak sendiri. Lacak untuk kembali. Kalah atau keluar tidak mengurangi koin maupun progres misi.</p>
      <button id="patrol-start" class="primary">Hadapi ${site.name}</button> <button id="patrol-back" class="secondary">Atlas</button>
      <button class="kit-entry" id="patrol-kit">Lv. ${level} · ${equipped.join(' + ')||'Pilih perlengkapan'} ›</button>
      <p>Temukan tiga lawan di Kota Sains, Kebun Kehidupan, dan Bengkel.</p>`,'PATROLI WILAYAH');
    button('patrol-kit').onclick=()=>c.openKit(brief);
    button('patrol-back').onclick=c.atlas;
    button('patrol-start').onclick=()=>start((get('patrol-relaxed') as HTMLInputElement).checked);
  }
  function pause(){
    if(!active||active.done)return;
    c.open('Patroli dijeda',`<p>${active.site.hint}</p>${steps}
      <button class="primary" id="patrol-resume">Lanjutkan</button>
      <button class="secondary" id="patrol-exit">Keluar ke Atlas</button>`,'PATROLI WILAYAH');
    button('patrol-resume').onclick=c.close;
    button('patrol-exit').onclick=()=>{stop();c.atlas();};
  }
  function result(b:Patrol,relaxed:boolean){
    stop();
    const won=b.phase==='won',notes=c.notes();
    const before=c.profile().level;
    const first=won&&!notes.patrols?.includes(b.region);
    if(first)(notes.patrols??=[]).push(b.region);
    const {level,xp}=c.profile();
    const reward=first?`+${patrolXP} XP · 2 paduan · 1 ${materials[b.region].name.toLowerCase()}`:'Patroli ulang · Hadiah sudah tercatat';
    const summary=`${reward} · ${level>before?'Naik ke level':'Level'} ${level} (${xp} XP)`;
    c.open(won?'Wilayah aman!':'Energi habis',`<p><b>${b.site.name}</b> · ${3-b.cores}/3 inti pecah</p>
      <p>${b.blocked} serangan ditahan · ${b.dodged} dihindari</p>
      <p>${won?'Patroli selesai di '+notes.patrols!.length+' dari 3 wilayah.':'Coba perisai saat tanda merah muncul. Progres misi tetap aman.'}</p>
      ${won?`<p class="kit-reward" id="patrol-reward" role="status">${first?'Menyimpan hadiah…':summary}</p>
        <button class="kit-entry" id="result-kit">Profil penjelajah · Rakit perlengkapan ›</button>`:''}
      <button class="primary" id="patrol-retry">${won?'Main lagi':'Coba lagi'}</button>
      <button class="secondary" id="patrol-atlas">Atlas</button>
      <button class="secondary" id="patrol-finish">Lanjut menjelajah</button>`,'HASIL PATROLI');
    if(won)button('result-kit').onclick=()=>c.openKit(c.atlas);
    if(first){
      const status=get('patrol-reward');
      void c.save().then(ok=>{if(status.isConnected)status.textContent=ok?summary:'Hadiah belum tersimpan.';});
    }
    button('patrol-retry').onclick=()=>start(relaxed);
    button('patrol-atlas').onclick=c.atlas;
    button('patrol-finish').onclick=c.close;
  }
  function update(b:Patrol){
    const state=b.phase+'-'+b.pursuing+'-'+b.health+'-'+b.cores+'-'+b.shield+'-'+b.canShield+'-'+b.canPulse+'-'+(b.pulse>0);
    if(hud.dataset.state!==state){
      hud.dataset.state=state;hud.dataset.phase=b.phase;
      hint.textContent=prompt(b);
      shield.disabled=!b.canShield;pulse.disabled=!b.canPulse;
      get('patrol-cores').textContent='◆'.repeat(b.cores)+'◇'.repeat(3-b.cores);
      get('patrol-cores').setAttribute('aria-label',b.cores+' inti tersisa');
      get('patrol-hp').textContent='♥'.repeat(b.health)+'♡'.repeat(b.maxHealth-b.health);
      get('patrol-hp').setAttribute('aria-label',b.health+' energi tersisa');
    }
    const ratio=b.duration?Math.ceil((1-b.fraction)*50)/50:0;
    const scale='scaleX('+ratio+')';
    if(bar.style.transform!==scale)bar.style.transform=scale;
  }
  function track(w:World,region:PatrolRegion){
    w.yaw=0;w.pitch=.53;
    const target=approach(region);
    w.stop();
    if(distance(w.position,target)>.18&&!w.goTo(target))c.toast('Geser ke jalur terbuka lalu pilih Lacak lagi.');
  }
  function start(relaxed:boolean){
    const w=c.world();
    if(!w||!hasPatrol(w.region)||!c.available()||active)return;
    const b=new Patrol(w.region,w.navigation,relaxed,c.profile().bonuses,undefined,w.combatTempo==='challenge'),view=patrolView(w.scene,b);
    let outro=0;
    const previous={yaw:w.yaw,pitch:w.pitch};
    c.close();c.clear();active=b;
    get('toast').hidden=true;
    hud.dataset.module=b.bonuses.gear??'';
    hud.dataset.skill=b.bonuses.skill??'';
    hud.hidden=false;document.body.classList.add('patrolling');
    get('patrol-enemy').textContent=b.site.name;
    track(w,b.region);update(b);
    cleanup=()=>{
      c.clear();w.playerAnimator.combatPose=null;w.onPatrolFrame=null;w.yaw=previous.yaw;w.pitch=previous.pitch;
      view.dispose();w.refreshView();
    };
    w.onPatrolFrame=dt=>{
      if(!c.available()||w.region!==b.region){stop();return;}
      const phase=b.phase;
      b.step(dt,w.position);
      if(phase!==b.phase&&(b.phase==='warn'||b.phase==='exposed'))c.cue(b.phase==='warn'||b.defence==='hit');
      if(b.done&&b.pulse===0){
        if(w.reducedMotion||outro>=.74){result(b,relaxed);return;}
        if(outro===0)c.clear();
        outro+=dt;
      }
      if(b.phase!=='patrol'&&b.phase!=='return')w.facePoint(b.enemy);
      w.playerAnimator.combatPose=view.draw(w.position,w.reducedMotion,outro);update(b);
    };
  }
  function key(key:string){
    const w=c.world();
    if(!active||!w||w.paused||active.done)return;
    if(key==='escape'){pause();return;}
    if(key==='r')track(w,active.region);
    if(key==='q'&&active.protect())c.cue(false);
    if(key==='f'&&active.counter())c.cue(false);
    update(active);
  }
  shield.onclick=()=>key('q');pulse.onclick=()=>key('f');
  button('patrol-track').onclick=()=>key('r');button('patrol-pause').onclick=pause;
  return {brief,key,stop};
}
