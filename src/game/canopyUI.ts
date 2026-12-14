import './canopy.css';
import {fieldStep} from './rimbaQuest';
import heroArt from '../assets/arena/penjelajah.webp';
import rangerArt from '../assets/canopy/petugas.webp';
import droneArt from '../assets/arena/drone.webp';
import guardianArt from '../assets/canopy/penjaga.webp';
import {
  counter, danger, defend, fanLane, goal, lanes, newFight, nextCanopy, pattern, safeWind, startCanopy, stepNames, tickFight,
  type CanopyFight, type CanopyRun, type Direction, type FightStep, type Lane, type Route, type StoryMode,
} from './canopyMission';
import { explorerStats, type Expedition } from './trainingArena';

interface Options {
  stats:()=>ReturnType<typeof explorerStats>;
  progress(): Expedition;
  save(mode: StoryMode, run: CanopyRun): Promise<boolean>;
  leave(): void;
  cross(): void;
  walk(mode: StoryMode, route: Route): void;
  explore(run:CanopyRun):void;
  resume?: StoryMode|CanopyRun;
  cue(low: boolean): void;
  reduced: boolean;
}

export function windJournal(run: CanopyRun) {
  if (!run.wind) return 'Pengamatan dua pita dan kapsul belum dicatat.';
  const w=run.wind;
  return `Prediksi ke ${w.prediction}. Kapsul teramati bergeser ke ${w.observed}. ${w.revised ? 'Prediksi atau pilihan kipas direvisi.' : 'Lintasan aman pada uji pertama.'} Penjaga berhasil menyeberang.`;
}

