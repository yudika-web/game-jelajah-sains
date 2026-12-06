import './estuary.css';
import launchArt from '../assets/estuary/kapal.webp';
import { counter, danger, goal, newFight, tickFight, type Lane } from './canopyMission';
import { escortLegs, estuary, lanes, minimumDepth, soundings, type EstuaryId, type EstuaryProgress } from './estuary';

interface Options {
  progress:EstuaryProgress;
  save(update:EstuaryProgress):Promise<boolean>;
  leave():void;
  next():void;
  ferry():void;
  cue(success:boolean):void;
  reduced:boolean;
}
export function mountEstuary(root:HTMLElement,id:EstuaryId,options:Options) {
  root.innerHTML=`<section class="estuary" data-reduced="${options.reduced}">
    <div class="estuary-field" aria-label="Alur kapal di Teluk Berkabut">
      <div class="estuary-lanes">${lanes.map(name=>`<span>${name}</span>`).join('')}</div>
      <img class="estuary-boat" src="${launchArt}" alt="Kapal pengangkut sensor dan ROV">
    </div>
    <div class="estuary-console"><p class="estuary-step"></p><h3 tabindex="-1"></h3><p class="estuary-report"></p>
      <output class="estuary-readings"></output><div class="estuary-actions"></div>
      <p class="estuary-feedback" role="status"></p><button type="button" class="secondary estuary-exit">Ke Pusat Misi</button>
    </div></section>`;
  const get=<T extends HTMLElement=HTMLElement>(selector:string)=>root.querySelector<T>(selector)!;
  const field=get('.estuary-field'),heading=get('h3'),report=get('.estuary-report'),readings=get('output');
  const actions=get('.estuary-actions'),feedback=get('.estuary-feedback'),boat=get('.estuary-boat');
  const stripes=Array.from(root.querySelectorAll<HTMLElement>('.estuary-lanes span'));
  let step=options.progress[id]??0, buoy=!!options.progress.buoy;
  let busy=false, closed=false, frame=0;
  let battleKey:((event:KeyboardEvent)=>void)|undefined;
  const onKey=(event:KeyboardEvent)=>battleKey?.(event);
  root.addEventListener('keydown',onKey);
  const end=estuary[id].end;
  function move(lane:number) {boat.style.left=(18+32*lane)+'%';}
  function button(label:string,act:()=>void,primary=false) {
    const node=document.createElement('button');
    node.type='button';node.className=primary?'primary':'secondary';node.textContent=label;
    node.onclick=()=>{if(!busy&&!closed) act();};actions.append(node);return node;
  }
  async function record(index:number,discover=false) {
    if (busy||closed) return;
    busy=true;
    try {
      if (await options.save({[id]:index,...(discover?{buoy:true as const}:{})}) && !closed) {
        step=index;buoy ||= discover;options.cue(true);draw();
      } else if (!closed) feedback.textContent='Checkpoint belum tersimpan. Coba lagi.';
    } finally {busy=false;}
  }
  function inspectBuoy() {
    actions.replaceChildren();move(2);heading.textContent='Pelampung timur';
    report.textContent='Di balik pelampung ada titian yang terlindung dari arus. Periksa kedalaman tempat sandar sebelum memasukkannya ke peta.';
    readings.textContent='ROV siap di sisi kanan kapal.';
    button('Ukur kedalaman dermaga',()=>{
      readings.textContent='Kedalaman 3,1 m · batas kapal 2,5 m.';
      actions.replaceChildren();button('Catat Dermaga Titik Ikan',()=>void record(step,true),true).focus();
      button('Kembali ke alur',draw);
    }).focus();
    button('Kembali ke alur',draw);
  }
  function draw() {
    battleKey=undefined;cancelAnimationFrame(frame);actions.replaceChildren();readings.textContent='';feedback.textContent='';
    stripes.forEach(stripe=>stripe.removeAttribute('data-danger'));field.dataset.phase='sail';
    get('.estuary-step').textContent=step===end?'Bab II · Selesai':`Bab II · ${id} · ${step+1}/${end}`;
    if (step===end) {
      heading.textContent=id==='A04'?'Konvoi tiba di teluk':id==='A05'?'Alur pelabuhan terpetakan':'Feri warga kembali berlayar';
      report.textContent=id==='A04'?'Kapal dan sensor tiba dengan selamat. Kabut menutupi ambang pelabuhan.':id==='A05'?'Peta kedalaman sudah terkirim ke kapal. Derek pelabuhan masih menandainya sebagai penyusup.':'Suar mengenali kapal warga. Feri kini melayani Sungai dan Pesisir.';
      readings.textContent='100 XP Ekspedisi tercatat.';
      if(id==='A05'&&!buoy) button('Petakan pelampung',inspectBuoy);
      if(id==='A05'&&buoy) feedback.textContent='Dermaga Titik Ikan tercatat sebagai tempat sandar tambahan · 25 XP penemuan.';
      button(id==='A04'?'Lanjut ke A05':id==='A05'?'Lanjut ke A06':'Naik feri warga',id==='A06'?options.ferry:options.next,true);
    } else if (id==='A04') {
      const leg=escortLegs[step];
      heading.textContent=leg.heading;report.textContent=leg.report;
      readings.textContent='Pilih alur yang aman untuk mengawal kapal sensor.';
      if(step>0) move(escortLegs[step-1].safe);
      lanes.forEach((name,i)=>button('Kemudikan ke '+name,()=>{
        move(i);
        if(i===leg.safe) void record(step+1);
        else {options.cue(false);feedback.textContent='Pengintai memberi tanda berhenti. Periksa kondisi alur dan ubah haluan.';}
      }));
    } else if (id==='A05') {
      const sector=soundings[step], scanned=new Set<number>();
      heading.textContent=sector.heading;report.textContent='Turunkan ROV untuk membaca kedalaman. Kapal memerlukan alur sedalam minimal 2,5 m.';
      const samples=()=>{readings.textContent=lanes.map((name,i)=>name+' '+(scanned.has(i)?sector.depths[i].toLocaleString('id-ID')+' m':'—')).join(' · ');};
      samples();
      lanes.forEach((name,i)=>button('Pindai '+name,()=>{
        move(i);scanned.add(i);samples();feedback.textContent='Pembacaan ROV tersedia.';
        if(!actions.querySelector('[data-course="'+i+'"]')) {
          const course=button('Lewati '+name,()=>{
            if(sector.depths[i]>=minimumDepth) void record(step+1);
            else {options.cue(false);feedback.textContent='Lunas kapal akan menyentuh dasar. Pindai alur lain.';}
          },true);course.dataset.course=String(i);
        }
      }));
      if(step===1&&!buoy) button('Petakan pelampung',inspectBuoy);
      if(buoy) feedback.textContent='Dermaga Titik Ikan sudah dipetakan · 25 XP penemuan.';
    } else if(step===2) {
      heading.textContent='Selaraskan suar';report.textContent='Transponder feri mengirim kode biru–emas. Cocokkan urutan lampu agar derek melepas kapal.';
      for(const code of ['Emas–biru','Biru–emas']) button(code,()=>{
        if(code==='Biru–emas') void record(end);
        else {options.cue(false);feedback.textContent='Kode belum dikenali. Baca kembali sinyal transponder.';}
      });
    } else {
      heading.textContent=step===0?'Capit penyapu':'Derek pengunci';
      report.textContent='Baca alur bertanda awas dan kemudikan kapal keluar dari jangkauan. Saat pemindai terbuka, kirim pulsa kalibrasi dua kali pada dua kesempatan. Gunakan tombol layar, atau panah kiri/kanan dan F.';
      button('Hadapi Kepiting Derek',startBattle,true);
    }
    heading.focus({preventScroll:true});
  }
  function startBattle() {
    actions.replaceChildren();feedback.textContent='';
    const fight=newFight(step===0?'sweep':'storm',options.reduced);
    let last=performance.now(),previous='';
    lanes.forEach((name,i)=>button('Kemudikan ke '+name,()=>{fight.lane=i as Lane;move(i);renderFight();}));
    const pulse=button('Kirim pulsa kalibrasi',()=>{
      if(counter(fight,'pulse')) {
        options.cue(true);feedback.textContent='Pulsa diterima pemindai.';
        if(fight.counters===goal(fight.step)) {cancelAnimationFrame(frame);void record(step+1);}
        else renderFight();
      }
    },true);
    battleKey=event=>{
      if(busy || closed || event.repeat) return;
      if(event.key==='ArrowLeft' || event.key==='ArrowRight') {
        event.preventDefault();event.stopPropagation();
        fight.lane=Math.max(0,Math.min(2,fight.lane+(event.key==='ArrowLeft'?-1:1))) as Lane;
        renderFight();
      } else if(event.key.toLowerCase()==='f') {
        event.preventDefault();event.stopPropagation();pulse.click();
      }
    };
    function renderFight() {
      move(fight.lane);
      const open=fight.phase==='opening';
      pulse.disabled=!open||fight.countered;
      const targets=lanes.filter((_,i)=>danger(fight,i as Lane));
      field.dataset.phase=fight.phase;
      stripes.forEach((stripe,i)=>stripe.toggleAttribute('data-danger',!open&&danger(fight,i as Lane)));
      const message=(open?'Pemindai terbuka':fight.phase==='strike'?'Derek menyapu':'Awas')+(open?'':' · '+targets.join(' dan '));
      readings.textContent=`${message} | Lambung ${fight.cells}/3 · Pulsa ${fight.counters}/2 · Kapal di ${lanes[fight.lane]}`;
    }
    function tick(now:number) {
      if(closed) return;
      const dt=(now-last)/1000;last=now;
      if (!document.hidden&&document.hasFocus()) tickFight(fight,dt);
      if(fight.cells===0) {
        battleKey=undefined;field.dataset.phase='sail';readings.textContent='Kapal ditarik ke tempat aman. Checkpoint fase ini tersimpan.';
        actions.replaceChildren();button('Coba lagi',startBattle,true).focus();return;
      }
      const current=[fight.phase,fight.turn,fight.cells].join('-');
      if(current!==previous) {previous=current;renderFight();}
      frame=requestAnimationFrame(tick);
    }
    renderFight();actions.querySelector('button')?.focus({preventScroll:true});frame=requestAnimationFrame(tick);
  }
  get<HTMLButtonElement>('.estuary-exit').onclick=options.leave;draw();
  return ()=>{closed=true;root.removeEventListener('keydown',onKey);cancelAnimationFrame(frame);};
}
