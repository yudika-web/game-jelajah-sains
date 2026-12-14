import './chapterOne.css';
import type {PatrolBonuses} from './explorerKit';
import type {World} from '../engine/world';
import {rimbaQuestView} from '../engine/rimbaQuestView';
import {patrolView} from '../engine/patrolView';
import {Patrol,distance} from './patrol';
import {chapterOne} from './chapterOne';
import {nextCanopy,type CanopyRun,type Direction} from './canopyMission';
import {approachSite,fieldStep,inReach,questArea,relays,rescueSites,siteIndex,spawnPoint,stageSites,WindTrial} from './rimbaQuest';

interface Context {
  bonuses():PatrolBonuses;
  open(title:string,html:string,kicker:string):void;
  close():void;
  clear():void;
  center():void;
  saveRelay(step:number):Promise<boolean>;
  saveRescue(run:CanopyRun):Promise<boolean>;
  canopy(run?:CanopyRun):void;
  completed():boolean;
  cue(low:boolean):void;
}
const story=chapterOne.A02;
const directions=['barat','timur'] as const;
const get=(id:string)=>document.getElementById(id)!;
export function createRimbaQuest(c:Context){
  let handle:((key:string)=>void)|undefined;
  function start(w:World,progress:number|CanopyRun){
    if(w.region!=='rimba'||w.onPatrolFrame)return;
    let run=typeof progress==='number'?undefined:progress;
    const id=run?'A03':'A02';
    const sites=run?rescueSites(run.route):relays;
    let index=typeof progress==='number'?progress%relays.length:siteIndex(progress);
    const wind=new WindTrial(run?.route??'kanopi');
    const area=w.navigation,previous={yaw:w.yaw,pitch:w.pitch,bucket:w.playerRig.tools.bucket.visible};
    c.close();c.clear();w.stop();
    w.playerRig.tools.bucket.visible=false;
    const view=rimbaQuestView(w.scene,sites);
    let fight:Patrol|undefined,opponent:ReturnType<typeof patrolView>|undefined;
    let signal=0,alignment=false,pending=false,closed=false,animating=false,outro=0;
    let afterSignal:(()=>void)|undefined;
    let choice:'antenna'|'predict'|'fan'|undefined;
    let note='',noteTime=0;
    const target=()=>sites[index];
    function setupArea(){
      w.rimbaQuestArea=questArea(area,stageSites(sites,run));
    }
    setupArea();
    const spawn=spawnPoint(target(),run?.step==='drone');
    w.position.set(spawn.x,0,spawn.z);
    w.facePoint(target());
    w.yaw=0;w.pitch=.54;
    w.followCamera.update(w.position,.016,true,true);
    const hud=document.createElement('section');
    hud.id='trail';hud.dataset.mission=id;
    hud.innerHTML=`<div class="trail-top">
      <div><span id="trail-chapter"></span><strong id="trail-name"></strong></div>
      <button id="trail-info" aria-label="Info dan jeda misi">Info</button>
    </div>
    <div id="trail-note" role="status"></div>
    <div class="trail-actions">
      <button id="trail-track"><span id="trail-arrow" aria-hidden="true">↑</span><span id="trail-range"></span></button>
      <button id="trail-guard">Perisai</button>
      <button id="trail-act"></button>
      <div id="trail-choices"></div>
    </div>`;
    document.querySelector('.hud')!.append(hud);
    document.body.classList.add('on-trail');get('toast').hidden=true;
    const track=get('trail-track') as HTMLButtonElement,act=get('trail-act') as HTMLButtonElement;
    const guard=get('trail-guard') as HTMLButtonElement,info=get('trail-info') as HTMLButtonElement;
    const caption=get('trail-chapter'),title=get('trail-name'),range=get('trail-range'),arrow=get('trail-arrow');
    const choices=get('trail-choices'),message=get('trail-note');
    function tell(text:string,seconds=5){note=text;noteTime=seconds;}
    function stop(){
      closed=true;handle=undefined;w.onPatrolFrame=null;w.rimbaQuestArea=null;
      w.playerAnimator.combatPose=null;w.playerRig.tools.bucket.visible=previous.bucket;
      w.yaw=previous.yaw;w.pitch=previous.pitch;w.stop();c.clear();
      opponent?.dispose();view.dispose();hud.remove();document.body.classList.remove('on-trail');
    }
    function pause(){
      if(w.paused||pending||fight?.done)return;
      const journal=run?'Jalur '+run.route+' · '+(fight?'Hindari jalur merah atau gunakan Perisai. Saat inti hijau, balas dengan Pulsa.':
        index===2?'Amati kedua pita. Arahkan kipas untuk menjauhkan kapsul dari penjaga.':'Dekati tanda kuning dan periksa lokasi dari dekat.'):
        story.steps[index].prompt+story.steps.slice(0,index).map(step=>'<br>'+step.evidence).join('');
      c.open(run?'Suar Padam di Rimba':story.title,`
        <p>${journal}</p><p>Gerakkan joystick atau WASD. Lacak (R) mengikuti jalur aman. Gerakkan karakter untuk berhenti. Tekan F atau E saat dekat. Pilih jawaban dengan tombol 1 dan 2.</p>
        <p>Kamu bisa menggeser kamera dan mengatur zoom. ${(run?c.completed():progress===3)?'Tinjauan ini tidak mengubah progres atau XP.':'Progres tersimpan setiap selesai satu langkah.'}</p>
        <button class="primary" id="trail-resume">Lanjutkan</button>
        <button class="secondary" id="trail-exit">Ke Pusat Misi</button>`,id+' · JEDA');
      get('trail-resume').onclick=c.close;
      get('trail-exit').onclick=()=>{stop();c.center();};
    }
    function drone(){
      const site=sites[0];
      fight=new Patrol('town',w.navigation,w.combatTempo==='relaxed',c.bonuses(),{x:site.x,z:site.z-4},w.combatTempo==='challenge');
      fight.cores=1;
      opponent=patrolView(w.scene,fight);outro=0;w.yaw=0;w.pitch=.53;
      w.facePoint(fight.enemy);
    }
    async function advance(){
      if(closed||pending)return;
      pending=true;
      const next=run?nextCanopy(run,wind.record()??run.wind):undefined;
      const ok=next?await c.saveRescue(next):await c.saveRelay(index+1);
      if(closed)return;
      pending=false;
      if(!ok){tell('Belum tersimpan. Coba lagi.');return;}
      c.cue(false);choice=undefined;signal=0;choices.replaceChildren();
      if(next){
        run=next;
        if(!fieldStep(run)){stop();c.canopy(run);return;}
        index=siteIndex(run);setupArea();
        if(run.step==='drone')drone();
        else if(run.step==='ranger'){
          opponent?.dispose();opponent=undefined;fight=undefined;w.playerAnimator.combatPose=null;
          tell('Drone netral · Cari lentera penjaga.');
        }else tell('Amati arah kedua pita di stasiun angin.');
      }else{
        const evidence=story.steps[index++].evidence;
        if(index===sites.length){
          stop();
          c.open(story.title,`<p>${evidence}</p><p>${story.recap}</p>
            <p>100 XP Ekspedisi ${progress===3?'sudah tercatat':'tercatat'}.</p>
            <button class="primary" id="relay-next">Lanjut ke A03</button>
            <button class="secondary" id="relay-center">Ke Pusat Misi</button>`,'A02 · SELESAI');
          get('relay-next').onclick=()=>c.canopy();
          get('relay-center').onclick=c.center;return;
        }
        tell(evidence,6);
      }
    }
    function animate(done:()=>void){
      signal=0;animating=true;afterSignal=done;c.cue(false);
    }
    function choose(mode:NonNullable<typeof choice>){
      choice=mode;choices.replaceChildren();
      for(let i=0;i<2;i++){
        const button=document.createElement('button');
        button.textContent=mode==='antenna'?story.steps[2].choices[i]:(mode==='predict'?'Prediksi ke ':'Putar kipas ke ')+directions[i];
        button.onclick=()=>answer(i);choices.append(button);
      }
    }
    function answer(i:number){
      if(!choice||w.paused||closed||pending||animating||!inReach(target(),w.position))return;
      if(choice==='antenna'){
        alignment=i===story.steps[2].answer;
        if(!alignment){tell('Pos sudah menjawab. Uji arah yang lain.');c.cue(true);return;}
        tell('Antena berputar · Menguji sinyal…');animate(()=>void advance());
      }else if(choice==='predict'){
        wind.prediction=directions[i];choose('fan');tell('Arahkan kipas menjauhi penjaga.');
      }else{
        wind.blow(directions[i]);tell('Amati kapsul di depan kipas.');
        animate(()=>{
          if(wind.record()){
            choice=undefined;choices.replaceChildren();tell('Kapsul bergeser ke '+wind.direction+'. Lintasan aman.');
          }else{c.cue(true);tell('Kapsul menuju penjaga! Balikkan kipas.');}
        });
      }
    }
    function use(){
      if(fight){if(fight.counter())c.cue(false);return;}
      if(choice||!inReach(target(),w.position))return;
      w.stop();c.clear();w.facePoint(target());w.yaw=0;
      if(!run){
        if(index===2){tell('Titian menerima ping dari pos. Ke mana antena harus menghadap?',30);choose('antenna');}
        else{tell('Mengirim tiga ping…');animate(()=>void advance());}
      }else if(run.step==='wind'&&!wind.record()){
        tell('Penjaga di '+(wind.direction==='barat'?'timur':'barat')+'. Kedua pita ke '+wind.direction+'. Ke mana kapsul bergeser?',30);
        choose(wind.prediction?'fan':'predict');
      }else void advance();
    }
    function guide(){
      if(w.path.length){w.stop();return;}
      const dest=approachSite(target());c.clear();w.stop();w.yaw=0;
      if(!w.goTo(dest,()=>{w.facePoint(target());w.running=false;}))tell('Jalur tertutup. Bergerak ke tengah jalan.');
      else w.running=true;
    }
    handle=key=>{
      if(closed||w.paused||pending||fight?.done)return;
      if(key==='escape'){pause();return;}
      if(animating)return;
      if(key==='r'&&!track.hidden)guide();
      if(key==='e'||key==='f')use();
      if(key==='q'&&fight?.protect())c.cue(false);
      if(key==='1'||key==='2')answer(Number(key)-1);
    };
    info.onclick=pause;
    for(const [node,key] of [[track,'r'],[act,'f'],[guard,'q']] as const){
      node.onpointerdown=e=>{if(e.button===0&&!node.disabled){e.preventDefault();handle?.(key);}};
      node.onclick=e=>{if(!e.detail)handle?.(key);};
    }
    const set=(node:HTMLElement,text:string)=>{if(node.textContent!==text)node.textContent=text;};
    function draw(dt:number){
      const site=target(),near=inReach(site,w.position),busy=animating||pending;
      if(!near&&choice){choice=undefined;choices.replaceChildren();noteTime=0;}
      const dist=distance(w.position,site),walking=w.path.length>0;
      const state=run?.step??'relay'+index;
      if(hud.dataset.step!==state)hud.dataset.step=state;
      if(hud.dataset.near!==String(near))hud.dataset.near=String(near);
      set(caption,id+' · '+(run?'Jalur '+run.route:(index+1)+'/3'));
      set(title,fight?'Drone · '+'♥'.repeat(fight.health):site.name);
      info.disabled=pending||!!fight?.done;
      const guideVisible=fight?fight.phase==='patrol'||fight.phase==='return':!near&&!busy;
      track.hidden=!guideVisible;
      if(guideVisible){
        set(range,walking?'Berhenti':'Lacak · '+Math.ceil(dist)+' m');
        arrow.style.transform='rotate('+(Math.atan2(site.x-w.position.x,w.position.z-site.z)+w.yaw)+'rad)';
      }
      choices.hidden=!choice||busy;
      act.hidden=fight?guideVisible:!near||!!choice||busy;
      act.disabled=!!fight&&!fight.canPulse;
      guard.hidden=!fight||guideVisible;guard.disabled=!fight?.canShield;
      set(act,fight?'Pulsa':wind.record()?'Dampingi penjaga menyeberang':site.action);
      const hint=fight?(fight.phase==='won'?'Drone netral':fight.phase==='lost'?'Energi habis':fight.canPulse?'Inti terbuka · Pulsa sekarang!':
        fight.shield?'Perisai aktif':fight.canShield?'Hindari merah atau tekan Perisai':fight.inRange||fight.phase==='exposed'?'Dekati drone':'Ikuti drone · Q untuk Perisai'):
        pending?'Menyimpan…':noteTime>0?note:'';
      set(message,hint);message.hidden=!hint;
      view.draw(dt,fight?-1:index,w.reducedMotion,signal,alignment,wind.direction,wind.observed);
    }
    w.onPatrolFrame=dt=>{
      if(w.region!=='rimba'){stop();return;}
      if(!animating)noteTime-=dt;
      if(animating){
        signal=Math.min(1,signal+dt/(w.reducedMotion?.32:1.15));
        if(signal>=1){animating=false;afterSignal?.();afterSignal=undefined;}
      }
      if(fight&&opponent){
        fight.step(dt,w.position);
        w.facePoint(fight.enemy);
        if(fight.done&&!fight.pulse&&!pending){
          outro+=dt;
          if(w.reducedMotion||outro>=.74){
            if(fight.phase==='won')void advance();
            else{
              stop();c.open('Energi habis','<p>Jejak tersimpan. Hindari garis merah atau gunakan Perisai, lalu balas dengan Pulsa.</p><button id="trail-retry" class="primary">Ulangi checkpoint</button><button class="secondary" id="trail-center">Ke Pusat Misi</button>','A03 · DRONE');
              get('trail-retry').onclick=()=>c.canopy(run);get('trail-center').onclick=c.center;return;
            }
          }
        }
        w.playerAnimator.combatPose=opponent.draw(w.position,w.reducedMotion,outro);
      }
      draw(dt);
    };
    if(run?.step==='drone')drone();
    if(!run)tell(index?story.steps[index-1].evidence:'Dekati relai kuning atau tekan Lacak.');
    draw(0);
  }
  return {start,key:(key:string)=>handle?.(key)};
}
