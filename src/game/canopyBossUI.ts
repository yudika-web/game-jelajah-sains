import {Plane,Raycaster,Vector2,Vector3} from 'three';
import type {World} from '../engine/world';
import {canopyBossView} from '../engine/canopyBossView';
import {bossSteps,CanopyBoss,court,guardian,startPoint,type Encounter} from './canopyBoss';
import {nextCanopy,stepNames,type StoryMode,type CanopyRun} from './canopyMission';
import './canopyBoss.css';

interface Context{
  open(title:string,html:string,kicker:string):void;
  close():void;
  clear():void;
  exit():void;
  lobby():void;
  save(mode:StoryMode,run:CanopyRun):Promise<boolean>;
  finish(mode:StoryMode,run:CanopyRun):void;
  cue(low:boolean):void;
}
const help={
  sweep:'Keluar dari bidang merah sebelum lengan menyapu. Saat inti hijau, gunakan Pulsa.',
  fans:'Masuk ke lingkaran kipas yang menyala. Tetap di sana sampai sulur mereda, lalu aktifkan kipas. Sisi aktif berganti setiap putaran.',
  storm:'Hindari sapuan ke samping. Saat lingkaran merah muncul, bergerak maju atau mundur. Gunakan Pulsa saat inti hijau.',
};
function hint(b:CanopyBoss,w:World){
  const side=b.side<0?'kiri':'kanan';
  switch(b.phase){
    case 'ready':return b.step==='fans'?'Cari kipas bercahaya saat sulur muncul':b.step==='sweep'?'Hindari sapuan, lalu balas dua kali':'Hindari sapuan dan kapsul jatuh';
    case 'warning':case 'strike':
      if(b.shield)return 'Perisai aktif · Tahan serangan';
      if(b.safe(w.position))return 'Aman · Pertahankan posisi';
      return b.pattern==='roots'?'Masuk lingkaran kipas '+side:b.pattern==='pods'?'Kapsul! Maju atau mundur':'Sapuan! Bergerak ke '+side;
    case 'opening':
      return b.step==='fans'?b.safe(w.position)?'Sulur terbuka · Aktifkan kipas!':'Dekati kipas '+side+'!':'Inti terbuka · Pulsa sekarang!';
    case 'hit':return b.step==='fans'?'Sulur terlepas!':'Pulsa mengenai inti!';
    case 'recover':return b.result==='hurt'?'Terkena · Hindari agar inti terbuka':'Penjaga memulihkan tenaga';
    case 'won':return 'Fase selesai';
    case 'lost':return 'Energi habis · Coba lagi dari fase ini';
  }
}
export function createCanopyBoss(c:Context){
  let handle:((key:string)=>void)|undefined,tap:((x:number,y:number)=>void)|undefined;
  function start(w:World,encounter:Encounter){
    if(w.onPatrolFrame||w.region!=='rimba')return;
    c.close();c.clear();
    const previous={yaw:w.yaw,bucket:w.playerRig.tools.bucket.visible};
    w.playerRig.tools.bucket.visible=false;
    const view=canopyBossView(w.scene);
    let fight=new CanopyBoss(encounter.step,w.reducedMotion);
    let pending=false,closed=false,failed=false;
    const hud=document.createElement('section');hud.id='guardian';
    hud.innerHTML=`<header>
      <div><b id="boss-title"></b><span id="boss-health"></span><button id="boss-pause">Jeda</button></div>
      <div id="boss-meter"><i></i><i></i></div>
      <strong id="boss-hint" role="status"></strong><div id="boss-timer"></div>
    </header>
    <div class="boss-buttons">
      <button id="boss-guard">Perisai</button><button id="boss-act"></button>
      <button id="boss-start"></button><button id="boss-back">Kembali ke pilihan mode</button>
    </div>`;
    document.body.classList.add('boss-fight');
    document.querySelector('.hud')!.append(hud);document.getElementById('toast')!.hidden=true;
    const el=(id:string)=>hud.querySelector<HTMLElement>('#boss-'+id)!;
    const button=(id:string)=>hud.querySelector<HTMLButtonElement>('#boss-'+id)!;
    const begin=button('start'),back=button('back'),act=button('act'),guard=button('guard'),pauseButton=button('pause');
    const title=el('title'),hp=el('health'),text=el('hint'),meter=el('meter'),timer=el('timer');
    const write=(node:HTMLElement,s:string)=>{if(node.textContent!==s)node.textContent=s;};
    function spawn(){
      c.clear();w.yaw=0;w.position.set(startPoint.x,0,startPoint.z);w.facePoint(guardian);
    }
    spawn();
    // North stays up. Reserve the top strip for the timer and fit the near corners
    // of the deck into the narrower of the two dimensions.
    function frameCamera(){
      const camera=w.camera,h=innerHeight,width=innerWidth;
      const top=h<=500?71:104,bottom=width/h>1.25?14:Math.min(h*.21,146);
      const offset=Math.round((bottom-top)/2);
      if(camera.view?.fullWidth!==width||camera.view?.fullHeight!==h||!camera.view.enabled||camera.view.offsetY!==offset)
        camera.setViewOffset(width,h,0,offset,width,h);
      const slope=Math.tan(camera.fov*Math.PI/360);
      const d=Math.max(4.65+6.1*h/(slope*width),3.6+6.05*h/(slope*(h-top-bottom)));
      camera.position.set(guardian.x,1.72+.64*d,-73.9+Math.sqrt(1-.64**2)*d);
      camera.lookAt(guardian.x,1.72,-73.9);camera.updateMatrixWorld();
    }
    w.setArenaCombat({kind:'canopy',area:{...w.navigation,bounds:court},frameCamera});
    function stop(){
      closed=true;handle=tap=undefined;c.clear();
      w.onPatrolFrame=null;w.setArenaCombat(null);w.camera.clearViewOffset();w.yaw=previous.yaw;
      w.playerAnimator.combatPose=null;w.playerRig.tools.bucket.visible=previous.bucket;
      view.dispose();hud.remove();document.body.classList.remove('boss-fight');
      window.removeEventListener('blur',pause);document.removeEventListener('visibilitychange',visibility);
    }
    function pause(){
      if(w.paused||closed||pending)return;
      c.open('Penjaga Kanopi',`<p>${help[fight.step]}</p>
        <p>Gerakkan joystick, ketuk lantai, atau pakai WASD. Tekan F untuk membalas. Perisai (Q) menahan satu serangan dan perlu satu putaran untuk terisi lagi.</p>
        <p>${encounter.mode==='practice'?'Latihan tidak mengubah progres atau XP.':encounter.replay?'Tinjauan mempertahankan catatan pertama.':'Progres disimpan setiap akhir fase.'}</p>
        <label><input type="checkbox" id="boss-slow" ${fight.slow?'checked':''}> Perpanjang waktu reaksi</label>
        <button class="primary" id="boss-resume">Lanjutkan pertarungan</button>
        <button class="secondary" id="boss-reset">Ulangi fase</button>
        <button class="secondary" id="boss-exit">${encounter.mode==='practice'?'Kembali ke pilihan mode':'Ke Pusat Misi'}</button>`,stepNames[fight.step]);
      const slow=document.querySelector<HTMLInputElement>('#boss-slow')!;
      slow.onchange=()=>{
        const fraction=fight.progress;fight.slow=slow.checked;
        if(Number.isFinite(fight.duration))fight.elapsed=fraction*fight.duration;
      };
      document.getElementById('boss-resume')!.onclick=c.close;
      document.getElementById('boss-reset')!.onclick=()=>{c.close();restart();};
      document.getElementById('boss-exit')!.onclick=()=>{stop();if(encounter.mode==='practice')c.lobby();else c.exit();};
    }
    function visibility(){if(document.hidden)pause();}
    window.addEventListener('blur',pause);document.addEventListener('visibilitychange',visibility);
    function restart(){
      fight=new CanopyBoss(encounter.step,fight.slow);failed=false;spawn();render(0);
    }
    async function won(){
      if(encounter.mode==='practice'||pending||closed)return;
      pending=true;failed=false;
      const next=nextCanopy(encounter.run);
      const ok=encounter.replay||await c.save(encounter.mode,next);
      if(closed)return;
      pending=false;
      if(!ok){failed=true;return;}
      if(next.step==='console'){stop();c.finish(encounter.mode,next);return;}
      if(next.step==='fans'||next.step==='storm'){
        encounter={...encounter,step:next.step,run:next};restart();
      }
    }
    handle=key=>{
      if(closed||pending||w.paused)return;
      if(key==='p'||key==='escape'){pause();return;}
      if(key==='q'||key==='g'){if(fight.protect())c.cue(false);return;}
      if(!['e','f','space'].includes(key))return;
      if(fight.phase==='lost'||fight.phase==='won'){
        if(failed)void won();else restart();
      }else if(fight.phase==='ready'){fight.begin(w.position);c.cue(true);}
      else if(fight.counter(w.position))c.cue(false);
    };
    const ray=new Raycaster(),ground=new Plane(new Vector3(0,1,0),0),point=new Vector3();
    tap=(x,y)=>{
      if(w.paused||pending||closed)return;
      ray.setFromCamera(new Vector2(x*2/innerWidth-1,1-y*2/innerHeight),w.camera);
      if(ray.ray.intersectPlane(ground,point)){
        w.goTo({x:Math.min(court.maxX,Math.max(court.minX,point.x)),z:Math.min(court.maxZ,Math.max(court.minZ,point.z))});
      }
    };
    begin.onclick=()=>handle?.('f');
    pauseButton.onclick=pause;
    back.onclick=()=>{stop();c.lobby();};
    for(const [node,key] of [[act,'f'],[guard,'q']] as const){
      node.onpointerdown=e=>{if(!e.button&&!node.disabled){e.preventDefault();handle?.(key);}};
      node.onclick=e=>{if(!e.detail)handle?.(key);};
    }
    function render(dt:number){
      const b=fight,done=b.phase==='won',lost=b.phase==='lost',ready=b.phase==='ready';
      const stage=bossSteps.indexOf(b.step)+1;
      const fields={phase:b.phase,step:b.step,pattern:b.pattern,side:b.side<0?'left':'right',safe:String(b.safe(w.position)),hp:String(b.health),hits:String(b.counters)};
      for(const [k,v] of Object.entries(fields))if(hud.dataset[k]!==v)hud.dataset[k]=v;
      write(title,(encounter.mode==='practice'?'Latih ':'')+'Fase '+stage+' · '+['Sapuan','Sulur','Inti'][stage-1]);
      write(hp,'♥'.repeat(b.health)+'♡'.repeat(3-b.health));
      write(text,failed?'Gagal menyimpan. Coba lagi.':pending?'Menyimpan fase…':done&&encounter.mode==='practice'?'Pola berhasil dilatih':hint(b,w));
      for(let i=0;i<2;i++)meter.children[i].classList.toggle('spent',i<b.counters);
      timer.style.transform='scaleX('+(1-b.progress)+')';
      guard.hidden=act.hidden=ready||done||lost;
      pauseButton.disabled=pending;
      guard.disabled=!b.canShield;act.disabled=!b.canCounter(w.position);
      write(act,b.step==='fans'?'Aktifkan kipas':'Pulsa');
      write(guard,b.shield?'Aktif':'Perisai');
      begin.hidden=pending||!(ready||lost||done);
      write(begin,failed?'Coba simpan':lost?'Ulangi checkpoint':done?'Ulangi fase':'Mulai fase');
      back.hidden=encounter.mode!=='practice'||(!done&&!lost);
      w.playerAnimator.combatPose=view.draw(b,w.position,dt,w.reducedMotion);
    }
    w.onPatrolFrame=dt=>{
      if(w.region!=='rimba'){stop();return;}
      const phase=fight.phase;
      fight.tick(dt,w.position);w.facePoint(guardian);
      if(phase!==fight.phase){
        if(fight.phase==='won')void won();
        else if(fight.phase==='warning'||fight.phase==='lost'||fight.phase==='recover'&&fight.result==='hurt')c.cue(true);
        else if(fight.phase==='opening')c.cue(false);
      }
      if(!closed)render(dt);
    };
    render(0);
  }
  return {start,key:(k:string)=>handle?.(k),tap:(x:number,y:number)=>tap?.(x,y)};
}
