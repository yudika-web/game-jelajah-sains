import {treeLabel,spent} from './talentTree';
import {wildMap} from './wildMap';
import {Plane,Raycaster,Vector2,Vector3} from 'three';
import type {World} from '../engine/world';
import {wildView} from '../engine/wildView';
import {distance} from './patrol';
import type {PatrolBonuses} from './explorerKit';
import {WildRun,canVisit,landing,sites,wildArea} from './wildRun';
import {gateOpen,wildIds,wildReward,type WildId} from './wildProgress';
import {tempoLabels} from './combatTempo';
import './wild.css';

interface Context{
  clear():void;
  open(title:string,html:string,kicker:string):void;
  close():void;
  center():void;
  cue(low:boolean):void;
  save(id:WildId):Promise<boolean>;
}
const glyphs={
  track:'<path d="M12 2 21 21 12 16 3 21Z"/>',
  guard:'<path d="M12 2 21 6V11Q20 18 12 22 4 18 3 11V6Z"/><path d="m8 11 3 3 5-6"/>',
  dash:'<path d="m5 4 8 8-8 8m9-16 8 8-8 8M1 9h4m-4 6h4"/>',
  pulse:'<circle cx="12" cy="12" r="3"/><path d="M7 6Q1 12 7 18M17 6Q23 12 17 18M4 3Q-4 12 4 21M20 3Q28 12 20 21"/>',
};
const action=(id:keyof typeof glyphs,label:string,key:string)=>`<button id="wild-${id}" title="${label} (${key})"><svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${glyphs[id]}</svg><span>${label}</span></button>`;
export function createWildUI(c:Context){
  let key:((k:string)=>void)|undefined,tap:((x:number,y:number)=>void)|undefined;
  function start(w:World,receipts:WildId[],bonuses:PatrolBonuses){
    if(w.region!=='rimba'||w.onPatrolFrame)return;
    const old={yaw:w.yaw,bucket:w.playerRig.tools.bucket.visible};
    const previous=[...receipts];
    const area=wildArea(w.navigation);
    let run=new WildRun(area,receipts.includes('crown')?[]:[...receipts],bonuses,w.combatTempo);
    const view=wildView(w.scene);
    c.close();c.clear();w.yaw=0;w.playerRig.tools.bucket.visible=false;
    const hud=document.createElement('section');hud.id='wild-hud';
    hud.innerHTML=`<header><div><small id="wild-count"></small><strong id="wild-title"></strong></div>
      <button id="wild-map">Peta</button><button id="wild-pause">Jeda</button>
      <div id="wild-tip" role="status"></div><i id="wild-time"></i></header>
      <div class="wild-pad">${action('track','Lacak','R')}${action('dash','Hindar','Spasi')}${action('guard','Perisai','Q')}${action('pulse','Pulsa','F')}</div>
      <div id="wild-end" hidden><strong></strong><span></span><button id="wild-retry"></button><button id="wild-exit">Ke Pusat Misi</button></div>`;
    document.querySelector('.hud')!.append(hud);document.body.classList.add('wild-mode');
    document.getElementById('toast')!.hidden=true;
    const el=(id:string)=>hud.querySelector<HTMLElement>('#wild-'+id)!;
    const button=(id:string)=>hud.querySelector<HTMLButtonElement>('#wild-'+id)!;
    const track=button('track'),guard=button('guard'),pulse=button('pulse'),dash=button('dash'),end=el('end');
    const write=(node:Element,s:string)=>{if(node.textContent!==s)node.textContent=s;};
    let wide=false,closed=false,pending=false,outro=0,message='',remaining=0;
    const notice=(s:string,duration=3)=>{message=s;remaining=duration;};
    const aim=new Vector3();
    function spawn(id:WildId){
      const p=run.travel(id);
      if(!p)return;
      c.clear();
      w.position.set(p.x,0,p.z);w.facePoint(sites[id]);aim.copy(w.position);
      w.frames.reset();outro=0;remaining=0;end.hidden=true;
    }
    spawn(run.target);
    // Keep north up. Follow the midpoint in combat so the incoming attack
    // stays on screen when the player moves across the trail.
    function frameCamera(dt:number){
      const b=run.current,p=w.position,cam=w.camera;
      const other=b?.enemy??sites[run.target];
      const blend=b?.42:Math.min(.4,2.8/Math.max(1,distance(p,other)));
      const k=w.reducedMotion||!dt?1:1-Math.exp(-dt*9);
      aim.x+=(p.x+(other.x-p.x)*blend-aim.x)*k;
      aim.z+=(p.z+(other.z-p.z)*blend-aim.z)*k;
      const aspect=innerWidth/innerHeight;
      const span=Math.max(innerHeight<=510?8.6:7.9,(b?6.7:5.8)/aspect);
      const dist=span*(wide?1.3:1)/Math.tan(cam.fov*Math.PI/360);
      cam.position.set(aim.x,1+dist*.8,aim.z+dist*.6);
      cam.lookAt(aim.x,1,aim.z);cam.updateMatrixWorld();
    }
    w.setArenaCombat({kind:'wild',area:run.area,frameCamera});
    function exit(){
      if(closed||pending)return;
      closed=true;key=tap=undefined;w.onPatrolFrame=null;
      c.clear();w.setArenaCombat(null);w.yaw=old.yaw;w.playerRig.tools.bucket.visible=old.bucket;
      w.playerAnimator.combatPose=null;view.dispose();hud.remove();document.body.classList.remove('wild-mode');
      window.removeEventListener('blur',pause);document.removeEventListener('visibilitychange',visibility);
      w.followCamera.update(w.position,.016,true,true);
      c.center();
    }
    function guide(){
      if(run.active||pending||closed)return;
      const target=landing(run.target,true);
      if(w.path.length){w.stop();notice('Pelacakan berhenti',1);return;}
      if(!w.goTo(target))notice('Pilih titik lain di Peta');
      else notice('Berjalan ke '+sites[run.target].name+' · Gerak untuk berhenti',2);
    }
    function menu(map:boolean){
      if(w.paused||pending||closed||!end.hidden)return;
      const active=!!run.active;
      const rows=wildIds.map((id,i)=>{
        const done=run.clears.includes(id),locked=!canVisit(id,run.clears),s=sites[id];
        return `<button data-site="${id}" ${locked||done||active?'disabled':''} aria-pressed="${id===run.target}">
          <i>${done?'✓':i===3?'♛':i+1}</i><span><strong>${s.name}</strong>
          <small>${locked?'Pulihkan ketiga suar untuk membuka bos':done?s.gift:s.foe+' · '+Math.ceil(distance(w.position,s))+' m'}</small></span><b>${done?'Aktif':locked?'Terkunci':active?'':'Ke pos'}</b></button>`;
      }).join('');
      c.open(map?'Peta Rimba Liar':'Jelajah dijeda',`<section id="wild-panel">
        <p>${active?'Mundur menjauh dari musuh untuk mengakhiri pertarungan.':map?'Pilih pos aman, lalu berjalan atau tekan Lacak.':'Pulihkan tiga suar dalam urutan bebas untuk membangunkan Ratu Geoda.'}</p>
        ${map?wildMap(run,w.position)+rows:`<button class="secondary" id="wild-zoom" aria-pressed="${wide}">${wide?'Kamera standar':'Perluas pandangan'}</button><p>Pakai joystick, WASD atau ketuk tanah. Lacak (R) mengikuti jalan. Saat tanda merah muncul, bergerak atau tekan Hindar (Spasi). Perisai (Q) menahan satu serangan. Balas dengan Pulsa (F) saat inti terbuka.</p>
          <p>${run.active?sites[run.active].hint+'. ':''}Jauhi lingkaran ungu Ratu Geoda setelah membalas. Gema menembus Perisai.</p>
          ${bonuses.tree&&spent(bonuses.tree)?'<p>Pohon kemampuan · '+treeLabel(bonuses.tree)+'</p>':''}
          <p>Tempo ${tempoLabels[w.combatTempo]} · Setiap suar disimpan otomatis. Pengulangan tidak memberi XP tambahan.</p>`}
        <button id="wild-resume" class="primary">Lanjutkan</button>
        <button id="wild-leave" class="secondary">Ke Pusat Misi</button></section>`,'EKSPEDISI 2.0 · W03');
      const panel=document.getElementById('wild-panel')!;
      panel.querySelectorAll<HTMLButtonElement>('[data-site]').forEach(btn=>btn.onclick=()=>{
        c.close();spawn(btn.dataset.site as WildId);render(0);
      });
      if(!map)document.getElementById('wild-zoom')!.onclick=()=>{wide=!wide;c.close();};
      document.getElementById('wild-resume')!.onclick=c.close;
      document.getElementById('wild-leave')!.onclick=exit;
    }
    function pause(){menu(false);}
    function visibility(){if(document.hidden)pause();}
    window.addEventListener('blur',pause);document.addEventListener('visibilitychange',visibility);
    function finish(won:boolean){
      c.clear();end.hidden=false;
      write(end.querySelector('strong')!,won?'Mahkota Rimba':'Energi habis');
      write(end.querySelector('span')!,won?'Ketiga suar menyala. Ratu Geoda kembali menjaga Rimba.'+(previous.includes('crown')?'':' +75 XP'):'Suar yang telah pulih tetap menyala.');
      write(button('retry'),won?'Main lagi':'Coba lagi');
    }
    async function restored(id:WildId){
      pending=true;
      const fresh=!previous.includes(id);
      const ok=!fresh||await c.save(id);
      pending=false;
      if(!ok){notice('Belum tersimpan. Periksa penyimpanan.');return;}
      if(id==='crown')finish(true);
      if(fresh)previous.push(id);
      run.restore();view.ignite(id);outro=0;c.cue(false);
      notice(sites[id].gift+(fresh?' · +'+wildReward(id)+' XP':''),4);
    }
    button('retry').onclick=()=>{
      if(pending||end.hidden)return;
      if(run.clears.includes('crown')){
        run=new WildRun(area,[],bonuses,w.combatTempo);spawn(run.target);
      }else{run.retreat();spawn(run.target);}
    };
    button('exit').onclick=exit;
    button('map').onclick=()=>menu(true);button('pause').onclick=pause;
    key=k=>{
      if(closed||pending||w.paused||!end.hidden)return;
      if(k==='p'||k==='escape'){pause();return;}
      if(k==='m'){menu(true);return;}
      if(k==='r'||k==='e'&&!run.active){guide();return;}
      if(k==='q'&&run.protect()||['f','e'].includes(k)&&run.counter())c.cue(false);
      if(k==='space'&&run.dash(w.position,w.move)){
        if(w.path.length)w.stop();
        c.cue(false);
      }
    };
    for(const [btn,k] of [[guard,'q'],[pulse,'f'],[dash,'space'],[track,'r']] as const){
      btn.onpointerdown=e=>{if(!e.button&&!btn.disabled){e.preventDefault();key?.(k);}};
      btn.onclick=e=>{if(!e.detail)key?.(k);};
    }
    const ray=new Raycaster(),floor=new Plane(new Vector3(0,1,0),0),point=new Vector3();
    tap=(x,y)=>{
      if(w.paused||pending||closed||!end.hidden)return;
      ray.setFromCamera(new Vector2(x*2/innerWidth-1,1-y*2/innerHeight),w.camera);
      if(ray.ray.intersectPlane(floor,point))w.goTo({x:point.x,z:point.z});
    };
    function render(dt:number){
      const b=run.current,id=run.target,s=sites[id],walking=w.path.length>0;
      const phase=b?.phase??'explore';
      const echo=run.echoLeft>0;
      const fields={phase:!end.hidden?(b?.phase==='lost'?'lost':'complete'):echo?'echo':phase,
        site:id,clears:String(run.clears.length),hp:String(b?.health??0),cores:String(b?.cores??0)};
      for(const [name,value] of Object.entries(fields))if(hud.dataset[name]!==value)hud.dataset[name]=value;
      const distanceLeft=Math.ceil(distance(w.position,s));
      write(el('count'),b?'♥'.repeat(b.health)+'♡'.repeat(b.maxHealth-b.health)+'   '+'◆'.repeat(b.cores):'RIMBA LIAR  ·  '+Math.min(3,run.clears.length)+'/3 SUAR');
      write(el('title'),b?s.foe:s.name+' · '+distanceLeft+' m');
      const tip=pending?'Menyimpan suar…':!b?remaining>0?message:walking?'Ikuti jalur atau gerakkan pemain':gateOpen(run.clears)?'Ratu Geoda bangkit · Lacak untuk mendekat':'Pilih suar di Peta atau tekan Lacak':
        echo?'Gema! Keluar dari lingkaran ungu':
        b.shield?'Perisai aktif':phase==='warn'||phase==='strike'?s.hint:
        phase==='patrol'?'Dekati musuh atau mundur untuk keluar':phase==='chase'?'Musuh mendekat · Siap menghindar':
        phase==='exposed'?b.quickShot?'Kilatan · Pulsa ganda sekarang!':b.inRange?'Inti terbuka · Pulsa sekarang!':'Dekati inti untuk membalas':
        phase==='won'?'Suar pulih!':phase==='lost'?'Energi habis':b.pulse>0?'Pulsa mengenai inti!':'Bersiap untuk serangan berikutnya';
      write(el('tip'),tip);
      el('time').style.transform='scaleX('+(echo?run.echoLeft/run.echoDuration:b?.duration?1-b.fraction:0)+')';
      track.hidden=!!b;guard.hidden=dash.hidden=pulse.hidden=!b;
      track.querySelector('svg')!.style.transform='rotate('+Math.atan2(s.x-w.position.x,w.position.z-s.z)+'rad)';
      write(track.querySelector('span')!,walking?'Berhenti':'Lacak');
      dash.disabled=run.dashLeft>0||!!b?.done;guard.disabled=!b?.canShield||run.guardLeft>0;pulse.disabled=!b?.canPulse;
      write(dash.querySelector('span')!,run.dashLeft>0?Math.ceil(run.dashLeft)+' dtk':'Hindar');
      write(guard.querySelector('span')!,b?.shield?'Aktif':run.guardLeft>0?Math.ceil(run.guardLeft)+' dtk':'Perisai');
      w.playerAnimator.combatPose=view.draw(run,w.position,dt,w.reducedMotion,outro);
    }
    w.onPatrolFrame=dt=>{
      if(closed||w.region!=='rimba')return;
      if(!end.hidden||pending){if(w.move.x||w.move.z||w.path.length)w.stop();render(0);return;}
      remaining-=dt;
      const prior=run.current,phase=prior?.phase,echo=run.echoLeft;
      run.step(dt,w.position);
      const b=run.current;
      if(!prior&&b){
        if(w.path.length)w.stop(false);
        remaining=0;c.cue(true);
      }
      if(prior&&!b)notice('Aman · Musuh kembali ke wilayahnya');
      if(b){
        if(!echo&&run.echoLeft>0||phase!=='warn'&&b.phase==='warn')c.cue(true);
        if(phase!=='exposed'&&b.phase==='exposed')c.cue(false);
        w.facePoint(b.enemy);
        if(b.done&&b.pulse===0){
          if(!outro)w.stop();
          outro+=dt;
          if(w.reducedMotion||outro>.62){
            if(b.phase==='lost')finish(false);
            else void restored(run.active!);
          }
        }
      }
      render(dt);
    };
    render(0);
  }
  return {start,key:(k:string)=>key?.(k),tap:(x:number,y:number)=>tap?.(x,y)};
}
