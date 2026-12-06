import { classAssistance, classConfig, classGrades, classSelectedAttempt, classStarts, extraClassTargets, type ClassConfig, type ClassRun, type ClassTarget } from './classroom';
import type { Classroom } from './classroomStorage';
import type { MissionId } from './gameState';
import { classroomAssessments } from './assessment';

interface ClassroomUIContext {
  current(): Classroom | null;
  run(): ClassRun | null;
  activeMission(): MissionId;
  choices: readonly (readonly [ClassTarget,string])[];
  list(): Promise<readonly (Pick<Classroom,'id'|'config'|'createdAt'> & {invite?:string})[]>;
  open(title: string, html: string, kicker?: string): void;
  close(): void;
  create(config: ClassConfig): Promise<void>;
  select(id: string | null): Promise<void>;
  update(run: ClassRun): Promise<void>;
  reset(target: ClassTarget): Promise<void>;
  evaluate(): void;
  report(): void;
  joinLAN(): void;
  teacherLAN(): void;
  deliveries(): void;
}

const byId = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const button = (id:string, label:string, cls='secondary') => `<button type="button" id="${id}" class="${cls}">${label}</button>`;
const opts = (rows:readonly (readonly [string,string])[]) => rows.map(([key,label])=>`<option value="${key}">${label}</option>`).join('');

