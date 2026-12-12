import './trainingArena.css';
import explorer from '../assets/arena/penjelajah.webp';
import drone from '../assets/arena/drone.webp';
import plant from '../assets/arena/sulur.webp';
import {
  explorerStats, newEncounter, opponentNames, projectile, pulse, shield, stepEncounter,
  type Checkpoint, type Expedition, type Point,
} from './trainingArena';

interface ArenaOptions {
  stats:()=>ReturnType<typeof explorerStats>;
  progress: () => Expedition;
  save: (checkpoint: Checkpoint) => Promise<boolean>;
  leave: () => void;
  cue: () => void;
  reducedMotion: boolean;
}

export function mountTrainingArena(root: HTMLElement, options: ArenaOptions) {
  root.innerHTML = `<section class="training-arena" aria-label="Simulasi penjaga rimba">
    <div class="arena-stats"><strong id="arena-level"></strong><span id="arena-cells"></span></div>
    <div class="arena-layout"><div class="arena-field" aria-label="Medan latihan. Ketuk tanah untuk bergerak.">
      <svg class="arena-paths" viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true">
        <defs><pattern id="arena-stripes" width="2.5" height="2.5" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><rect width="1" height="2.5" fill="#ffc784" opacity=".6"/></pattern></defs>
        <line class="arena-line"/><ellipse class="arena-zone" rx="10" ry="10" fill="url(#arena-stripes)"/>
        <line class="arena-pulse"/><circle class="arena-orb" r="1.5"/>
      </svg>
      <img class="arena-player" src="${explorer}" alt="Penjelajah" draggable="false">
      <button type="button" class="arena-enemy" aria-label="Kunci sasaran"><img alt="" draggable="false"></button>
      <div class="arena-overlay"><strong id="arena-heading"></strong><span id="arena-description"></span>
        <button type="button" class="primary" id="arena-go"></button></div>
    </div><div class="arena-console">
      <strong id="arena-opponent"></strong><div class="arena-meter" aria-hidden="true"><i></i></div>
      <span id="arena-signal" role="status"></span>
      <div class="arena-actions"><button type="button" id="arena-fire">Pulsa <kbd>F</kbd></button>
      <button type="button" id="arena-shield">Perisai <kbd>G</kbd></button></div>
      <button type="button" id="arena-pause">Jeda</button>
      <details><summary>Bantuan &amp; kendali</summary><p>Gerak dengan WASD atau panah. Pada layar sentuh, ketuk tujuan atau seret tanah seperti analog. Ketuk lawan untuk mengunci bidikan.</p>
        <label><input type="checkbox" id="arena-auto" checked> Bidik otomatis</label>
        <label><input type="checkbox" id="arena-slow"> Peringatan lebih lama</label></details>
      <button type="button" class="arena-return">Kembali ke Pusat Misi</button>
    </div></div></section>`;
  const get = <T extends Element = HTMLElement>(sel: string) => root.querySelector<T>(sel)!;
  const field = get('.arena-field'), player = get('.arena-player'), enemy = get<HTMLButtonElement>('.arena-enemy');
  const line = get<SVGLineElement>('.arena-line'), zone = get<SVGEllipseElement>('.arena-zone');
  const ray = get<SVGLineElement>('.arena-pulse'), orb = get<SVGCircleElement>('.arena-orb');
  const overlay = get('.arena-overlay'), go = get<HTMLButtonElement>('#arena-go');
  const fire = get<HTMLButtonElement>('#arena-fire'), guard = get<HTMLButtonElement>('#arena-shield');
  const pause = get<HTMLButtonElement>('#arena-pause'), help = get<HTMLDetailsElement>('details');
  const auto = get<HTMLInputElement>('#arena-auto'), slow = get<HTMLInputElement>('#arena-slow');
  const stats = get('#arena-level'), cells = get('#arena-cells'), opponent = get('#arena-opponent');
  const meter = get('.arena-meter i'), signal = get('#arena-signal');
  field.classList.toggle('arena-motion', !options.reducedMotion);
  const listeners = new AbortController();
  const keys = new Set<string>();
  let e = newEncounter(options.progress().checkpoint === 'sulur' ? 'sulur' : 'drone', false);
  let mode: 'ready' | 'live' | 'paused' | 'lost' | 'saving' | 'won' = 'ready';
  let raf = 0, previous = 0, locked = false, destination: Point | null = null;
  let pointer: {id: number; start: Point; drag: boolean} | null = null, stick: Point = {x:0,y:0};
  let note = '', noteTime = 0;
  function clearMotion() { keys.clear(); destination = null; pointer = null; stick = {x:0,y:0}; }
  function position(el: HTMLElement, point: Point) {
    el.style.left = point.x + '%'; el.style.top = point.y * 100 / 60 + '%';
  }
  function segment(el: SVGLineElement, from: Point, to: Point) {
    el.setAttribute('x1', String(from.x)); el.setAttribute('y1', String(from.y));
    el.setAttribute('x2', String(to.x)); el.setAttribute('y2', String(to.y));
  }
  function write(el: HTMLElement, value: string) { if (el.textContent !== value) el.textContent = value; }
  function render() {
    const live = mode === 'live', visible = live || mode === 'paused';
    position(player,e.player); position(enemy,e.enemy);
    player.classList.toggle('shielded', e.shield > 0);
    field.classList.toggle('arena-live',live);
    enemy.classList.toggle('locked', visible && (locked || auto.checked));
    enemy.classList.toggle('vulnerable', visible && e.phase === 'recover');
    const phaseLine = e.opponent === 'drone' && e.phase !== 'recover';
    line.style.display = visible && phaseLine ? '' : 'none';
    zone.style.display = visible && !phaseLine && e.phase !== 'recover' ? '' : 'none';
    orb.style.display = visible && e.phase === 'flight' ? '' : 'none';
    ray.style.display = live && e.pulseCooldown > .24 ? '' : 'none';
    segment(line,e.enemy,e.aim); segment(ray,e.player,e.enemy);
    zone.setAttribute('cx',String(e.aim.x)); zone.setAttribute('cy',String(e.aim.y));
    if (e.phase === 'flight') {
      const p = projectile(e);
      if (e.opponent === 'sulur') p.y -= 9 * Math.sin(Math.min(1,e.elapsed/.7)*Math.PI);
      orb.setAttribute('cx',String(p.x)); orb.setAttribute('cy',String(p.y));
    }
    const {level,xp} = options.stats();
    write(stats,`Penjelajah Lv. ${level} · ${xp} XP Ekspedisi`);
    write(cells,`Sel perisai ${e.cells}/3`);
    write(opponent,`${e.opponent === 'drone' ? '1' : '2'}/2 · ${opponentNames[e.opponent]}`);
    meter.style.width = e.stability / 3 * 100 + '%';
    enemy.setAttribute('aria-label',`Kunci ${opponentNames[e.opponent]} · kestabilan ${e.stability}/3`);
    const warning = e.opponent === 'drone' ? 'Garis bidik terkunci. Bergerak menyamping.' : 'Lingkaran kapsul terkunci. Keluar dari arsiran.';
    const cue = e.phase === 'recover' ? 'Inti terbuka! Tembakkan pulsa.' : e.phase === 'flight' ? 'Proyektil meluncur. Hindari atau gunakan perisai.' : warning;
    write(signal,live ? (noteTime > 0 ? note : cue) : 'Checkpoint di awal setiap pertemuan.');
    fire.disabled = !live;
    fire.setAttribute('aria-disabled',String(!live || e.pulseCooldown > 0));
    guard.disabled = !live || e.shieldCooldown > 0;
    pause.disabled = !live;
  }
  function screen(heading: string, desc: string, action: string) {
    clearMotion(); cancelAnimationFrame(raf);
    overlay.hidden = false; get('#arena-heading').textContent = heading;
    get('#arena-description').textContent = desc; go.textContent = action; go.disabled = !action;
    go.hidden = !action;
    render();
    if (action) go.focus({preventScroll:true});
  }
  function ready() {
    mode = 'ready';
    enemy.dataset.kind = e.opponent;
    get<HTMLImageElement>('.arena-enemy img').src = e.opponent === 'drone' ? drone : plant;
    const text = e.opponent === 'drone' ? 'Hindari garis bidik. Saat panel drone terbuka, balas dengan tiga pulsa.' :
      'Menjauh dari lingkaran berarsir sebelum kapsul jatuh. Balas saat kelopak terbuka.';
    const reward = options.progress().checkpoint === 'complete' ? 'Latihan ulang.' : 'Hadiah pertama: 100 XP Ekspedisi.';
    screen(opponentNames[e.opponent],text + ' ' + reward,'Mulai latihan');
  }
  function suspend() {
    if (mode !== 'live') return;
    mode = 'paused'; screen('Latihan dijeda','Posisi dan sisa sel tersimpan selama panel ini terbuka.','Lanjutkan latihan');
  }
  async function finish() {
    const final = e.opponent === 'sulur';
    const firstClear = options.progress().checkpoint !== 'complete';
    mode = 'saving'; screen('Menyimpan checkpoint…','','');
    if (!await options.save(final ? 'complete' : 'sulur') || listeners.signal.aborted) return;
    if (final) {
      mode = 'won';
      screen('Arena dituntaskan',firstClear ? '+100 XP Ekspedisi · Level Penjelajah '+options.stats().level+'.' : 'Latihan ulang selesai. Hadiah pertama sudah tercatat.','Kembali ke Pusat Misi');
    } else {
      e = newEncounter('sulur',slow.checked); locked = false; ready();
    }
  }
  function frame(now: number) {
    if (mode !== 'live') return;
    const dt = Math.min(.05,(now-previous)/1000); previous = now;
    let x = Number(keys.has('d') || keys.has('arrowright')) - Number(keys.has('a') || keys.has('arrowleft')) + stick.x;
    let y = Number(keys.has('s') || keys.has('arrowdown')) - Number(keys.has('w') || keys.has('arrowup')) + stick.y;
    if (x || y) destination = null;
    if (destination) {
      const dx = destination.x-e.player.x, dy = destination.y-e.player.y, dist = Math.hypot(dx,dy);
      if (dist <= 30*dt) { e.player = destination; destination = null; }
      else { x = dx/dist; y = dy/dist; }
    }
    const prev = e.phase, health = e.cells;
    stepEncounter(e,dt,{x,y}); noteTime -= dt;
    if (prev !== e.phase) { noteTime = 0; if (e.phase === 'warning') options.cue(); }
    if (health > e.cells) { note = 'Terkena proyektil. Bergerak ke tempat aman.'; noteTime = .6; }
    if (!e.cells) { mode = 'lost'; screen('Perisai habis','Mulai lagi dari checkpoint lawan ini dengan tiga sel penuh.','Ulangi checkpoint'); return; }
    render(); raf = requestAnimationFrame(frame);
  }
  go.onclick = async () => {
    if (mode === 'won') { options.leave(); return; }
    if (mode === 'lost') { e = newEncounter(e.opponent,slow.checked); locked = false; }
    if (mode === 'ready' && options.progress().checkpoint === 'new') {
      mode = 'saving'; screen('Menyiapkan arena…','Menyimpan checkpoint awal.','');
      if (!await options.save('drone') || listeners.signal.aborted) return;
    }
    help.open = false; overlay.hidden = true; mode = 'live'; noteTime = 0;
    e.warning = slow.checked ? 3.4 : 1.8; previous = performance.now(); render(); fire.focus({preventScroll:true});
    if (document.hidden || !document.hasFocus()) suspend(); else { options.cue(); raf = requestAnimationFrame(frame); }
  };
  fire.onclick = () => {
    if (mode !== 'live') return;
    if (!auto.checked && !locked) { note = 'Ketuk lawan untuk mengunci sasaran.'; noteTime = .8; }
    else if (pulse(e,true) && e.phase !== 'recover') { note = 'Inti tertutup. Tunggu setelah proyektil meluncur.'; noteTime = .6; }
    render(); if (e.stability === 0) void finish();
  };
  guard.onclick = () => { if (mode === 'live') { shield(e); render(); } };
  enemy.onclick = () => { if (mode === 'live') { locked = true; render(); } };
  pause.onclick = suspend;
  get('.arena-return').onclick = options.leave;
  help.ontoggle = () => { if (help.open) suspend(); };
  auto.onchange = () => { locked = false; render(); };
  const movement = ['a','s','w','d','arrowleft','arrowright','arrowup','arrowdown'];
  document.addEventListener('keydown', ev => {
    const key = ev.key.toLowerCase();
    if (mode !== 'live' || ev.altKey || ev.ctrlKey || ev.metaKey) return;
    if (movement.includes(key)) keys.add(key);
    else if (key === 'f') { if (!ev.repeat) fire.click(); }
    else if (key === 'g') { if (!ev.repeat) guard.click(); }
    else if (key === 'escape' || key === 'p') suspend();
    else return;
    ev.stopPropagation(); ev.preventDefault();
  }, {capture:true, signal:listeners.signal});
  window.addEventListener('keyup', ev => keys.delete(ev.key.toLowerCase()), {signal:listeners.signal});
  window.addEventListener('blur',suspend,{signal:listeners.signal});
  document.addEventListener('visibilitychange',() => { if (document.hidden) suspend(); },{signal:listeners.signal});
  function point(ev: PointerEvent) {
    const r = field.getBoundingClientRect();
    return {x:(ev.clientX-r.left)/r.width*100,y:(ev.clientY-r.top)/r.height*60};
  }
  field.onpointerdown = ev => {
    if (mode !== 'live' || pointer || (ev.target as Element).closest('button')) return;
    pointer = {id:ev.pointerId,start:point(ev),drag:false}; field.setPointerCapture(ev.pointerId);
  };
  field.onpointermove = ev => {
    if (pointer?.id !== ev.pointerId) return;
    const p = point(ev), dx = p.x-pointer.start.x, dy = p.y-pointer.start.y;
    if (Math.hypot(dx,dy)>2) pointer.drag = true;
    if (pointer.drag) stick = {x:dx/6,y:dy/6};
  };
  field.onpointerup = ev => {
    if (pointer?.id !== ev.pointerId) return;
    if (!pointer.drag) {
      const p = point(ev);
      destination = {x:Math.max(6,Math.min(94,p.x)),y:Math.max(12,Math.min(55,p.y))};
    }
    pointer = null; stick = {x:0,y:0};
  };
  field.onpointercancel = () => { pointer = null; stick = {x:0,y:0}; };
  ready();
  return () => { listeners.abort(); cancelAnimationFrame(raf); clearMotion(); };
}
