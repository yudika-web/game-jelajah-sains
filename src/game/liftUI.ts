import type { PlaceId } from '../data/content';
import { liftDesigns, liftLoad, liftTitle, liftTools, type LiftTool } from '../data/liftContent';
import { liftReady, liftStepsPerTrial, measureLift, type LiftEvent, type LiftProgress } from './liftMission';

interface Options {
  get():LiftProgress;
  send(event:LiftEvent,place:PlaceId):boolean;
  open(title:string,html:string):void;
  navigate(place:PlaceId):void;
}

const el=<T extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as T|null;
const button=(id:string,label:string)=>`<button id="${id}" class="primary" type="button">${label}</button>`;
const fmt=(value:number)=>value.toLocaleString('id-ID',{maximumFractionDigits:2});
const feedback='<p class="feedback" id="lift-feedback" role="status"></p>';

function diagram(tool:LiftTool,step:number) {
  const fraction=step/liftStepsPerTrial;
  const tank=(x:number,y:number)=>`<g transform="translate(${x} ${y})">
    <rect width="34" height="34" rx="4" fill="#6b9ba0" stroke="#3f636b" stroke-width="2"/>
    <path d="M6 11h22M6 24h22" stroke="#b3c9bd" stroke-width="3"/>
  </g>`;
  const moving=138-55*fraction;
  const construction=tool==='ramp'
    ? `<path d="M38 185H251V130Z" fill="#d3c19a" stroke="#6f7455" stroke-width="2"/>
        ${tank(21+213*fraction,151-55*fraction)}
        <path d="M273 185v-55m-5 55h10m-10-55h10" stroke="#5f6951" fill="none"/>
        <text x="287" y="162">1 m</text><text x="109" y="213">Lintasan 4 m</text>`
    : `<path d="M75 33H230M93 33v157M59 190h233" stroke="#79694f" stroke-width="5" fill="none"/>
        <path d="M130 34V${moving}a17 17 0 0 0 34 0V50a17 17 0 0 1 34 0v${29+110*fraction}" stroke="#65816e" stroke-width="3" fill="none"/>
        <circle cx="181" cy="51" r="13" fill="#d4b77d"/><circle cx="147" cy="${moving}" r="13" fill="#d4b77d"/>
        <path d="M147 ${moving+13}v6" stroke="#79694f" stroke-width="3"/>
        ${tank(130,moving+19)}
        <path d="M213 ${67+110*fraction}v23l-5-6m5 6 5-6" stroke="#42685f" stroke-width="2.5" fill="none"/>
        <text x="228" y="${83+110*fraction}">Ujung tarik</text>`;
  return `<figure class="lift-diagram"><svg viewBox="0 0 380 225" role="img" aria-label="Model ${liftDesigns[tool].name}. Tandon berada pada langkah ${step} dari ${liftStepsPerTrial}.">
    <rect width="380" height="225" rx="12" fill="#eaf0df"/>${construction}
    <text x="18" y="23">Model ideal · beban ${liftLoad.weightN} N</text>
  </svg><figcaption>${liftDesigns[tool].note} Gerak diperlambat dalam empat langkah.</figcaption></figure>`;
}

function measurements(p:LiftProgress) {
  const rows=liftTools.filter(tool=>p.records[tool]);
  if(!rows.length) return '<p>Belum ada hasil yang dicatat.</p>';
  return `<div class="table-scroll"><table id="lift-results"><caption>Pengukuran yang sudah dicatat</caption>
    <thead><tr><th scope="col">Rancangan</th><th scope="col">Gaya (N)</th><th scope="col">Jarak tarik (m)</th><th scope="col">Kenaikan (m)</th><th scope="col">Usaha (J)</th></tr></thead>
    <tbody>${rows.map(tool=>{
      const r=p.records[tool]!;
      return `<tr data-lift-record="${tool}"><th scope="row">${liftDesigns[tool].name}</th><td>${fmt(r.forceN)}</td><td>${fmt(r.distanceM)}</td><td>${fmt(r.heightM)}</td><td>${fmt(r.workJ)}</td></tr>`;
    }).join('')}</tbody></table></div>`;
}

const conclusion=`<form id="lift-conclusion" class="form-grid">
  <label>Alat mana yang memerlukan gaya lebih kecil?
    <select name="lower" required><option value="">Pilih…</option><option value="ramp">Bidang miring</option><option value="pulley">Katrol bergerak</option></select></label>
  <label>Bagaimana usaha kedua rancangan pada model ideal?
    <select name="work" required><option value="">Pilih…</option><option value="same">Sama, 120 J</option><option value="less">Bidang miring selalu membutuhkan usaha lebih kecil</option></select></label>
  <label>Mengapa gaya yang diperlukan berbeda?
    <select name="reason" required><option value="">Pilih…</option><option value="longer">Bidang miring memperpanjang jarak tarik sehingga gaya dapat lebih kecil</option><option value="weight">Berat tandon berubah ketika alat diganti</option></select></label>
  <button class="primary">Simpan kesimpulan</button>
</form>`;

