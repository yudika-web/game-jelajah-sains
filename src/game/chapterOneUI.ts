import './chapterOne.css';
import explorer from '../assets/arena/penjelajah.webp';
import drone from '../assets/arena/drone.webp';
import {chapterOne,type ChapterMission} from './chapterOne';

interface Options {
  index: number;
  save(index:number):Promise<boolean>;
  leave():void;
  next():void;
  cue(success:boolean):void;
}
export function mountChapterOne(root:HTMLElement,id:ChapterMission,options:Options) {
  const story=chapterOne[id];
  root.innerHTML=`<section class="chapter-one" data-mission="${id}">
    <div class="chapter-landscape">
      <img class="chapter-explorer" src="${explorer}" alt="Penjelajah">
      ${id==='A01' ? `<img class="chapter-drone" src="${drone}" alt="Drone Patroli">` : ''}
      ${id==='A02' ? '<div class="chapter-relays" aria-hidden="true"><i></i><i></i><i></i></div>' : ''}
      <div class="chapter-pulse" aria-hidden="true"></div>
      <div class="chapter-markers" aria-label="Lokasi di jalur"></div>
    </div>
    <div class="chapter-controls">
      <p class="chapter-step"></p><h3></h3><p class="chapter-instructions"></p>
      <div class="chapter-actions"></div>
      <p class="chapter-feedback" role="status"></p>
      <details><summary>Catatan ekspedisi</summary><ol></ol></details>
      <button type="button" class="secondary chapter-exit">Ke Pusat Misi</button>
    </div>
  </section>`;
  const get=<T extends HTMLElement=HTMLElement>(selector:string)=>root.querySelector<T>(selector)!;
  const map=get('.chapter-landscape'), hero=get('.chapter-explorer'), heading=get('h3');
  const markers=get('.chapter-markers'), actions=get('.chapter-actions'), feedback=get('.chapter-feedback');
  const log=get('ol');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduce) hero.style.transition='none';
  let step=options.index, pending=false, closed=false;
  function button(parent:HTMLElement,label:string,fn:()=>void,primary=false) {
    const node=document.createElement('button');
    node.type='button';node.className=primary?'primary':'secondary';node.textContent=label;
    node.onclick=()=>{if(!closed && !pending) fn();};parent.append(node);return node;
  }
  function draw() {
    const current=story.steps[step];
    markers.replaceChildren();actions.replaceChildren();feedback.textContent='';
    map.dataset.stage=String(step);
    map.classList.remove('inspected');
    get('.chapter-step').textContent=`Bab I · ${Math.min(step+1,story.steps.length)}/${story.steps.length}`;
    heading.textContent=current?.title??'Misi selesai';
    get('.chapter-instructions').textContent=current ? story.story : story.recap+' · 100 XP Ekspedisi tercatat.';
    log.replaceChildren(...story.steps.slice(0,step).map(({evidence})=>{
      const item=document.createElement('li');item.textContent=evidence;return item;
    }));
    if(!current) {
      get('.chapter-step').textContent='Bab I · Selesai';
      feedback.textContent=story.steps.at(-1)!.evidence;
      button(actions,id==='A01'?'Lanjut ke A02':'Lanjut ke A03',options.next,true).focus({preventScroll:true});
      return;
    }
    if(step > 0) {
      hero.style.left=story.steps[step-1].x+'%';hero.style.top=story.steps[step-1].y+'%';
      feedback.textContent=story.steps[step-1].evidence;
    }
    const target=button(markers,current.title,inspect);
    target.style.left=current.x+'%';target.style.top=current.y+'%';
    button(actions,'Dekati penanda',inspect,true);
    function inspect() {
      if(!current) return;
      map.classList.add('inspected');
      hero.style.left=current.x+'%';hero.style.top=current.y+'%';
      get('.chapter-instructions').textContent=current.prompt;
      actions.replaceChildren();feedback.textContent='';
      const choices=current.choices.map((label,i)=>button(actions,label,()=>void answer(i),true));
      choices[0].focus({preventScroll:true});
      async function answer(i:number) {
        if(!current) return;
        if(i!==current.answer) {
          options.cue(false);
          feedback.textContent=id==='A01'?'Periksa kembali garis bidik atau tanda inti pada instruksi.':'Bandingkan relai yang menjawab dengan relai yang masih terputus.';
          return;
        }
        pending=true;choices.forEach(b=>b.disabled=true);
        feedback.textContent='Menyimpan checkpoint…';options.cue(true);
        try {if(await options.save(step+1) && !closed) {step++;draw();}}
        finally {pending=false;choices.forEach(b=>b.disabled=false);}
      }
    }
  }
  get<HTMLButtonElement>('.chapter-exit').onclick=options.leave;
  draw();
  return ()=>{closed=true;};
}
