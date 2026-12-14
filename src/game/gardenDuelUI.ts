import {performancePanel} from './performanceUI';
import type {World} from '../engine/world';
import {DuelCamera} from '../engine/duelCamera';
import {patrolView} from '../engine/patrolView';
import {distance} from './patrol';
import {coreHP,dashDelay,dock,GardenDuel,gardenCourt,guardDelay,pulseDelay} from './gardenDuel';
import type {PatrolBonuses} from './explorerKit';
import './gardenDuel.css';

interface Context {
  checkpoint:()=>number;
  save:(step:number)=>Promise<boolean>;
  open:(title:string,html:string,kicker:string)=>void;
  close:()=>void;
  clear:()=>void;
  center:()=>void;
  next:()=>void;
  cue:(low:boolean)=>void;
}
function prompt(b:GardenDuel,near:boolean,mobile:boolean){
  if(b.phase==='lost')return 'Energi habis';
  if(b.phase==='dock')return near?'Aktifkan dok pengisian':mobile?'Gerakkan joystick ke dok bercahaya':'WASD atau panah ke dok bercahaya';
  if(b.phase==='repair')return near?'Selaraskan sensor drone':'Kembali ke dok bercahaya';
  if(b.phase==='return')return 'Drone kembali ke dok';
  if(b.protectedAim)return 'Panel melindungi · Tunggu inti';
  if(b.paired&&b.attacking&&!b.shield)return b.aimedScreen>=0||b.wingScreen>=0?'Satu lolos · Hindari jalur merah!':'Bidikan silang · Hindar ke samping!';
  if(b.phase==='warn'||b.phase==='strike')return b.shield?'Perisai aktif · Tetap bergerak!':'Hindari garis dan lingkaran merah!';
  if(b.paired&&b.phase==='chase')return 'Dua drone · Ketuk A atau B';
  if(b.flanking)return 'Drone pindah sisi · Bergerak!';
  if(b.pulseResult==='blocked'&&b.pulseFlash>0)return 'Pulsa tertahan panel';
  if(b.phase==='exposed')return b.orb.result==='cover'||b.paired&&b.wingOrb.result==='cover'?'Panel turun · Pulsa sekarang!':'Inti terbuka · Tembakkan Pulsa!';
  if(b.defence==='hit')return 'Terkena · Hindari tanda merah';
  if(b.defence==='shield'||b.defence==='aurora')return 'Ditahan · Hindar untuk membuka inti';
  if(b.armor===1)return 'Hindari bidikan agar inti terbuka';
  return b.defence==='dodge'?'Drone berpindah posisi':'Berlindung di balik panel biru';
}

