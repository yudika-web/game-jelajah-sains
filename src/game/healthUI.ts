import type { PlaceId } from '../data/content';
import {
  breathingData, breathSeconds, healthConclusion, healthEpisodes, healthIds, type HealthId,
} from '../data/healthContent';
import {healthCount,type HealthEvent,type HealthProgress,type HealthEpisodeProgress} from './healthMission';

interface Options {
  classEpisode?(): HealthId | undefined;
  get():HealthProgress;
  send(event:HealthEvent):boolean;
  open(title:string,content:string):void;
  navigate(place:PlaceId):void;
}

const feedback='<p class="feedback" id="health-feedback" role="status"></p>';
const el=<T extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as T | null;

function question(id:string,prompt:string,choices:readonly (readonly [string,string])[],label:string) {
  return `<form id="${id}" class="form-grid">
    <label>${prompt}<select name="answer" required><option value="">Pilih…</option>
      ${choices.map(([value,text])=>`<option value="${value}">${text}</option>`).join('')}</select></label>
    <button class="primary">${label}</button>
  </form>`;
}

function breathTable(observations:HealthEpisodeProgress['observations']) {
  const rows=observations.flatMap(entry=>entry.reading?[{label:breathingData[entry.task as keyof typeof breathingData].label,...entry.reading}]:[]);
  if(!rows.length) return '';
  const last=rows.at(-1)!.cycles;
  const points=Array.from({length:last*12+1},(_,i)=>`${18+330*i/(last*12)},${59-24*Math.sin(i/12*Math.PI*2)}`).join(' ');
  return `<figure class="health-breath"><svg viewBox="0 0 370 100" role="img" aria-label="${last} siklus napas model selama ${breathSeconds} detik">
    <rect width="370" height="100" rx="10" fill="#edf1df"/><path d="M18 59H348" stroke="#a7b69b" fill="none"/>
    <polyline points="${points}" stroke="#316f62" stroke-width="2.5" fill="none"/>
    <text x="18" y="90">0 s</text><text x="315" y="90">${breathSeconds} s</text>
  </svg><figcaption>Rekaman siklus terakhir pada model. Data fiktif.</figcaption></figure>
    <div class="table-scroll"><table id="health-breath-table"><caption>Perbandingan napas model</caption>
    <thead><tr><th scope="col">Kondisi</th><th scope="col">Siklus / ${breathSeconds} s</th><th scope="col">Napas/menit</th></tr></thead>
    <tbody>${rows.map(r=>`<tr><th scope="row">${r.label}</th><td>${r.cycles}</td><td>${r.perMinute}</td></tr>`).join('')}</tbody>
    </table></div>`;
}

function model(id:HealthId, p:HealthEpisodeProgress) {
  const definition=healthEpisodes[id];
  if(id==='M09-E2') return breathTable(p.observations);
  if(!p.observations.length) return '';
  const last=definition.tasks[p.observations.length-1];
  const steps=p.observations.map((entry,i)=>definition.tasks[i].choices.find(([choice])=>choice===entry.choice)![1]);
  if(id==='M09-E4') {
    const names=['Urea dalam darah','Karbon dioksida','Air dan garam pada keringat','Limbah nitrogen'];
    return `<div class="callout" id="health-model"><p>${last.result}</p>
      <ul>${steps.map((label,i)=>`<li>${names[i]} → ${label}</li>`).join('')}</ul></div>`;
  }
  const route=id==='M09-E1'?steps.slice(2):['Bilik kanan',...steps];
  const cards=id==='M09-E1'?`<details ${route.length?'':'open'}><summary>Kartu menu yang sudah diperiksa</summary>
    <ul>${definition.tasks.slice(0,Math.min(2,steps.length)).map(task=>`<li>${task.result}</li>`).join('')}</ul></details>`:'';
  return `<div class="callout" id="health-model">${cards}${route.length?
    `<p>${last.result}</p><p class="health-route">${route.join(' → ')}</p>`:''}</div>`;
}