export function createLiftUI(o:Options) {
  const bind=(id:string,fn:()=>void)=>{const control=el(id);if(control)control.onclick=fn;};

  function mentor() {
    const p=o.get();
    o.open('Kak Bima · '+liftTitle,
      `<p>Angkat tandon model seberat ${liftLoad.weightN} N setinggi ${liftLoad.riseM} m. Ukur gaya dan jarak tarik dengan setiap rancangan, lalu bandingkan usaha berdasarkan catatanmu.</p>`+
      (p.accepted?button('lift-to-book','Ke buku usaha'):button('lift-accept','Terima tugas M10')));
    bind('lift-accept',()=>{if(o.send({type:'accept'},'bima'))mentor();});
    bind('lift-to-book',()=>o.navigate('liftBook'));
  }

  function book() {
    const p=o.get();
    o.open('Buku Usaha dan Pesawat Sederhana',
      '<p>Untuk gaya tetap yang sejajar perpindahan, usaha = gaya (N) × jarak searah gaya (m), dalam joule (J). Tarikan pada bidang miring sejajar lintasan. Katrol bergerak memakai dua ruas tali penopang. Model mengabaikan gesekan bidang, massa tali dan katrol, serta perubahan energi kinetik. Kenaikan tandon memberi tambahan energi potensial sebesar berat × tinggi.</p>'+
      (p.read?button('lift-to-bench','Ke meja uji'):p.accepted?button('lift-read','Catat bacaan'):button('lift-to-bima','Temui Kak Bima')));
    bind('lift-read',()=>{if(o.send({type:'read'},'liftBook'))book();});
    bind('lift-to-bima',()=>o.navigate('bima'));
    bind('lift-to-bench',()=>o.navigate('liftBench'));
  }

  function bench() {
    const p=o.get(), trial=p.trial, step=trial?.step??0;
    if(!p.read) {
      o.open('Meja Uji Angkat Tandon','<p>Terima tugas dan catat bacaan tentang usaha sebelum menguji rancangan.</p>'+button('lift-to-book','Ke buku usaha'));
      bind('lift-to-book',()=>o.navigate('liftBook'));
      return;
    }
    const meter=trial?measureLift(trial.tool,step):null;
    const instrument=meter?`<dl class="lift-meter"><div><dt>Gaya tarik model</dt><dd>${step?fmt(meter.forceN)+' N':'—'}</dd></div>
      <div><dt>Jarak tarik</dt><dd>${fmt(meter.distanceM)} m</dd></div><div><dt>Kenaikan</dt><dd>${fmt(meter.heightM)} m</dd></div>
      <div><dt>Usaha masuk</dt><dd>${fmt(meter.workJ)} J</dd></div></dl>`:'';
    o.open('Meja Uji Angkat Tandon',
      (p.completed?'<div class="success-banner">M10 selesai · 100 XP · 100 Koin Sains</div>':
        `<div class="lift-tools" aria-label="Pilih alat">${liftTools.map(tool=>`<button type="button" class="secondary" data-lift-tool="${tool}" aria-pressed="${p.tool===tool}">${liftDesigns[tool].name}</button>`).join('')}</div>`)+
      (p.tool&&!p.completed?diagram(p.tool,step):'')+instrument+
      (p.completed?'':trial?
        (step===liftStepsPerTrial?button('lift-record','Catat pengukuran'):button('lift-advance','Tarik satu langkah'))+
        '<button class="secondary" type="button" id="lift-discard">Batalkan uji</button>'
        :p.tool?button('lift-start','Siapkan uji'):'<p>Pilih rancangan untuk memulai.</p>')+
      measurements(p)+(!p.completed&&liftReady(p)&&!trial?conclusion:'')+feedback);
    const send=(event:LiftEvent)=>{if(o.send(event,'liftBench'))bench();};
    for(const toggle of document.querySelectorAll<HTMLButtonElement>('[data-lift-tool]')) {
      toggle.onclick=()=>send({type:'choose',tool:toggle.dataset.liftTool as LiftTool});
    }
    bind('lift-start',()=>send({type:'start'}));
    if(trial) {
      bind('lift-advance',()=>send({type:'advance',id:trial.id,expectedStep:step}));
      bind('lift-record',()=>send({type:'record',id:trial.id}));
      bind('lift-discard',()=>send({type:'discard',id:trial.id}));
    }
    const form=el<HTMLFormElement>('lift-conclusion');
    if(form) form.onsubmit=event=>{
      event.preventDefault();
      const data=new FormData(form);
      const answer={lower:String(data.get('lower')),work:String(data.get('work')),reason:String(data.get('reason'))};
      if(o.send({type:'finish',answer},'liftBench'))bench();
      else el('lift-feedback')!.textContent='Periksa pasangan gaya dan jarak pada setiap baris. Kalikan untuk membandingkan usaha pada kenaikan yang sama.';
    };
  }

  function journal() {
    const p=o.get();
    o.open('Jurnal · '+liftTitle,measurements(p)+(p.completed?
      '<p>Bidang miring memerlukan gaya lebih kecil dan jarak tarik lebih panjang. Pada model ideal, kedua rancangan sama-sama memerlukan 120 J untuk menaikkan tandon 1 m.</p>':''));
  }

  return {mentor,book,bench,journal};
}
