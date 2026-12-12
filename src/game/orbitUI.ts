import './orbit.css';
import astronaut from '../assets/orbit/astronaut.webp';
import orbita from '../assets/orbit/orbita.webp';
import {
  canLink, eclipses, energyCost, evaRoutes, linkTarget, loads, modules, newOrbitFight,
  orbit, orbitDuration, reachable, shelter, tickOrbit, type OrbitId,
} from './orbit';

interface Options {
  index:number;
  save(step:number):Promise<boolean>;
  next():void;
  leave():void;
  slow:boolean;
  reduced:boolean;
  cue(success:boolean):void;
}

export function mountOrbit(root:HTMLElement,id:OrbitId,options:Options) {
  root.innerHTML=`<section class="orbit" data-id="${id}" data-reduced="${options.reduced}">
    <div class="orbit-field"><div class="orbit-stage"></div>
      <img class="orbit-pilot" alt="Astronaut" src="${astronaut}">
      <div class="orbit-timer" hidden><i></i></div>
    </div>
    <div class="orbit-console">
      <h3 tabindex="-1"></h3><div class="orbit-task"></div>
      <div class="orbit-actions"></div><output></output>
      <button class="secondary orbit-exit" type="button">Ke Pusat Misi</button>
    </div></section>`;
  const get=<T extends HTMLElement=HTMLElement>(selector:string)=>root.querySelector<T>(selector)!;
  const stage=get('.orbit-stage'),field=get('.orbit-field'),pilot=get('.orbit-pilot');
  const heading=get('h3'),task=get('.orbit-task'),actions=get('.orbit-actions'),feedback=get('output');
  const timer=get('.orbit-timer'),bar=get('.orbit-timer i');
  let step=options.index,pending=false,closed=false,frame=0,slow=options.slow;
  let pause:(()=>void)|undefined;
  let keyAction:((event:KeyboardEvent)=>void)|undefined;
  function button(label:string,act:()=>void,primary=false) {
    const node=document.createElement('button');
    node.type='button';node.textContent=label;node.className=primary?'primary':'secondary';
    node.onclick=()=>{if(!pending&&!closed) act();};actions.append(node);return node;
  }
  function stop() {
    cancelAnimationFrame(frame);pause=undefined;keyAction=undefined;timer.hidden=true;
  }
  function warn(message:string) {feedback.textContent=message;options.cue(false);}
  async function advance() {
    if(closed||pending) return;
    pending=true;stop();feedback.textContent='Menyimpan checkpoint…';
    try {
      const saved=await options.save(step+1);
      if(closed) return;
      if(saved) {step++;options.cue(true);}
      draw();
      if(!saved) warn('Checkpoint belum tersimpan. Coba lagi.');
    } finally {pending=false;}
  }
  function draw() {
    stop();stage.replaceChildren();actions.replaceChildren();feedback.textContent='';
    field.dataset.phase='idle';pilot.style.removeProperty('left');pilot.style.removeProperty('top');
    root.closest('dialog')!.scrollTop=0;
    if(step===orbit[id].end) {
      field.dataset.phase='done';
      heading.textContent=id==='A10'?'Antena terhubung':id==='A11'?'Stasiun tetap menyala':'Kendali lokal pulih';
      task.textContent=id==='A10'?'Relai mengirim pesan dari Orbita-0. Stasiun segera memasuki bayangan Bumi.':id==='A11'?'Radio dan relai kembali aktif. Orbita-0 masih mengirim perintah keliru ke para penjaga.':'Orbita-0 berhenti mengirim perintah keliru. Periksa peta suar di Observatorium Kota.';
      feedback.textContent='100 XP Ekspedisi tercatat.';
      button(id==='A10'?'Lanjut ke A11':id==='A11'?'Lanjut ke A12':'Kembali ke Kota · Peta suar',options.next,true);
    } else if(id==='A10') eva();
    else if(id==='A11') power();
    else {
      stage.innerHTML=`<img class="orbita-core" src="${orbita}" alt="Inti kendali Orbita-0">`;
      heading.textContent='Fase '+(step+1)+' · '+['Pelindung luar','Pengarah sinyal','Kendali lokal'][step];
      task.textContent='Berlindung di modul yang ditandai. Setelah pulsa lewat, pindah ke modul tujuan dan sambungkan. Gunakan tombol layar atau panah dan F.';
      const label=document.createElement('label'),toggle=document.createElement('input');
      toggle.type='checkbox';toggle.checked=slow;toggle.onchange=()=>{slow=toggle.checked;};
      label.append(toggle,' Waktu reaksi lebih panjang');actions.append(label);
      button('Hadapi Orbita-0',battle,true);
    }
    heading.focus({preventScroll:true});
  }
  function eva() {
    const route=evaRoutes[step];
    let position=route.from;
    heading.textContent='EVA '+(step+1)+'/2 · '+route.target;
    task.textContent='Di luar stasiun, pindahkan pengait satu titik ke atas, bawah, kiri, atau kanan. Hindari panel bersilang dan capai '+route.target+'.';
    const grid=document.createElement('div');grid.className='orbit-grid';stage.append(grid);
    const cells=Array.from({length:12},(_,i)=>{
      const node=document.createElement('button');node.type='button';
      node.textContent=route.blocked.includes(i)?'×':i===route.to?route.target:'◉';
      node.setAttribute('aria-label',i===route.to?route.target:'Pengait '+(i+1));
      node.onclick=()=>move(i);grid.append(node);return node;
    });
    function render() {
      pilot.style.left=(position%4+.5)*25+'%';pilot.style.top=(Math.floor(position/4)+.5)*100/3+'%';
      cells.forEach((node,i)=>{
        node.disabled=position===route.to||!reachable(position,i,route.blocked);
        node.classList.toggle('target',i===route.to);
        node.classList.toggle('blocked',route.blocked.includes(i));
      });
      if(position===route.to) {
        keyAction=undefined;
        feedback.textContent='Posisi terkunci di '+route.target+'.';
        button('Hubungkan '+route.target,()=>void advance(),true).focus({preventScroll:true});
      }
    }
    function move(next:number) {
      if(pending||position===route.to||!reachable(position,next,route.blocked)) return;
      position=next;render();
    }
    keyAction=event=>{
      const delta:Record<string,number>={ArrowLeft:-1,ArrowRight:1,ArrowUp:-4,ArrowDown:4};
      if(!Object.hasOwn(delta,event.key)) return;
      event.preventDefault();event.stopPropagation();move(position+delta[event.key]);
    };
    render();
  }
  function power() {
    const scenario=eclipses[step],enabled=new Set<number>();
    heading.textContent='Bayangan '+(step+1)+'/2 · '+scenario.minutes+' menit';
    task.textContent='Panel surya berhenti memasok listrik. Nyalakan Udara dan '+loads[scenario.required].name+' selama fase ini. Energi = daya × waktu dalam jam.';
    const gauge=document.createElement('div');gauge.className='orbit-power';stage.append(gauge);
    function read() {
      const cost=energyCost(step,enabled);
      gauge.textContent=cost.toLocaleString('id-ID')+' / '+scenario.capacity+' kWh';
      gauge.classList.toggle('over',cost>scenario.capacity);
    }
    loads.forEach((load,i)=>{
      const node=button(load.name+' · '+load.power+' kW',()=>{
        if(enabled.has(i)) enabled.delete(i);else enabled.add(i);
        node.setAttribute('aria-pressed',String(enabled.has(i)));feedback.textContent='';read();
      });
      node.setAttribute('aria-pressed','false');
    });
    button('Gunakan baterai',()=>{
      if(energyCost(step,enabled)>scenario.capacity) warn('Energi kurang. Matikan modul yang bisa menunggu.');
      else if(!enabled.has(0)||!enabled.has(scenario.required)) warn('Periksa kembali kedua modul yang harus menyala.');
      else void advance();
    },true);
    read();
  }
  function battle() {
    const fight=newOrbitFight(step,slow);
    actions.replaceChildren();timer.hidden=false;let paused=false,last=performance.now();
    const docks=document.createElement('div');docks.className='orbit-docks';stage.append(docks);
    const signs=modules.map(name=>{const node=document.createElement('span');node.textContent=name;docks.append(node);return node;});
    function move(lane:number) {
      if(paused||pending||fight.phase==='pulse') return;
      fight.position=lane;render();
    }
    const positions=modules.map((name,i)=>button(name,()=>move(i)));
    const link=button('Sambungkan',()=>{if(!paused&&canLink(fight)) void advance();},true);
    const toggle=button('Jeda',()=>setPause(!paused));
    function setPause(value:boolean) {paused=value;last=performance.now();render();}
    pause=()=>setPause(true);
    function render() {
      const target=fight.phase==='link'?linkTarget(fight):shelter(fight);
      field.dataset.phase=paused?'paused':fight.phase;
      task.textContent=paused?'Permainan dijeda':fight.phase==='scan'?'Berlindung di '+modules[target]:fight.phase==='pulse'?(fight.sheltered?'Pulsa tertahan':'Perisai terkena pulsa'):'Sambungkan '+modules[target];
      pilot.style.left=(fight.position+.5)*100/3+'%';
      positions.forEach((node,i)=>{
        node.disabled=paused||fight.phase==='pulse';node.setAttribute('aria-pressed',String(i===fight.position));
        signs[i].classList.toggle('target',i===target);
      });
      toggle.textContent=paused?'Lanjutkan':'Jeda';link.disabled=paused||!canLink(fight);
      feedback.textContent='Perisai '+fight.hearts+'/3 · Posisi '+modules[fight.position];
    }
    function tick(now:number) {
      if(pending||closed) return;
      const phase=fight.phase;
      if(!paused&&!document.hidden) tickOrbit(fight,(now-last)/1000);
      last=now;
      if(!fight.hearts) {draw();warn('Perisai habis. Ulangi fase ini dari checkpoint.');return;}
      if(phase!==fight.phase) {
        if(fight.phase==='pulse'&&!fight.sheltered) options.cue(false);
        render();
      }
      if(!paused) bar.style.transform='scaleX('+(1-fight.elapsed/orbitDuration(fight))+')';
      frame=requestAnimationFrame(tick);
    }
    keyAction=event=>{
      const key=event.key.toLowerCase();
      if(key==='arrowleft'||key==='a') move(Math.max(0,fight.position-1));
      else if(key==='arrowright'||key==='d') move(Math.min(2,fight.position+1));
      else if(key==='f') link.click();
      else if(key==='p') toggle.click();
      else return;
      event.preventDefault();event.stopPropagation();
    };
    root.closest('dialog')!.scrollTop=0;heading.focus({preventScroll:true});render();frame=requestAnimationFrame(tick);
  }
  const onKey=(event:KeyboardEvent)=>{
    if(!event.altKey&&!event.metaKey&&!event.ctrlKey&&!event.repeat) keyAction?.(event);
  };
  const onBlur=()=>pause?.();
  const visibility=()=>{if(document.hidden) onBlur();};
  window.addEventListener('keydown',onKey,true);window.addEventListener('blur',onBlur);
  document.addEventListener('visibilitychange',visibility);
  get<HTMLButtonElement>('.orbit-exit').onclick=options.leave;draw();
  return ()=>{
    closed=true;stop();window.removeEventListener('keydown',onKey,true);window.removeEventListener('blur',onBlur);
    document.removeEventListener('visibilitychange',visibility);
  };
}