export function createHealthUI(o:Options) {
  let selected:HealthId|null=null;
  function respond(id:string, submit:(answer:string)=>boolean, success:()=>void, hint:string) {
    const form=el<HTMLFormElement>(id);
    if(form) form.onsubmit=event=>{
      event.preventDefault();
      if(submit(String(new FormData(form).get('answer')))) success();
      else el('health-feedback')!.textContent=hint;
    };
  }

  function menu(where:'ratri'|'healthBench') {
    const p=o.get(), count=healthCount(p);
    const intro=where==='ratri'
      ? '<p>Bu Ratri mengajakmu membandingkan empat sistem tubuh dari simulasi di meja pos.</p>' : '';
    const scoped = o.classEpisode?.();
    const chapters=(scoped ? [scoped] : healthIds).map(id=>{
      const state=p.episodes[id];
      const status=state.explanation?'Tuntas':state.read?`${state.observations.length}/${healthEpisodes[id].tasks.length} pengamatan`:'Belum mulai';
      return `<button class="secondary" type="button" data-health-episode="${id}">E${healthIds.indexOf(id)+1} · ${healthEpisodes[id].title}<small>${status}</small></button>`;
    }).join('');
    o.open(where==='ratri'?'Bu Ratri · Pos Warga Sehat':'Meja Simulasi Pos Warga Sehat',intro + `<p>${count}/4 episode selesai.</p>
      <div class="health-episodes">${chapters}</div>` +
      (p.completed?'<div class="success-banner">M09 selesai · 100 XP · 100 Koin Sains</div>'
        : count===4&&where==='healthBench'?question('health-finish',healthConclusion.prompt,healthConclusion.choices,'Simpan kesimpulan bab'):'')+feedback);
    for(const button of document.querySelectorAll<HTMLButtonElement>('[data-health-episode]')) button.onclick=()=>{
      selected=button.dataset.healthEpisode as HealthId;
      if(where==='ratri') o.navigate('healthBench');
      else episode(selected);
    };
    respond('health-finish',answer=>o.send({type:'finish',answer}),()=>menu('healthBench'),healthConclusion.hint);
  }

  function episode(id:HealthId) {
    const definition=healthEpisodes[id], p=o.get().episodes[id];
    const task=definition.tasks[p.observations.length];
    const mode=!p.read?'<button class="primary" type="button" id="health-read">Catat bacaan model</button>'
      : task?question('health-observe',task.prompt,task.choices,
        id==='M09-E2'?'Jalankan dan catat':id==='M09-E4'?'Uji kartu': 'Jalankan langkah')
      : !p.explanation?question('health-explain',definition.explanation.prompt,definition.explanation.choices,'Simpan penjelasan')
      : '<p id="health-episode-done">Episode selesai. Bukti tersimpan di Jurnal.</p>';
    o.open(`${id} · ${definition.title}`,`<p>${definition.introduction}</p>
      <details ${p.read?'':'open'}><summary>Catatan model</summary><p>${definition.notes}</p></details>`+
      model(id,p)+`<p>${p.observations.length}/${definition.tasks.length} pengamatan.</p>`+mode+feedback+
      `<button class="secondary" type="button" id="health-menu">${o.classEpisode?.() ? 'Daftar episode' : 'Semua episode'}</button>`);
    const read=el('health-read');
    if(read) read.onclick=()=>{if(o.send({type:'read',episode:id}))episode(id);};
    el('health-menu')!.onclick=()=>{selected=null;menu('healthBench');};
    if(task) respond('health-observe',choice=>o.send({type:'observe',episode:id,task:task.id,choice}),()=>episode(id),task.hint);
    respond('health-explain',answer=>o.send({type:'explain',episode:id,answer}),()=>episode(id),definition.explanation.hint);
  }

  function journal() {
    const p=o.get();
    o.open('Jurnal · Pos Warga Sehat',`<p>${healthCount(p)}/4 episode selesai${p.completed?' · Bab tuntas':''}.</p>`+
      (o.classEpisode?.() ? healthIds.filter(id=>id===o.classEpisode?.()) : healthIds).map(id=>{
        const progress=p.episodes[id], item=healthEpisodes[id];
        const explanation=item.explanation.choices.find(([key])=>key===progress.explanation)?.[1];
        return `<details><summary>${id} · ${item.title}</summary>`+
          (progress.observations.length?`<ol>${progress.observations.map((_,i)=>`<li>${item.tasks[i].result}</li>`).join('')}</ol>`:'<p>Belum ada pengamatan.</p>')+
          (id==='M09-E2'?breathTable(progress.observations):'')+
          (explanation?`<p>${explanation}</p>`:'')+'</details>';
      }).join('')+
      (p.completed?`<p>${healthConclusion.choices.find(([id])=>id===healthConclusion.answer)![1]}</p>`:''));
  }

  return {
    mentor:()=>menu('ratri'),
    station:()=>{ const id = o.classEpisode?.() ?? selected; if (id) episode(id); else menu('healthBench'); },
    journal,
  };
}
