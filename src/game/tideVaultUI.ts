import {AdventureDisplay,type DisplayOptions} from '../engine/adventureDisplay';
import {WebGLRenderer} from 'three';
import {framing,vaultScene} from '../engine/tideVaultView';
import type {Appearance} from './appearance';
import {adjacent,cells,Chamber,col,floorAt,Guardian,melody,mergeVault,pearlCells,
  routeTo,row,seals,secretOpen,switches,vaultNames,type VaultProgress} from './tideVault';
import './tideVault.css';

interface Options extends DisplayOptions{
  progress:VaultProgress;
  secret:boolean;
  exitLabel:string;
  save:(v:VaultProgress)=>Promise<boolean>;
  leave:()=>void;
  appearance?:Appearance;
  reduced:boolean;
  bonus:number;
  cue:(success:boolean,note?:number)=>void;
}
const action=(id:string,text:string,primary=false)=>`<button type="button" id="vault-${id}" class="${primary?'gold':''}">${text}</button>`;
const clues=[
  'Rajapit menutup gerbang laut. Ketuk segel 1, 2, lalu 3. Cari juga mutiara ungu.',
  'Nyalakan ketiga lentera. A membalik lampu 1 dan 2, B membalik 2 dan 3, C membalik 3.',
  'Hindari baris dan kolom bidikan. Ketuk petak tanpa tanda silang. Saat inti terbuka, gunakan Pulsa.',
  'Celah aman berganti arah setiap serangan. Pilih petak tanpa tanda silang, lalu gunakan Pulsa.',
  'Pola papan catur. Geser satu petak ke samping atau ke depan, lalu gunakan Pulsa.',
  'Ingat jejak 1–7, lalu ketuk petaknya satu per satu. Pilih Lihat jejak jika lupa.',
];
export function mountVault(root:HTMLElement,c:Options){
  const events=new AbortController(),{signal}=events;
  const get=(s:string)=>root.querySelector<HTMLElement>('#vault-'+s)!;
  const bind=(s:string,fn:()=>void)=>get(s).onclick=fn;
  root.innerHTML=`<section id="vault" aria-label="Kubah Pasang">
    <div id="vault-stage"><canvas aria-hidden="true"></canvas><div id="vault-grid"></div></div>
    <div id="vault-side">
      <div class="vault-top"><b id="vault-chapter"></b>${action('pause','Ⅱ Menu')}</div>
      <h3 id="vault-heading"></h3>
      <div id="vault-count"></div><div id="vault-meter"><i></i></div>
      <div id="vault-tip" role="status"></div>
      <div id="vault-controls"></div>
    </div>
    <div id="vault-sheet" hidden></div>
  </section>`;
  const canvas=root.querySelector('canvas')!,grid=get('grid'),sheet=get('sheet'),controls=get('controls');
  const renderer=new WebGLRenderer({canvas,antialias:true,powerPreference:'low-power'});
  const display=new AdventureDisplay(renderer,c);
  const view=vaultScene(c.appearance);
  const {width,height,depth,top}=framing;
  Object.assign(grid.style,{left:50-250/width+'%',top:(top-depth*2.5)*100/height+'%',width:500/width+'%',height:500*depth/height+'%'});
  const tiles=cells.map(i=>{
    const b=document.createElement('button');b.type='button';b.dataset.cell=String(i);
    b.onclick=()=>move(i);grid.append(b);return b;
  });
  let saved=c.progress,room=0,board=new Chamber(0),boss:Guardian|undefined;
  let path:number[]=[],fraction=0,clock=0,shot=0,untimed=c.reduced,paused=false,busy=false;
  let frame=0,last=0,dirty=true;
  function resize(){
    const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);
    display.resize(w,h,devicePixelRatio,matchMedia('(pointer:coarse)').matches);
    dirty=true;
  }
  const observer=new ResizeObserver(resize);
  observer.observe(canvas);resize();
  const show=(s:string)=>{
    paused=true;
    get('stage').inert=get('side').inert=true;
    sheet.innerHTML='<div>'+s+'</div>';sheet.hidden=false;sheet.scrollTop=0;
    sheet.querySelector('button')?.focus({preventScroll:true});
  };
  function resume(){
    paused=false;sheet.hidden=true;sheet.replaceChildren();last=0;
    get('stage').inert=get('side').inert=false;
    get('pause').focus({preventScroll:true});dirty=true;
  }
  function menu(finished=false){
    if(busy)return;
    show(`<small>A13 · KUBAH PASANG</small><h3>${finished?'Rajapit ditenangkan':'Jeda · Pilih ruang'}</h3>
      <p>${finished?'Gerbang laut terbuka. Gelar Penjaga Pasang tersimpan.':clues[room]}</p>
      ${finished?'':action('resume','Lanjut bermain',true)}
      ${[0,1,2,3,4].filter(n=>n<=saved.stage).map(n=>action('room'+n,
        (n<2?vaultNames[n]+(saved.pearls&(1<<n)?' · ◆':' · Cari ◆'):'Rajapit · Fase '+(n-1))+(n<saved.stage?' ✓':''))).join('')}
      ${secretOpen(saved)?action('secret','A14 · Nyanyian Karang'+(saved.secret?' ✓':''),true):'<p>Rahasia A14 · Temukan ◆ di kedua ruang dan kalahkan Rajapit.</p>'}
      <p>Ketuk petak atau gunakan WASD / panah. F untuk Pulsa. Esc untuk jeda. Memilih ruang mengulang ruang itu.</p>
      ${action('leave',c.exitLabel)}`);
    if(!finished)bind('resume',resume);
    for(let n=0;n<=Math.min(saved.stage,4);n++)bind('room'+n,()=>enter(n));
    if(secretOpen(saved))bind('secret',()=>enter(5));
    bind('leave',c.leave);
  }
  function enter(n:number){
    room=n;board=new Chamber(n);path=[];fraction=shot=0;
    boss=n>=2&&n<5?new Guardian(n,c.bonus,untimed):undefined;
    view.room(n);resume();refresh();
  }
  async function record(stage:number,pearls=0,secret=false){
    busy=true;
    const next=mergeVault(saved,{stage,pearls,secret});
    const ok=await c.save(next);
    if(signal.aborted)return false;
    busy=false;
    if(!ok){
      show('<h3>Progres belum tersimpan</h3><p>Periksa penyimpanan perangkat sebelum melanjutkan.</p>'+action('close','Tutup'));
      bind('close',()=>root.closest('dialog')?.close());
      return false;
    }
    saved=next;return true;
  }
  function refresh(){
    dirty=true;
    const b=boss,idx=board.position;
    view.lights(room===0?(1<<board.progress)-1:board.progress);
    root.dataset.room=String(room);
    root.dataset.beat=b?.beat??'explore';
    root.dataset.position=String(idx);
    get('chapter').textContent=b?'RAJAPIT · '+(room-1)+'/3':room===5?'A14 · RAHASIA':'A13 · RUANG '+(room+1)+'/2';
    get('heading').textContent=vaultNames[room];
    const count=get('count'),tip=get('tip');
    controls.replaceChildren();
    const pearl=pearlCells[room];
    tiles.forEach((tile,i)=>{
      const blocked=!floorAt(room,i),danger=b?.marked.includes(i),hero=i===idx;
      const seal=seals.indexOf(i),sw=switches.indexOf(i),note=melody.indexOf(i);
      let label='',kind='';
      if(danger){kind='danger';label='×';}
      else if(i===pearl&&!(saved.pearls&(1<<room))){kind='pearl';label='◆';}
      else if(room===0&&seal>=0){kind=seal<board.progress?'lit':'switch';label=kind==='lit'?'✓':String(seal+1);}
      else if(room===1&&sw>=0){kind='switch';label='ABC'[sw];}
      else if(room===5&&note>=0&&(board.preview||note<board.progress)){
        kind=note<board.progress?'lit':'note';label=kind==='lit'?'✓':String(note+1);
      }
      tile.disabled=blocked;
      tile.className=(hero?'hero ':'')+kind;
      tile.dataset.danger=String(!!danger);
      tile.setAttribute('aria-label',`Petak ${row(i)+1}, ${col(i)+1}${hero?', posisi kamu':''} ${danger?'bahaya':kind==='pearl'?'mutiara':label}`);
      tile.innerHTML=label?'<span>'+label+'</span>':'';
    });
    get('meter').hidden=!b||b.beat==='ready'||b.untimed;
    if(b){
      count.textContent='♥'.repeat(b.health)+'♡'.repeat(3-b.health)+'   ·   '+b.cores+' inti tersisa';
      if(b.beat==='ready'){
        tip.textContent=clues[room];
        controls.innerHTML=`<label><input type="checkbox" id="vault-slow" ${untimed?'checked':''}> Tanpa batas waktu</label>${action('start','Hadapi Rajapit',true)}`;
        get('slow').onchange=()=>{untimed=b.untimed=(get('slow') as HTMLInputElement).checked;};
        bind('start',()=>{if(!path.length){b.warn(idx);refresh();}});
      }else{
        tip.textContent=b.beat==='open'?'Inti terbuka! Gunakan Pulsa.':b.beat==='hit'?'Terkena! Bersiap menghindar.':'Hindari × merah. Ketuk petak aman.';
        controls.innerHTML=action('pulse',b.beat==='warn'?'Menghindar…':'Pulsa · F',true);
        (get('pulse') as HTMLButtonElement).disabled=b.beat!=='open';
        bind('pulse',pulse);
      }
    }else{
      const lights=[1,2,4].map(mask=>board.progress&mask?'●':'○').join(' ');
      count.textContent=room===5?'Nada · '+board.progress+'/7':
        (room===0?'Segel · '+board.progress+'/3':'Lampu · '+lights)+(saved.pearls&(1<<room)?'    ◆ 1/1':'    ◆ 0/1');
      tip.textContent=board.solved?(room===5?'Melodi pulih!':'Gerbang terbuka. '+(saved.pearls&(1<<room)?'Mutiara ditemukan.':'Masih ada mutiara ungu.')):room===1?clues[1]:board.message||clues[room];
      if(room<2){
        controls.innerHTML=action('next',board.solved?(room===0?'Ke Lentera Arus':'Ke Rajapit'):'Gerbang terkunci',true);
        (get('next') as HTMLButtonElement).disabled=!board.solved;
        bind('next',()=>{if(!busy&&!path.length&&board.solved)enter(room+1);});
        if(secretOpen(saved)){
          controls.insertAdjacentHTML('beforeend',action('secret','Ke A14 · Nyanyian Karang'));
          bind('secret',()=>enter(5));
        }
      }else{
        controls.innerHTML=action('hint','Lihat jejak');
        bind('hint',()=>{board.preview=true;board.message=clues[5];refresh();});
      }
    }
  }
  async function arrived(){
    if(boss){
      if(boss.untimed&&!boss.marked.includes(board.position)){
        boss.resolve(board.position);changed();
      }else refresh();
      return;
    }
    const wasSolved=board.solved;
    board.activate();
    if(room===5)c.cue(board.progress>0,board.progress?board.progress-1:undefined);
    else if(!wasSolved&&!board.solved&&((room===0&&seals.includes(board.position))||(room===1&&switches.includes(board.position))))c.cue(true);
    const pearl=room<2&&board.position===pearlCells[room]&&!(saved.pearls&(1<<room));
    if(pearl){
      board.message='Mutiara ditemukan! Cari segel '+(board.progress+1)+'.';
      c.cue(true);
    }
    const won=board.solved&&!wasSolved;
    if(won||pearl){
      const first=!saved.secret;
      if(!await record(won?Math.min(room+1,5):room,pearl?1<<room:0,room===5))return;
      if(won&&room!==5)c.cue(true);
      if(room===5){
        refresh();
        show(`<small>A14 · SELESAI</small><h3>Maestro Karang</h3><p>Suara karang kembali memenuhi kubah. ${first?'+75 XP Ekspedisi':'Hadiah sudah tercatat'}.</p>${action('leave',c.exitLabel,true)}${action('again','Ulangi melodi')}`);
        bind('leave',c.leave);bind('again',()=>enter(5));return;
      }
    }
    refresh();
  }
  function move(i:number){
    if(paused||busy||path.length||!floorAt(room,i)||boss&&boss.beat!=='warn')return;
    if(room===5&&!adjacent(board.position,i)){
      board.message='Pilih petak tetangga, satu langkah setiap nada.';refresh();return;
    }
    if(i===board.position){
      if(!boss&&room===1)void arrived();
      return;
    }
    path=routeTo(room,board.position,i);
    dirty=true;
  }
  function changed(){
    refresh();
    if(!c.reduced&&(boss?.beat==='open'||boss?.beat==='hit')){
      for(const cell of boss.impacts)tiles[cell].animate([
        {background:'#ffd381',boxShadow:'inset 0 0 0 4px #ffe29f'},
        {background:'transparent',boxShadow:'inset 0 0 0 1px transparent'}
      ],{duration:370,delay:row(cell)*24});
    }
    if(boss?.beat==='lost'){
      c.cue(false);
      show(`<small>RAJAPIT · FASE ${room-1}</small><h3>Energi habis</h3><p>${clues[room]} Coba mode tanpa batas waktu.</p>${action('retry','Ulangi fase',true)}${action('leave',c.exitLabel)}`);
      bind('retry',()=>enter(room));bind('leave',c.leave);
    }else if(boss?.beat==='hit')c.cue(false);
    else if(boss?.beat==='open')c.cue(true);
  }
  async function pulse(){
    if(paused||busy||!boss?.pulse(board.position))return;
    shot=.37;c.cue(true);refresh();
    if(boss.beat!=='won')return;
    const first=saved.stage<5;
    if(!await record(room+1))return;
    if(room<4){
      show(`<small>FASE ${room-1} SELESAI</small><h3>Lapisan pecah!</h3><p>Fase berikutnya tersimpan. Energi kembali penuh.</p>${action('continue','Fase '+room+' · '+vaultNames[room+1],true)}${action('leave',c.exitLabel)}`);
      bind('continue',()=>enter(room+1));
    }else{
      show(`<small>A13 · SELESAI</small><h3>Rajapit ditenangkan</h3><p>${first?'+150 XP Ekspedisi · Penjaga Pasang':'Hadiah sudah tercatat'}.</p>
        ${secretOpen(saved)?action('secret','A14 · Nyanyian Karang',true):'<p>Cari mutiara ungu di kedua ruang untuk membuka A14.</p>'}
        ${action('map','Pilih ruang')}${action('leave',c.exitLabel)}`);
      if(secretOpen(saved))bind('secret',()=>enter(5));
      bind('map',()=>menu(true));
    }
    bind('leave',c.leave);
  }
  function animate(now:number){
    frame=requestAnimationFrame(animate);
    if(paused||busy||!path.length&&!boss){display.pause();last=0;if(!dirty)return;}
    if(!dirty&&!display.tick(now))return;
    const dt=last?Math.min(.12,(now-last)/1000):0;last=now;
    if(!paused&&!busy){
      if(path.length){
        fraction+=dt/(c.reduced ? .04 : .115);
        while(fraction>=1&&path.length){
          fraction--;board.position=path.shift()!;
          if(!path.length){fraction=0;void arrived();}
        }
        dirty=true;
      }
      if(boss){
        const prev=boss.beat;
        boss.advance(dt,board.position);
        if(prev!==boss.beat){path=[];fraction=0;changed();}
        get('meter').firstElementChild!.setAttribute('style','width:'+100*(1-boss.elapsed/boss.duration)+'%');
        if(!c.reduced||shot)dirty=true;
      }
      clock+=dt;shot=Math.max(0,shot-dt);
    }
    if(!dirty)return;
    dirty=false;
    view.draw(board.position,path[0]??board.position,fraction,c.reduced?0:clock,boss?.beat??'ready',shot/.37);
    renderer.render(view.scene,view.camera);
  }
  bind('pause',()=>menu());
  const pause=()=>{if(!paused&&!busy)menu();};
  window.addEventListener('blur',pause,{signal});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();},{signal});
  window.addEventListener('keydown',e=>{
    if(e.key==='Escape'){
      e.preventDefault();e.stopImmediatePropagation();
      if(paused)get('resume')?.click();else pause();
      return;
    }
    if(paused)return;
    const key=e.key.toLowerCase(),dir:Record<string,number>={arrowup:-5,w:-5,arrowdown:5,s:5,arrowleft:-1,a:-1,arrowright:1,d:1};
    if(!Object.hasOwn(dir,key)&&key!=='f')return;
    e.preventDefault();e.stopImmediatePropagation();
    if(key==='f'){if(!e.repeat)void pulse();return;}
    const next=board.position+dir[key];
    if(adjacent(board.position,next))move(next);
  },{capture:true,signal});
  enter(c.secret&&secretOpen(saved)?5:Math.min(saved.stage,4));
  if(room!==5&&saved.stage===5)menu(true);
  frame=requestAnimationFrame(animate);
  return ()=>{
    events.abort();observer.disconnect();cancelAnimationFrame(frame);
    view.dispose();renderer.dispose();renderer.forceContextLoss();
    delete root.dataset.beat;delete root.dataset.room;delete root.dataset.position;
  };
}
