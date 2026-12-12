import './resonance.css';
import hero from '../assets/arena/penjelajah.webp';
import golem from '../assets/resonance/golem.webp';
import {canDampen,chamberNames,crossings,exposed,ledges,phaseSeconds,relays,ridge,startEcho,tickEcho,type RidgeId} from './resonance';

interface Options {
  index:number;
  slow:boolean;
  reduced:boolean;
  save(step:number):Promise<boolean>;
  next():void;
  leave():void;
  cue(ok:boolean):void;
}

// The same samples drive the trace, the accessible description and the answer.
function trace(canvas:HTMLCanvasElement,cycles:number,amplitude:number,seconds:number) {
  const ctx=canvas.getContext('2d')!;
  const width=canvas.width,height=canvas.height;
  ctx.clearRect(0,0,width,height);
  ctx.strokeStyle='#558180';ctx.lineWidth=1;
  for(let i=0;i<=12;i++) {
    ctx.beginPath();ctx.moveTo(width*i/12,0);ctx.lineTo(width*i/12,height);ctx.stroke();
  }
  ctx.beginPath();ctx.moveTo(0,height/2);ctx.lineTo(width,height/2);ctx.stroke();
  ctx.strokeStyle='#7df4dc';ctx.lineWidth=4;ctx.beginPath();
  for(let x=0;x<=width;x++) ctx.lineTo(x,height/2-Math.sin(2*Math.PI*cycles*x/width)*amplitude*height/15);
  ctx.stroke();
  canvas.setAttribute('aria-label',cycles+' getaran penuh dalam '+seconds+' detik, amplitudo '+amplitude+' mm');
}