const get=(id:string)=>document.getElementById(id)!;
const button=(id:string)=>get(id) as HTMLButtonElement;
const symbols={
  switch:'<path d="M3 7h17l-4-4m5 14H4l4 4"/><circle cx="4" cy="7" r="2"/><circle cx="20" cy="17" r="2"/>',
  guard:'<path d="M12 2 3 6v6c1 5 4 8 9 10 5-2 8-5 9-10V6Z"/><path d="M8 12l3 3 5-6"/>',
  dash:'<path d="M3 6l6 6-6 6m8-12 6 6-6 6M3 12H1m14 0h8"/>',
  fire:'<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="9"/><path d="M12 0v6m0 12v6M0 12h6m12 0h6"/>'
};
function action(id:keyof typeof symbols,label:string,key:string){
  return `<button id="duel-${id}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">${symbols[id]}</svg><span>${label}</span><kbd>${key}</kbd></button>`;
}
export function createGardenDuel(c:Context){
  let tapTarget:((x:number,y:number)=>void)|undefined;
  let handle:((key:string)=>void)|undefined;
  function start(w:World,bonuses:PatrolBonuses,relaxed=w.combatTempo==='relaxed',focused=false){
    if(w.onPatrolFrame||w.region!=='garden')return;
    const checkpoint=c.checkpoint(),area={...w.navigation,bounds:gardenCourt};
    const b=new GardenDuel(area,bonuses,checkpoint,relaxed,w.combatTempo==='challenge');
    const view=patrolView(w.scene,b);
    let outro=0;
    const framing=new DuelCamera(w.camera);
    framing.focused=focused;
    const yaw=w.yaw;
    c.close();c.clear();w.yaw=0;
    w.position.set(0,0,b.atDock?2.5:1);
    w.facePoint(b.target);
    const hud=document.createElement('section');
    hud.id='duel';hud.classList.toggle('duel-still',w.reducedMotion);
    hud.innerHTML=`<div class="duel-status">
      <div><b id="duel-title">Drone Patroli</b><span id="duel-health" aria-label="Energi pemain"></span>
        <button id="duel-pause" aria-label="Jeda pertarungan">Jeda</button></div>
      <div id="duel-armor">${'<i></i>'.repeat(3)}</div>
      <strong role="status" id="duel-hint"></strong><div id="duel-clock"></div>
    </div>
    ${(['A','B'] as const).map(id=>`<button hidden id="duel-${id}" class="duel-mark" aria-label="Bidik drone ${id}"><span>${id}</span></button>`).join('')}
    <div class="duel-actions">
      <button id="duel-dock"><span></span><kbd>F</kbd></button>
      ${action('switch','Target','T')}${action('guard','Perisai','Q')}${action('dash','Hindar','Spasi')}${action('fire','Pulsa','F')}
    </div>`;
    document.querySelector('.hud')!.append(hud);
    document.body.classList.add('duelling');get('toast').hidden=true;
    const dash=button('duel-dash'),guard=button('duel-guard'),fire=button('duel-fire'),use=button('duel-dock');
    const hp=get('duel-health'),armor=get('duel-armor'),hint=get('duel-hint'),clock=get('duel-clock');
    const change=button('duel-switch'),title=get('duel-title');
    const marks={A:button('duel-A'),B:button('duel-B')};
    const status=hud.querySelector<HTMLElement>('.duel-status')!;
    let header=status.getBoundingClientRect().bottom;
    const observer=new ResizeObserver(()=>{header=status.getBoundingClientRect().bottom;});
    observer.observe(status);
    const ids=['A','B'] as const;
    function frameCamera(dt:number){
      framing.frame(b,w.position,innerWidth,innerHeight,header,dt,w.reducedMotion);
      if(!b.paired)return;
      for(const id of ids){
        const node=marks[id];
        const {x,y,edge}=framing.marker(id==='A'?b.enemy:b.wing,innerWidth,innerHeight,header);
        const transform='translate('+(x-22)+'px,'+(y-22)+'px)';
        if(node.style.transform!==transform)node.style.transform=transform;
        if(node.dataset.edge!==edge)node.dataset.edge=edge;
      }
    }
    tapTarget=(x,y)=>{
      if(!b.paired||w.paused)return;
      const id=framing.pick(b,x,y,innerWidth,innerHeight);
      if(id)handle?.(id);
    };
    w.setArenaCombat({kind:'garden',area,frameCamera});
    function stop(){
      observer.disconnect();tapTarget=undefined;
      c.clear();w.onPatrolFrame=null;w.setArenaCombat(null);w.yaw=yaw;
      w.playerAnimator.combatPose=null;view.dispose();hud.remove();handle=undefined;
      document.body.classList.remove('duelling');
    }
    function finish(){
      stop();
      const won=b.phase==='won';
      c.open(won?'Drone kembali berjaga':'Energi habis',`
        <p>${b.dodged} rentetan dihindari · ${b.coverCount} diblokir panel · ${3-b.cores}/3 inti dinetralkan</p>
        <p>${won?'Sensor kini mengikuti sinyal dok. Drone mengirim koordinat tiga relai di Rimba.':'Saat lingkaran merah muncul, geser joystick atau tekan Hindar. Balas dengan Pulsa saat inti berwarna hijau.'}</p>
        ${won?'<p id="duel-reward" role="status">Menyimpan progres…</p><button class="primary" id="duel-next">Lanjut ke A02</button>':''}
        <button class="${won?'secondary':'primary'}" id="duel-retry">${won?'Main lagi':'Coba lagi'}</button>
        ${!won&&!b.relaxed?'<button class="secondary" id="duel-assist">Coba dengan tempo Santai</button>':''}
        <button class="secondary" id="duel-exit">Ke Pusat Misi</button>`,'A01 · PENJAGA KEBUN SIAGA');
      if(won){
        const reward=get('duel-reward');
        get('duel-next').onclick=c.next;
        void c.save(3).then(ok=>{
          if(reward.isConnected)reward.textContent=!ok?'Progres belum tersimpan.':checkpoint===3?'Hadiah 100 XP sudah tercatat.':'+100 XP Ekspedisi';
        });
      }
      if(!won&&!b.relaxed)get('duel-assist').onclick=()=>start(w,bonuses,true,framing.focused);
      get('duel-retry').onclick=()=>start(w,bonuses,b.relaxed,framing.focused);
      get('duel-exit').onclick=c.center;
    }
    function pause(){
      if(w.paused||b.done)return;
      c.open('Penjaga Kebun Siaga',`
        <p>Setelah inti pertama padam, dua drone menyerang bergantian dalam satu rentetan. Ketuk drone, penanda <b>A/B</b> atau tombol <b>Target</b> (T). Panah di tepi layar menunjukkan drone di luar pandangan.</p>
        <p>Gerakkan joystick atau gunakan WASD. Tekan <b>Hindar</b> (Spasi) untuk melesat mengikuti arah gerak. Tanpa arah, karakter melesat ke samping.</p>
        <p>Hindari garis bidik dan lingkaran merah. Bola energi juga bisa mengenai penjelajah saat melintas.</p>
        <p>Berdirilah di balik <b>panel biru</b> sebelum drone mengunci posisi. Panel memblokir kedua arah. Setelah menahan bola, panel itu mati selama dua serangan dan drone berpindah sisi.</p>
        <p>Saat panel turun, tekan <b>Pulsa</b> (F) sambil bergerak. Dua pulsa saat inti terbuka bisa menetralkan satu inti.</p>
        <p><b>Perisai</b> (Q) menahan satu rentetan. Hindari semua bola untuk membuka inti. Satu panel belum tentu menahan kedua bola.</p>
        <label class="check-label"><input id="duel-focus" type="checkbox" ${framing.focused?'checked':''}> Dekatkan kamera ke target pilihan</label>
        <label class="check-label"><input id="duel-relaxed" type="checkbox" ${b.relaxed?'checked':''}> Waktu reaksi lebih panjang</label>
        <button class="primary" id="duel-resume">Lanjutkan</button>
        <button class="secondary" id="duel-exit">Ke Pusat Misi</button>`,'A01 · JEDA');
      get('duel-resume').before(performancePanel(w,b.relaxed?'relaxed':b.challenge?'challenge':'normal'));
      const focus=get('duel-focus') as HTMLInputElement;
      focus.onchange=()=>{framing.focused=focus.checked;};
      const option=get('duel-relaxed') as HTMLInputElement;
      option.onchange=()=>{const fraction=b.fraction;b.relaxed=option.checked;b.elapsed=b.duration*fraction;};
      get('duel-resume').onclick=c.close;
      get('duel-exit').onclick=()=>{stop();c.center();};
    }
    function cooldown(node:HTMLButtonElement,time:number,delay:number){
      const value=Math.ceil(100*time/delay)+'%';
      if(node.style.getPropertyValue('--cool')!==value)node.style.setProperty('--cool',value);
    }
    function draw(){
      const near=distance(w.position,dock)<=1.55;
      const state=[b.phase,b.health,b.armor,b.cores,near,b.shield,b.canShield,b.dashCooldown>0,b.pulseCooldown>0,b.defence,b.protectedAim,b.flanking,b.pulseResult,b.pulseFlash>0,b.selected,b.wingArmor,b.aimedScreen,b.wingScreen].join('-');
      if(hud.dataset.state!==state){
        hud.dataset.state=state;hud.dataset.phase=b.phase;
        hud.dataset.cover=String(b.attacking&&(b.aimedScreen>=0||b.paired&&b.wingScreen>=0));
        hud.dataset.safe=String(b.protectedAim);
        hud.dataset.target=b.selected;
        title.textContent=b.paired?'Bidik drone '+b.selected:'Drone Patroli';
        change.hidden=!b.paired;
        for(const id of ids){
          const node=marks[id];
          node.hidden=!b.paired;
          node.setAttribute('aria-pressed',String(b.selected===id));
          node.dataset.danger=String(b.attacking&&(id==='A'?b.aimedScreen:b.wingScreen)<0);
          const energy=id==='A'?b.armor:b.wingArmor;
          node.style.setProperty('--energy',100*energy/coreHP+'%');
          node.setAttribute('aria-label','Bidik drone '+id+', pelindung '+energy+' dari '+coreHP);
        }
        hud.dataset.blocked=String(b.coverCount);
        hud.dataset.flanking=String(b.flanking);
        hud.classList.toggle('duel-hit',b.phase==='chase'&&b.defence==='hit');
        hud.dataset.cores=String(b.cores);hud.dataset.hp=String(b.health);
        hp.textContent='♥'.repeat(b.health)+'♡'.repeat(b.maxHealth-b.health);
        hp.setAttribute('aria-label',b.health+' energi tersisa');
        armor.setAttribute('aria-label',b.cores+' inti tersisa');
        Array.from(armor.children).forEach((bar,i)=>{
          const fill=b.paired&&i===0?100*b.wingArmor/coreHP:i<b.cores-1?100:i===b.cores-1?100*b.armor/coreHP:0;
          (bar as HTMLElement).style.setProperty('--fill',fill+'%');
        });
        hint.textContent=prompt(b,near,w.mode!=='laptop');
        dash.hidden=guard.hidden=fire.hidden=!b.combat;
        use.hidden=!b.atDock;use.disabled=!near;
        use.querySelector('span')!.textContent=b.phase==='repair'?'Kalibrasi':'Aktifkan dok';
        dash.disabled=b.dashCooldown>0;guard.disabled=!b.canShield;fire.disabled=b.pulseCooldown>0;
      }
      cooldown(dash,b.dashCooldown,dashDelay);cooldown(guard,b.guardCooldown,guardDelay);cooldown(fire,b.pulseCooldown,pulseDelay);
      const scale='scaleX('+(b.duration?1-b.fraction:0)+')';
      if(clock.style.transform!==scale)clock.style.transform=scale;
      w.playerAnimator.combatPose=view.draw(w.position,w.reducedMotion,outro);
    }
    handle=key=>{
      if(w.paused||b.done)return;
      if(key==='escape'){pause();return;}
      if(key==='t'||key==='A'||key==='B'){
        if(b.select(key==='t'?(b.selected==='A'?'B':'A'):key)){
          w.facePoint(b.target);c.cue(false);draw();
        }
        return;
      }
      if((key==='f'||key==='e')&&b.atDock){
        if(!b.interact(w.position))return;
        if(b.done){finish();return;}
        void c.save(1);
      }else if(!(key==='space'&&b.evade(w.move,w.position)||key==='q'&&b.protect()||key==='f'&&b.fire(w.position)))return;
      c.cue(false);draw();
    };
    for(const [node,key] of [[marks.A,'A'],[marks.B,'B'],[change,'t'],[dash,'space'],[guard,'q'],[fire,'f'],[use,'f']] as const){
      // The second thumb is not a primary pointer and may never synthesize a click.
      node.onpointerdown=e=>{if(!node.disabled&&e.button===0){e.preventDefault();handle?.(key);}};
      node.onclick=e=>{if(!e.detail)handle?.(key);};
    }
    get('duel-pause').onclick=pause;
    w.onPatrolFrame=dt=>{
      const phase=b.phase,cores=b.cores;
      b.step(dt,w.position);
      if(b.done){
        if(b.phase==='lost'&&!w.reducedMotion&&outro<.74){
          if(outro===0){c.clear();button('duel-pause').disabled=true;}
          outro+=dt;draw();return;
        }
        finish();return;
      }
      if(cores===3&&b.cores===2)void c.save(2);
      if(phase!==b.phase)c.cue(b.phase==='warn'||b.defence==='hit');
      w.facePoint(b.target);draw();
    };
    draw();
  }
  return {start,tap:(x:number,y:number)=>tapTarget?.(x,y),key:(key:string)=>handle?.(key)};
}