export function mountCanopy(root: HTMLElement, options: Options) {
  root.innerHTML = `<section class="canopy-mission"><div class="canopy-summary"><strong></strong><span></span></div>
    <div class="canopy-layout"><div class="canopy-field" aria-label="Pelataran suar dan jalur Rimba">
      <div class="canopy-lanes" aria-hidden="true"><i></i><i></i><i></i></div>
      <img class="canopy-foe" alt="" draggable="false"><img class="canopy-hero" src="${heroArt}" alt="Penjelajah" draggable="false">
      <img class="canopy-ranger" src="${rangerArt}" alt="Penjaga pos membawa lentera" hidden>
      <div class="canopy-ribbons" hidden><span>➜</span><span>➜</span></div><div class="canopy-capsule" hidden></div>
      <div class="canopy-fans" hidden aria-hidden="true"><i></i><i></i></div>
      <div class="canopy-flare" aria-hidden="true"></div><div class="canopy-markers"></div><div class="canopy-caption"></div>
    </div><div class="canopy-side"><h3></h3><p class="canopy-message" role="status"></p><div class="canopy-actions"></div></div></div>
    <footer><button type="button" class="secondary canopy-exit">Ke Pusat Misi</button>
    <details><summary>Jurnal &amp; kendali</summary><p class="canopy-log"></p><p>Pilih ceruk dengan A/D atau panah. F mengirim pulsa dan G mengaktifkan perisai. Ketuk ceruk atau tombol aksi bila memakai layar sentuh. P menjeda pertarungan.</p></details></footer></section>`;
  const get=<T extends HTMLElement=HTMLElement>(selector:string)=>root.querySelector<T>(selector)!;
  const field=get('.canopy-field'), hero=get('.canopy-hero'), foe=get<HTMLImageElement>('.canopy-foe');
  const markers=get('.canopy-markers'), caption=get('.canopy-caption'), ribbons=get('.canopy-ribbons'), capsule=get('.canopy-capsule');
  const heading=get('.canopy-side h3'), message=get('.canopy-message'), actions=get('.canopy-actions');
  const title=get('.canopy-summary strong'), status=get('.canopy-summary span'), log=get('.canopy-log'), details=get<HTMLDetailsElement>('details');
  const rangerSprite=get('.canopy-ranger');
  const strips=Array.from(field.querySelectorAll<HTMLElement>('.canopy-lanes i'));
  const events=new AbortController();
  let mode:StoryMode='campaign', run:CanopyRun | undefined, fight:CanopyFight | undefined;
  let slow=false, paused=false, practice=false, practiceOnly=false, soloReplay=false, busy=false, disposed=false;
  let losses=0, raf=0, stamp=0, lane:Lane=1;
  const setText=(el:HTMLElement,s:string)=>{if(el.textContent!==s) el.textContent=s;};
  function button(label:string,fn:()=>void,parent=actions,primary=false) {
    const b=document.createElement('button'); b.type='button'; b.className=primary?'primary':'secondary';
    b.textContent=label; b.onclick=()=>{if(!busy && !disposed) fn();}; parent.append(b); return b;
  }
  function marker(label:string,x:number,y:number,fn:()=>void) {
    const b=button(label,fn,markers);b.style.left=x+'%';b.style.top=y+'%';return b;
  }
  function moveTo(x:number,y:number) { hero.style.left=x+'%';hero.style.top=y+'%'; }
  function panel(name:string,desc:string) {
    cancelAnimationFrame(raf); fight=undefined; paused=false;
    heading.textContent=name; message.textContent=desc; actions.replaceChildren(); markers.replaceChildren();
    rangerSprite.hidden=!run || !['ranger','wind','complete'].includes(run.step);
    rangerSprite.style.left=run?.step==='wind' && run.route==='tanah'?'22%':'73%';
    get('.canopy-fans').hidden=run?.step!=='wind' && run?.step!=='fans';
    foe.hidden=true; hero.hidden=false; ribbons.hidden=true; capsule.hidden=true;
    field.classList.remove('countered');field.dataset.pattern=''; field.dataset.phase=''; field.classList.toggle('still',options.reduced);
    strips.forEach(el=>el.className=''); hero.classList.remove('protected');
    title.textContent=run ? stepNames[run.step] : 'Suar Padam di Rimba';
    status.textContent=run ? (mode==='campaign'?'Cerita':'Mandiri')+' · Jalur '+run.route : 'Bab I · Ekspedisi';
    caption.textContent=run?.route==='tanah'?'Jalur tanah · Tepian akar':'Jalur kanopi · Titian pengawas';
    log.textContent=run ? windJournal(run) : 'Pilih mode untuk membuka catatan ekspedisi.';
    field.dataset.route=run?.route??'';
    field.classList.toggle('restored',run?.step==='complete');
    field.classList.toggle('on-trail',!!run && ['trail','drone','ranger'].includes(run.step));
  }
  async function commit(next:CanopyRun) {
    if(busy || disposed) return;
    busy=true;
    try {
      if(!soloReplay && !await options.save(mode,next)) return;
      if(disposed) return;
      run=next; losses=0; practice=false; draw();
    } finally { busy=false; }
  }
  function lobby() {
    run=undefined; soloReplay=false;practice=false;practiceOnly=false;
    panel('Pesan Pak Damar','“Radio di balik titian masih berbunyi. Temukan pos penjaga dan turunkan jembatan.”');
    caption.textContent='Pos perbatasan Kebun–Rimba';
    moveTo(26,75);
    for(const [key,label] of [['campaign','Ikuti cerita'],['solo','Mainkan mandiri']] as const) {
      const saved=options.progress().canopy?.[key];
      button(saved ? (saved.step==='complete'?'Lihat hasil':'Lanjutkan')+' · '+(key==='campaign'?'cerita':'mandiri') : label,()=>{
        mode=key; run=saved; if(run) draw(); else chooseRoute();
      },actions,key==='campaign');
    }
    button('Latih Penjaga Kanopi',practiceMenu);
    message.textContent+=' Cerita 3D memulihkan jembatan di dunia Rimba dan memberi 100 XP. Mode mandiri menyimpan hasil latihan tersendiri.';
  }
  function practiceMenu() {
    practiceOnly=true;
    panel('Latihan Penjaga Kanopi','Pilih satu pola untuk dicoba dengan tiga sel perisai. Kamu dapat mengulang setiap fase.');
    caption.textContent='Arena latihan · Penjaga Kanopi';status.textContent='Latihan pola';
    foe.src=guardianArt;foe.hidden=false;foe.alt='Penjaga Kanopi';moveTo(50,80);
    for(const step of ['sweep','fans','storm'] as const) button(stepNames[step],()=>briefing(step));
    button('Kembali ke pilihan mode',lobby);
  }
  function chooseRoute() {
    panel('Pilih jalan ke suar','Di kanopi, jejak roda mengarah ke titian dengan pandangan terbuka. Di tanah, cari radio di dekat ceruk akar. Waspadai drone di kedua jalur.');
    caption.textContent='Pos awal · Pilih salah satu rute'; moveTo(50,83);
    for(const [route,label,x,y] of [['kanopi','Jalur kanopi',26,40],['tanah','Jalur tanah',74,67]] as const) {
      marker(label,x,y,()=>void commit(startCanopy(route)));
    }
    button('Kembali ke pilihan mode',lobby);
  }
  function trail() {
    const upper=run!.route==='kanopi';
    panel(upper?'Di atas titian':'Di bawah akar','Ikuti tanda di medan untuk mencari asal panggilan radio.');
    moveTo(upper?18:75,80);
    if(!soloReplay) button('Telusuri jalur di Rimba 3D',()=>options.walk(mode,run!.route));
    marker(upper?'Periksa jejak roda':'Dengarkan radio',upper?35:65,upper?40:65,()=>{
      moveTo(upper?35:65,upper?48:73); markers.replaceChildren();
      message.textContent=upper?'Bekas roda membelok di atas papan. Drone menjaga sambungan titian.':'Suara penjaga terdengar dari ceruk. Sebuah drone mengintai bukaan di antara akar.';
      marker(upper?'Susuri titian':'Lewati ceruk akar',upper?72:29,43,()=>void commit(nextCanopy(run!)));
    });
  }
  function ranger() {
    panel('Lentera penjaga','“Saya di sini! Kapsul melintas di depan jalan keluar. Bisakah kamu memutar kipas dari ceruk?”');
    moveTo(24,76);
    marker('Hampiri lentera radio',67,55,()=>void commit(nextCanopy(run!)));
  }
  function wind() {
    const intended=safeWind(run!.route), guardSide=intended==='barat'?'timur':'barat';
    let prediction:Direction, observed:Direction|undefined, revised=false;
    panel('Dua pita angin',`Penjaga menunggu di sisi ${guardSide}. Kedua pita menunjuk ke ${intended}. Prediksi ke mana kapsul ringan akan bergeser jika kipas mengikuti pita.`);
    ribbons.hidden=false;ribbons.dataset.dir=intended; moveTo(28,75);
    const readout=()=>{caption.textContent='Pita pos dan pita jembatan · '+intended.toUpperCase();};
    readout();
    function controls() {
      actions.replaceChildren();
      for(const d of ['barat','timur'] as const) button('Putar kipas ke '+d,()=>{
        observed=d; revised ||= d!==intended;
        capsule.hidden=false; capsule.classList.remove('travel'); void capsule.offsetWidth;
        capsule.dataset.dir=d; capsule.classList.add('travel');
        message.textContent=d===intended ? 'Kapsul bergeser ke '+d+'. Lintasan penjaga aman.' : 'Kapsul melintas di sisi penjaga. Balikkan kipas dan amati lagi.';
        controls();
      });
      if(observed===intended) button('Dampingi penjaga menyeberang',()=>{
        void commit(nextCanopy(run!,{prediction,observed:intended,revised:revised || prediction!==intended}));
      },actions,true);
    }
    for(const d of ['barat','timur'] as const) button('Prediksi ke '+d,()=>{
      prediction=d;message.textContent='Prediksi tersimpan. Arahkan kipas agar kapsul menjauhi penjaga.';controls();
    });
  }

  function briefing(step:FightStep) {
    const instructions = {drone:'Drone mengunci satu titik. Tinggalkan garis bidik, kemudian kirim pulsa saat inti terbuka.',
      sweep:'Dua lengan menyapu petak yang diarsir. Pindah ke ceruk aman lalu kirim satu pulsa. Balas pada dua bukaan.',
      fans:'Pita menunjukkan panel kipas yang bebas dari sulur. Pindah ke sana, lalu aktifkan kipas saat sulur mengendur. Dua panel bergantian.',
      storm:'Sapuan lengan dan lontaran kapsul bergantian. Hindari tanda di tanah. Balas pada dua bukaan inti untuk mencapai konsol.'};
    panel(step==='drone'?'Drone Patroli':'Penjaga Kanopi',instructions[step]);
    foe.hidden=false; foe.src=step==='drone'?droneArt:guardianArt; foe.alt=step==='drone'?'Drone Patroli':'Penjaga Kanopi';
    moveTo(50,82);
    button('Mulai '+(step==='drone'?'pertemuan':'fase'),()=>{practice=practiceOnly;startFight(step);},actions,true);
    button(slow?'Peringatan lambat ✓':'Perlambat serangan',()=>{slow=!slow;briefing(step);});
    if(practiceOnly) button('Pilih fase lain',practiceMenu);
    else if(step!=='drone') button('Latih pola fase ini',()=>{practice=true;startFight(step);});
  }
  function startFight(step:FightStep) {
    cancelAnimationFrame(raf); actions.replaceChildren();markers.replaceChildren();details.open=false;
    get('.canopy-fans').hidden=step!=='fans';
    fight=newFight(step,slow);if(step==='drone' && run?.route==='tanah') fight.lane=0;
    lane=fight.lane;paused=false;
    for(const [i,name] of lanes.entries()) marker(name[0].toUpperCase()+name.slice(1),[18,50,82][i],90,()=>shift(i as Lane));
    const action=step==='fans'?'fan':'pulse';
    button(action==='fan'?'Aktifkan kipas':'Pulsa · F',()=>act(action),actions,true);
    button('Perisai · G',()=>{if(fight && !paused) defend(fight);});
    button('Jeda · P',pause);
    options.cue(false); paint(); stamp=performance.now(); raf=requestAnimationFrame(frame);
  }
  function shift(next:Lane) {if(fight && !paused) {lane=next;fight.lane=next;paint();}}
  function act(action:'fan'|'pulse') {
    const f=fight;if(!f || paused || !counter(f,action)) return;
    if(f.counters===goal(f.step)) {
      cancelAnimationFrame(raf);fight=undefined;
      if(practice){
        practice=false;
        if(practiceOnly) {practiceMenu();message.textContent='Pola berhasil dilatih. Pilih pola berikutnya.';}
        else {briefing(f.step);message.textContent='Pola berhasil dilatih. Mulai fase untuk melanjutkan cerita.';}
      }
      else void commit(nextCanopy(run!));
    } else paint();
  }
  function paint() {
    const f=fight;if(!f) return;
    const p=pattern(f);
    const safe=lanes.filter((_,i)=>!danger(f,i as Lane)).join(' atau ');
    const warning=p==='sulur'?'Pita menunjuk '+lanes[fanLane(f)]+'. Dekati panel itu.':p==='kapsul'?'Kapsul jatuh di '+lanes[f.target]+'.':'Pindah ke '+safe+'.';
    field.dataset.pattern=p;field.dataset.phase=f.phase;
    ribbons.hidden=f.step!=='fans';
    if(f.step==='fans') ribbons.dataset.dir=lanes[fanLane(f)];
    moveTo([18,50,82][lane],78);hero.classList.toggle('protected',f.shield>0);
    strips.forEach((el,i)=>el.classList.toggle('danger',f.phase!=='opening' && danger(f,i as Lane)));
    setText(caption,(practice?'Latih pola · ':'')+'Sel '+f.cells+'/3 · Balasan '+f.counters+'/'+goal(f.step));
    setText(message,paused?'Waktu berhenti. Lanjutkan saat siap.':f.phase==='warning' ? (p==='sapuan'?'Sapuan lengan. ':'')+warning :
      f.phase==='strike' ? (p==='sulur'?'Sulur menutup jalur.':'Lintasan terkena serangan.') :
      f.countered?'Balasan berhasil. Bersiap untuk pola berikutnya.':p==='sulur'?'Sulur mengendur. Aktifkan kipas di '+lanes[fanLane(f)]+'.':'Inti terbuka! Kirim pulsa.');
    field.style.setProperty('--shot-x',[18,50,82][f.target]+'%');
    field.style.setProperty('--hero-x',[18,50,82][lane]+'%');
    field.classList.toggle('countered',f.phase==='opening' && f.countered);
    setText(title,stepNames[f.step]);
  }
  function frame(now:number) {
    if(!fight || paused || disposed) return;
    const f=fight, previous=f.phase; tickFight(f,(now-stamp)/1000);stamp=now;
    if(!f.cells) {
      cancelAnimationFrame(raf);fight=undefined;losses++;practice=false;
      panel('Perisai habis',losses>1?'Coba latihan pola atau perlambat peringatan. Checkpoint ada di awal fase ini.':'Kembali ke awal pertemuan ini dengan tiga sel penuh.');
      button('Ulangi checkpoint',()=>briefing(f.step),actions,true);
      button('Latih pola',()=>{briefing(f.step);practice=true;startFight(f.step);});
      button('Perlambat serangan',()=>{slow=true;briefing(f.step);});
      return;
    }
    if(previous!==f.phase && f.phase==='warning') options.cue(pattern(f)==='kapsul');
    paint();raf=requestAnimationFrame(frame);
  }
  function pause() {
    if(!fight || paused) return;
    paused=true;cancelAnimationFrame(raf);paint();
    const resume=button('Lanjutkan pertarungan',()=>{
      if(!fight || document.hidden) return;
      details.open=false;paused=false;resume.remove();stamp=performance.now();raf=requestAnimationFrame(frame);
    },actions,true); resume.focus({preventScroll:true});
  }
  function draw() {
    const r=run!;
    if(mode==='campaign'&&fieldStep(r)){options.explore(r);return;}
    switch(r.step) {
      case 'trail': trail();break;
      case 'drone': case 'sweep': case 'fans': case 'storm': briefing(r.step);break;
      case 'ranger':ranger();break;
      case 'wind':wind();break;
      case 'console':
        panel('Panel kendali terbuka','Inti sudah tenang. Dekati konsol, pulihkan suar, lalu turunkan jembatan.');
        moveTo(50,80);marker('Dekati konsol',28,48,()=>{moveTo(28,58);markers.replaceChildren();button('Turunkan jembatan',()=>void commit(nextCanopy(r)),actions,true);});
        break;
      case 'complete':
        panel('Penjaga kembali ke pos',mode==='campaign'?'Suar menyala dan titian barat terhubung ke jalan timur. Hadiah cerita pertama tercatat · 100 XP Ekspedisi.':'Penyelamatan mandiri selesai. Ikuti cerita untuk membuka jembatan di Rimba.');
        const stats=options.stats();status.textContent+=' · Lv. '+stats.level+' · '+stats.xp+' XP';
        caption.textContent='Jurnal penyelamatan · Jalur '+r.route;moveTo(66,68);
        if(mode==='campaign'){
          button('Seberangi jembatan di Rimba',options.cross,actions,true);
          button('Ulangi cerita 3D',()=>{run=undefined;chooseRoute();});
        }
        else button('Ikuti cerita',()=>{mode='campaign';soloReplay=false;run=options.progress().canopy?.campaign;if(run) draw();else chooseRoute();},actions,true);
        const solo=options.progress().canopy?.solo;
        button(solo && solo.step!=='complete'?'Lanjutkan latihan mandiri':'Ulangi secara mandiri',()=>{
          mode='solo';soloReplay=solo?.step==='complete';run=soloReplay?undefined:solo;
          if(run) draw();else chooseRoute();
        });
        break;
    }
  }
  get('.canopy-exit').onclick=options.leave;
  details.ontoggle=()=>{if(details.open) pause();};
  window.addEventListener('blur',pause,{signal:events.signal});
  document.addEventListener('visibilitychange',()=>{if(document.hidden) pause();},{signal:events.signal});
  document.addEventListener('keydown',ev=>{
    if(!fight || paused || ev.altKey || ev.ctrlKey || ev.metaKey) return;
    const key=ev.key.toLowerCase();
    if(!['a','d','arrowleft','arrowright','f','g','p','escape'].includes(key)) return;
    ev.preventDefault();ev.stopPropagation();if(ev.repeat) return;
    if(key==='p'||key==='escape') pause();
    else if(key==='g') defend(fight);
    else if(key==='f') act(fight.step==='fans'?'fan':'pulse');
    else shift(Math.max(0,Math.min(2,lane+(['a','arrowleft'].includes(key)?-1:1))) as Lane);
  },{capture:true,signal:events.signal});
  if(typeof options.resume==='object'){
    run=options.resume;draw();
  }else if(options.resume && options.progress().canopy?.[options.resume]) {
    mode=options.resume;run=options.progress().canopy![mode];draw();
  } else lobby();
  return ()=>{disposed=true;events.abort();cancelAnimationFrame(raf);};
}