export function mountRidge(root:HTMLElement,id:RidgeId,options:Options) {
  root.innerHTML=`<section class="ridge" data-id="${id}" data-reduced="${options.reduced}">
    <div class="ridge-field">
      <div class="ridge-instruments"></div>
      ${id==='A09'?`<img class="ridge-golem" alt="Golem Resonansi" src="${golem}">`:''}
      <div class="ridge-floor"></div><img src="${hero}" alt="Penjelajah" class="ridge-hero">
      <div class="ridge-clock" hidden><i></i></div>
    </div>
    <div class="ridge-controls"><h3 tabindex="-1"></h3><p class="ridge-info"></p>
      <div class="ridge-actions"></div><output></output>
      <button type="button" class="ridge-exit secondary">Ke Pusat Misi</button>
    </div></section>`;
  const get=<T extends HTMLElement=HTMLElement>(selector:string)=>root.querySelector<T>(selector)!;
  const section=get('.ridge'),heading=get('h3'),info=get('.ridge-info'),actions=get('.ridge-actions');
  const instruments=get('.ridge-instruments'),feedback=get('output'),floor=get('.ridge-floor');
  const clock=get('.ridge-clock'),bar=get('.ridge-clock i'),player=get('.ridge-hero');
  let step=options.index,closed=false,saving=false,slow=options.slow,frame=0;
  let battleKeys:((event:KeyboardEvent)=>void)|undefined;
  let pauseBattle:(()=>void)|undefined;
  function button(label:string,action:()=>void,primary=false) {
    const node=document.createElement('button');
    node.type='button';node.className=primary?'primary':'secondary';node.textContent=label;
    node.onclick=()=>{if(!closed&&!saving) action();};actions.append(node);return node;
  }
  function reject(message:string) {feedback.textContent=message;options.cue(false);}
  async function advance() {
    if(saving||closed) return;
    saving=true;stopBattle();feedback.textContent='Menyimpan checkpoint…';
    try {
      if(await options.save(step+1) && !closed) {step++;options.cue(true);draw();}
      else if(!closed) {draw();feedback.textContent='Checkpoint belum tersimpan. Coba lagi.';}
    } finally {saving=false;}
  }
  function showTrace(label:string,cycles:number,amplitude:number,seconds:number) {
    const scope=document.createElement('div'),canvas=document.createElement('canvas');
    canvas.width=420;canvas.height=130;canvas.setAttribute('role','img');
    scope.textContent=label;scope.append(canvas);instruments.append(scope);
    trace(canvas,cycles,amplitude,seconds);
  }
  function draw() {
    stopBattle();actions.replaceChildren();instruments.replaceChildren();floor.replaceChildren();
    feedback.textContent='';section.dataset.phase='idle';player.style.left='50%';
    root.closest('dialog')!.scrollTop=0;
    if(step===ridge[id].end) {
      section.dataset.phase='done';
      heading.textContent=id==='A07'?'Relai tersambung':id==='A08'?'Titian terlewati':'Lift tebing aktif';
      info.textContent=id==='A07'?'Sinyal dari dua relai mengungkap titian yang bergeser di Geopark.':id==='A08'?'Getaran berasal dari tiga ruang kristal. Golem menjaga ruang pertama.':'Gema di tiga ruang telah reda. Lift menghubungkan terminal Geopark dan dataran tinggi.';
      feedback.textContent='100 XP Ekspedisi tercatat.';
      button(id==='A07'?'Lanjut ke A08':id==='A08'?'Lanjut ke A09':'Naik lift tebing',options.next,true);
    } else if(id==='A07') {
      const {cycles,seconds}=relays[step];
      heading.textContent='Relai '+(step+1)+' dari 2 · Bengkel';
      info.textContent='Setel penerima sesuai sinyal. Frekuensi adalah jumlah getaran penuh dibagi waktu dalam detik.';
      showTrace(cycles+' getaran dalam '+seconds+' detik',cycles,5,seconds);
      for(const hz of [2,3,4]) button(hz+' Hz',()=>{
        if(hz===cycles/seconds) void advance();
        else reject('Bandingkan jumlah puncak dengan lama pengukuran '+seconds+' detik.');
      });
    } else if(id==='A08') {
      heading.textContent='Bentang '+(step+1)+' dari 3';
      info.textContent='Ukur dua pijakan, lalu lintasi yang simpangan maksimumnya lebih kecil.';
      const scanned=new Set<number>();
      const values=crossings[step];
      for(const [i,label] of ['A','B'].entries()) {
        const pad=document.createElement('span');pad.textContent=label;floor.append(pad);
        pad.style.setProperty('--shift',values[i]*1.5+'px');
        const scan=button('Ukur '+label,()=>{
          scanned.add(i);scan.disabled=true;scan.textContent=label+' · '+values[i]+' mm';
          showTrace(label+' · '+values[i]+' mm',2,values[i],1);
          if(scanned.size===2) for(const [lane,name] of ['A','B'].entries()) button('Lintasi '+name,()=>{
            player.style.left=lane?'75%':'25%';
            if(values[lane]<values[1-lane]) void advance();
            else reject('Pijakan terlalu bergeser. Pilih amplitudo yang lebih kecil.');
          },true);
        });
      }
    } else {
      heading.textContent='Ruang '+(step+1)+' · '+chamberNames[step];
      info.textContent='Pindah ke pijakan aman sebelum gelombang datang. Saat celah terbuka, redam gema. Gunakan tombol layar atau panah dan F.';
      const label=document.createElement('label'),toggle=document.createElement('input');
      toggle.type='checkbox';toggle.checked=slow;toggle.onchange=()=>{slow=toggle.checked;};
      label.append(toggle,' Waktu reaksi lebih panjang');actions.append(label);
      button('Masuk ruang '+chamberNames[step],battle,true);
    }
    heading.focus({preventScroll:true});
  }
  function stopBattle() {
    cancelAnimationFrame(frame);battleKeys=undefined;pauseBattle=undefined;clock.hidden=true;
  }
  function battle() {
    const echo=startEcho(step,slow);
    let last=performance.now(),paused=false;
    actions.replaceChildren();feedback.textContent='';floor.replaceChildren();clock.hidden=false;
    const pads=ledges.map(name=>{const pad=document.createElement('span');pad.textContent=name;floor.append(pad);return pad;});
    function move(i:number) {
      if(paused||saving) return;
      echo.lane=i;render();
    }
    const directions=ledges.map((name,i)=>button(name,()=>move(i)));
    const dampen=button('Redam gema',()=>{if(!paused&&canDampen(echo)) void advance();},true);
    const pause=button('Jeda',()=>setPaused(!paused));
    function setPaused(value:boolean) {
      paused=value;last=performance.now();pause.textContent=paused?'Lanjutkan':'Jeda';render();
    }
    pauseBattle=()=>setPaused(true);
    function render() {
      section.dataset.phase=paused?'paused':echo.phase;
      const safe=ledges.filter((_,i)=>!exposed(echo,i)).join(' / ');
      info.textContent=paused?'Permainan dijeda':echo.phase==='warning'?'Aman di '+safe:echo.phase==='impact'?'Gelombang datang!':canDampen(echo)?'Celah terbuka · redam sekarang':'Pindah ke '+safe;
      feedback.textContent='Perisai '+echo.hearts+'/3 · Posisi '+ledges[echo.lane];
      player.style.left=(echo.lane+.5)*100/3+'%';
      directions.forEach((node,i)=>{
        node.disabled=paused;node.setAttribute('aria-pressed',String(echo.lane===i));
        pads[i].toggleAttribute('data-danger',exposed(echo,i));
      });
      dampen.disabled=paused||!canDampen(echo);
    }
    function tick(now:number) {
      if(closed||saving) return;
      const previous=echo.phase;
      if(!paused&&!document.hidden) tickEcho(echo,(now-last)/1000);
      last=now;
      if(echo.hearts===0) {
        draw();reject('Perisai habis. Coba lagi dari ruang ini.');return;
      }
      if(previous!==echo.phase) {
        if(echo.phase==='impact'&&exposed(echo,echo.lane)) options.cue(false);
        render();
      }
      if(!paused) bar.style.transform='scaleX('+(1-echo.elapsed/phaseSeconds(echo))+')';
      frame=requestAnimationFrame(tick);
    }
    battleKeys=event=>{
      if(event.repeat) return;
      const key=event.key.toLowerCase();
      if(key==='arrowleft'||key==='a') move(Math.max(0,echo.lane-1));
      else if(key==='arrowright'||key==='d') move(Math.min(2,echo.lane+1));
      else if(key==='f') dampen.click();
      else if(key==='p') pause.click();
      else return;
      event.preventDefault();event.stopPropagation();
    };
    root.closest('dialog')!.scrollTop=0;
    render();heading.focus({preventScroll:true});frame=requestAnimationFrame(tick);
  }
  const onKey=(event:KeyboardEvent)=>battleKeys?.(event);
  const onBlur=()=>pauseBattle?.();
  const onVisibility=()=>{if(document.hidden) onBlur();};
  root.addEventListener('keydown',onKey);window.addEventListener('blur',onBlur);
  document.addEventListener('visibilitychange',onVisibility);
  get<HTMLButtonElement>('.ridge-exit').onclick=options.leave;draw();
  return ()=>{
    closed=true;stopBattle();root.removeEventListener('keydown',onKey);window.removeEventListener('blur',onBlur);
    document.removeEventListener('visibilitychange',onVisibility);
  };
}