export function classElapsed(ms: number) {
  const seconds = Math.floor(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2,'0')}`;
}
export function createClassroomUI(c: ClassroomUIContext) {
  const choices = [...c.choices, ...extraClassTargets];
  const name = (id: ClassTarget) => choices.find(([key])=>id===key)?.[1] ?? id;
  const status = '<p id="class-feedback" class="feedback" role="status"></p>';
  let page = 0;
  function open(title:string, html:string) {
    page++;
    c.open(title, html + status, 'MODE BELAJAR · KELAS LOKAL');
  }
  function bind(id:string, action:()=>void) { const el = byId(id); if (el) el.onclick = action; }
  async function operate(action:()=>Promise<void>, success:()=>void) {
    const currentPage = page;
    const panel = byId('panel-content');
    const controls = Array.from(panel.querySelectorAll<HTMLButtonElement|HTMLInputElement|HTMLSelectElement>('button,input,select'));
    controls.forEach(el=>{el.disabled=true;});
    try {
      await action();
      if (page===currentPage) success();
    } catch(error) {
      if (page===currentPage) byId('class-feedback').textContent = error instanceof Error ? error.message : 'Sesi kelas gagal dibuka.';
    } finally { controls.forEach(el=>{el.disabled=false;}); }
  }
  function create() {
    open('Siapkan sesi kelas', `<form id="class-create" class="form-grid">
      <label>Kelas<select name="grade">${opts(classGrades.map(grade=>[grade,`Kelas ${grade}`]))}</select></label>
      <label>Kode kelompok<input name="code" type="text" maxlength="20" required autocomplete="off" placeholder="Contoh A-01"></label>
      <label>Cari bab atau episode<input type="search" id="class-target-search" placeholder="Contoh M16-E1"></label>
      <label>Bab atau episode<select name="target" required>${opts(choices)}</select></label>
      <label>Titik mulai<select name="start">${opts(Object.entries(classStarts))}</select></label>
      <label>Bantuan<select name="help">${opts(Object.entries(classAssistance))}</select></label>
      <label>Durasi opsional (menit)<input name="minutes" type="number" min="1" max="180" inputmode="numeric"></label>
      <label class="check-label"><input type="checkbox" name="sideMissions"> Izinkan misi sampingan tambahan</label>
      <button class="primary" type="submit">Mulai sesi kelas</button></form>${button('class-list-back','Kembali ke sesi')}`);
    const search=byId<HTMLInputElement>('class-target-search');
    const target=byId<HTMLFormElement>('class-create').querySelector<HTMLSelectElement>('[name=target]')!;
    search.oninput=()=>{
      const terms=search.value.trim().toLocaleLowerCase('id-ID').split(/\s+/);
      const prior=target.value;
      const matches=choices.filter(([id,label])=>terms.every(term=>`${id} ${label}`.toLocaleLowerCase('id-ID').includes(term)));
      target.replaceChildren(...matches.map(([id,label])=>new Option(label,id)));
      if(matches.some(([id])=>id===prior)) target.value=prior;
      if(!matches.length) {
        target.add(new Option('Tidak ada bab atau episode yang cocok',''));
        target.value='';
      }
    };
    byId<HTMLFormElement>('class-create').onsubmit = event => {
      event.preventDefault();
      const form = new FormData(event.currentTarget as HTMLFormElement);
      void operate(async()=>{
        const minutes = String(form.get('minutes') ?? '');
        const config = classConfig({ ...Object.fromEntries(form), minutes:minutes ? Number(minutes) : null, sideMissions:form.has('sideMissions') });
        await c.create(config);
      },c.close);
    };
    bind('class-list-back',()=>void menu());
  }
  async function menu() {
    const session = c.current(), run = c.run();
    const attempt = session ? classSelectedAttempt(session.config,c.activeMission()) : null;
    const summary = session && run && attempt ? `<p><strong>Kelas ${session.config.grade} · ${session.config.code}</strong> · ${name(session.config.target)}</p>
      <p>${classAssistance[session.config.help]} · Giliran ${run.turn} · Percobaan ${run.attempts[attempt] ?? 1}</p>
      <p id="class-panel-time">Waktu aktif ${classElapsed(run.elapsedMs)}${session.config.minutes ? ` / ${session.config.minutes} menit` : ''}</p>
      <div class="class-actions">
      ${run.paused ? button('class-resume','Lanjutkan sesi','primary') : button('class-pause','Jeda diskusi','primary')}
      ${button('class-turn','Ganti pengendali')}${button('class-reset','Ulangi percobaan aktif')}</div>
      <label class="class-controller">Perangkat kontrol<select id="class-controller">
        ${opts([['ifp','IFP · sentuhan tunggal'],['hp','HP · analog sentuh'],['laptop','Laptop · keyboard dan mouse']])}</select></label>` : '';
    open(run?.paused ? 'Jeda diskusi' : 'Mode Kelas dan IFP Bersama', `${summary}
      <div class="class-actions">${button('class-new','Siapkan sesi baru',session?'secondary':'primary')}
      ${session && classroomAssessments(session.config).length ? button('class-evaluate','Evaluasi akhir') : ''}
      ${button('class-report','Rekap guru lokal')}${session ? button('class-exit','Kembali ke Petualangan') : ''}</div>
      <div class="class-actions">${button('class-lan-join','Gabung sesi LAN')}${button('class-lan-teacher','Panel Guru LAN')}
      ${session?.lan ? button('class-lan-deliveries','Hasil untuk guru') : ''}</div>
      <p>Alat latihan dipinjam dari pembimbing atau tersedia di stasiun. Durasi hanya menjadi penanda kegiatan.</p><h3>Sesi tersimpan</h3><div id="class-list" class="destination-list"><p>Memuat sesi…</p></div>`);
    bind('class-new',create);
    bind('class-exit',()=>void operate(()=>c.select(null),c.close));
    bind('class-evaluate',c.evaluate);
    bind('class-report',c.report);
    bind('class-lan-join',c.joinLAN);
    bind('class-lan-teacher',c.teacherLAN);
    bind('class-lan-deliveries',c.deliveries);
    if (run && attempt) {
      const update = (change:Partial<ClassRun>, success:()=>void=()=>void menu()) => void operate(()=>c.update({...c.run()!,...change}),success);
      bind('class-pause',()=>update({paused:true}));
      bind('class-resume',()=>update({paused:false},c.close));
      bind('class-turn',()=>update({turn:run.turn+1,paused:true}));
      bind('class-reset',()=>{
        open('Ulangi percobaan aktif?',`<p>${name(attempt)} akan mulai dari objek awal. Riwayat hadiah sesi tercatat sekali.</p>
          <div class="class-actions">${button('class-reset-confirm','Ulangi percobaan','danger')}${button('class-reset-back','Batal')}</div>`);
        bind('class-reset-confirm',()=>void operate(()=>c.reset(attempt),c.close));
        bind('class-reset-back',()=>void menu());
      });
      const controller = byId<HTMLSelectElement>('class-controller');controller.value=run.controller;
      controller.onchange=()=>update({controller:controller.value as ClassRun['controller']});
    }
    const currentPage = page;
    try {
      const sessions = await c.list();
      const list = byId('class-list');
      if (page!==currentPage || !list) return;
      list.innerHTML = sessions.length ? sessions.map(row=>`<button type="button" data-class-session="${row.id}" ${row.id===session?.id?'disabled':''}>
        <strong>Kelas ${row.config.grade} · ${row.config.code}</strong><small>${name(row.config.target)}${row.invite ? ` · LAN ${row.invite}` : ''}${row.id===session?.id?' · Aktif':''}</small></button>`).join('') : '<p>Belum ada sesi. Siapkan sesi untuk mulai.</p>';
      for (const el of list.querySelectorAll<HTMLButtonElement>('[data-class-session]'))
        el.onclick = () => void operate(()=>c.select(el.dataset.classSession!),c.close);
    } catch {
      if (page===currentPage && byId('class-list')) byId('class-list').textContent='Daftar sesi belum dapat dibaca. Muat ulang untuk mencoba kembali.';
    }
  }
  return {menu};
}
