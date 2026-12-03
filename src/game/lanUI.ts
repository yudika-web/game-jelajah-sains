import { assessmentBank, assessmentIds } from '../data/assessmentBank';
import { assessmentScore, defaultRubric, rubricLevels } from './assessment';
import { csvText, downloadCSV, spreadsheetCSV } from './assessmentReport';
import { classGrades } from './classroom';
import { listLANDeliveries, type Classroom } from './classroomStorage';
import { escapeText as escape } from './gardenUI';
import { createLANSession, deliverLAN, joinLAN, lanAvailability, lanTeacherResults, lanTeacherSessions, saveLANReview } from './lanClient';
import { deliveryLeaseMs, lanStates, upcomingLANState, validInvite, type LANEnrollment, type LANResult, type LANSession } from './lanTypes';

interface Context {
  open(title:string,html:string,kicker?:string):void;
  back():void;
  current():Classroom|null;
  join(enrollment:LANEnrollment):Promise<void>;
}
const button=(id:string,label:string,cls='secondary')=>`<button type="button" id="${id}" class="${cls}">${label}</button>`;
const option=(value:string,label=value)=>`<option value="${escape(value)}">${escape(label)}</option>`;
const dateLabel=(date:string)=>new Date(date).toLocaleString('id-ID',{dateStyle:'short',timeStyle:'short'});
const rows=(values:readonly string[])=>`<ul>${values.map(value=>`<li>${escape(value)}</li>`).join('')}</ul>`;

function receivedCSV(session:LANSession,results:readonly LANResult[]) {
  const headings=['Kelas','Kode sesi','ID sesi','Kode kelompok','Misi','Judul','Percobaan','ID percobaan','Versi bank',
    'Waktu simpan siswa','ID penerimaan','Waktu penerimaan','Jawaban konsep','Jawaban data','Jawaban pemecahan masalah',
    'Bukti','Bantuan konsep','Perlu penguatan','Alasan','Refleksi','Nilai IPA','Status telaah','Tingkat telaah','Catatan guru'];
  return spreadsheetCSV(headings,results.map(({code,receipt,attempt})=>[
    session.grade,csvText(session.invite),session.id,csvText(code),attempt.mission,assessmentBank[attempt.mission].title,
    attempt.number,attempt.id,attempt.bankVersion,attempt.submittedAt,receipt.receiptId,receipt.receivedAt,attempt.answerLabels.concept,
    attempt.answerLabels.data,attempt.answerLabels.problem.join('\n'),csvText(attempt.evidence.join('\n')),attempt.hintLabels.join('\n'),
    attempt.reinforcement.join('\n'),csvText(attempt.response.reason),csvText(attempt.response.reflection),
    assessmentScore(attempt,defaultRubric),attempt.review?'Ditelaah':'Nilai Sementara',attempt.review?.level??'',csvText(attempt.review?.note??''),
  ]));
}

export function createLANUI(context:Context) {
  let teacherKey='';
  const logout=()=>{teacherKey='';};
  const returnClass=button('lan-back','Kembali ke Mode Kelas');
  const teacherBack=button('lan-teacher-back','Daftar sesi');
  function open(title:string,content:string) {
    context.open(title,`<section id="lan-view">${content}<p class="feedback" id="lan-feedback" role="status"></p></section>`,'KELAS LEWAT LAN');
    return document.getElementById('lan-view')!;
  }
  const live=(view:HTMLElement)=>view.isConnected&&!!view.closest('dialog[open]');
  function bind(view:HTMLElement,id:string,action:()=>void) {
    const el=view.querySelector<HTMLButtonElement>('#'+id);
    if (el) el.onclick=action;
  }
  function setFeedback(view:HTMLElement,error:unknown) {
    if (live(view)) view.querySelector('#lan-feedback')!.textContent=error instanceof Error?error.message:'Layanan LAN belum dapat dijangkau.';
  }
  function locked(view:HTMLElement,control:HTMLButtonElement,run:()=>Promise<void>) {
    if (control.disabled) return;
    control.disabled=true;
    void run().catch(error=>setFeedback(view,error)).finally(()=>{control.disabled=false;});
  }
  function onSubmit(view:HTMLElement,id:string,run:(values:FormData)=>Promise<void>) {
    const form=view.querySelector<HTMLFormElement>('#'+id)!;
    const submit=form.querySelector<HTMLButtonElement>('[type=submit]')!;
    form.onsubmit=event=>{
      event.preventDefault();
      const values=new FormData(form);
      locked(view,submit,()=>run(values));
    };
  }

  function showJoin(prefill='') {
    const view=open('Gabung sesi LAN',`<p>Gunakan tautan atau QR dari guru pada jaringan sekolah.</p>
      <form class="form-grid" id="lan-join-form">
        <label>Kode sesi<input name="invite" maxlength="12" autocomplete="off" autocapitalize="characters" value="${validInvite(prefill)?prefill:''}" required></label>
        <label>Kode kelompok<input name="code" maxlength="20" autocomplete="off" autocapitalize="characters" placeholder="Contoh A-01" required></label>
        <div class="class-actions"><button class="primary" type="submit">Gabung sesi</button>${returnClass}</div>
      </form>`);
    bind(view,'lan-back',context.back);
    onSubmit(view,'lan-join-form',async values=>{
      const joined=await joinLAN(String(values.get('invite')),String(values.get('code')));
      if (live(view)) await context.join(joined);
    });
  }

  async function deliveries() {
    const local=context.current();
    const view=open('Hasil untuk guru',`<div id="lan-deliveries"><p>Memuat hasil tersimpan…</p></div>${returnClass}`);
    bind(view,'lan-back',context.back);
    if (!local?.lan) { setFeedback(view,Error('Gabung sesi LAN untuk mengirim hasil.')); return; }
    try {
      const data=await listLANDeliveries(local);
      if (!live(view)) return;
      const saved=view.querySelector('#lan-deliveries')!;
      saved.innerHTML=`<p><strong>${escape(local.config.code)}</strong> · Kode sesi ${escape(local.lan.session.invite)}</p>
        ${data.length ? data.map(row=>{
          const state=upcomingLANState(row);
          return `<article class="lan-record" data-attempt="${row.attemptId}">
            <h3>${row.mission} · Percobaan ${row.number}</h3><p class="lan-status" data-status="${state}">${lanStates[state]}</p>
            ${row.receipt ? `<p>Diterima ${dateLabel(row.receipt.receivedAt)}</p><p class="lan-break">Bukti <code>${escape(row.receipt.receiptId)}</code></p>` : ''}
            ${row.message ? `<p>${escape(row.message)}</p>` : ''}
            <div class="class-actions">${state==='unsent'||state==='failed'||state==='uncertain'
              ? `<button type="button" class="primary" data-lan-send>${state==='unsent'?'Kirim ke guru':'Kirim ulang'}</button>` : ''}
            ${state==='uncertain'||state==='failed' ? '<button type="button" class="secondary" data-lan-check>Periksa bukti</button>' : ''}
            </div></article>`;
        }).join('') : '<p>Selesaikan evaluasi dan simpan jawaban untuk mengirim hasil.</p>'}`;
      const actions=saved.querySelectorAll<HTMLButtonElement>('[data-lan-send],[data-lan-check]');
      actions.forEach(control=>{
        control.onclick=()=>locked(view,control,async()=>{
          const record=control.closest<HTMLElement>('[data-attempt]')!;
          const status=record.querySelector<HTMLElement>('.lan-status')!;
          status.textContent=lanStates.sending;
          status.dataset.status='sending';
          const buttons=record.querySelectorAll<HTMLButtonElement>('button');
          buttons.forEach(el=>{el.disabled=true;});
          try {
            await deliverLAN(local,record.dataset.attempt!,control.hasAttribute('data-lan-check'));
            if (live(view)) await deliveries();
          } catch(error) {
            status.textContent='Periksa penyimpanan lokal';
            buttons.forEach(el=>{el.disabled=false;});
            throw error;
          }
        });
      });
      const waiting=data.filter(row=>upcomingLANState(row)==='sending');
      if (waiting.length) {
        const next=Math.min(...waiting.map(row=>row.updatedAt+deliveryLeaseMs-Date.now()));
        window.setTimeout(()=>{if (live(view)) void deliveries();},Math.max(350,next+40));
      }
    } catch(error) { setFeedback(view,error); }
  }

  async function showTeacher() {
    if (teacherKey) { await teacherHome(); return; }
    const view=open('Panel Guru LAN','<p>Memeriksa peluncur…</p>'+returnClass);
    bind(view,'lan-back',context.back);
    try {
      const state=await lanAvailability();
      if (!live(view)) return;
      if (!state.teacher) throw Error(state.enabled?'Buka Panel Guru dari localhost pada laptop yang menjalankan peluncur.':'Pengumpulan LAN tersedia melalui peluncur paket terbaru.');
      const login=open('Panel Guru LAN',`<form class="form-grid" id="lan-login">
        <label>Kunci guru dari jendela peluncur<input type="password" name="key" autocomplete="off" maxlength="64" required></label>
        <div class="class-actions"><button type="submit" class="primary">Buka panel guru</button>${returnClass}</div></form>`);
      bind(login,'lan-back',context.back);
      onSubmit(login,'lan-login',async values=>{
        const candidate=String(values.get('key')).trim();
        const listing=await lanTeacherSessions(candidate);
        if (!live(login)) return;
        teacherKey=candidate;
        renderTeacherHome(listing);
      });
    } catch(error) { setFeedback(view,error); }
  }

  async function teacherHome() {
    const view=open('Panel Guru LAN','<p>Memuat sesi…</p>'+returnClass);
    bind(view,'lan-back',()=>{logout();context.back();});
    try {
      const listing=await lanTeacherSessions(teacherKey);
      if (live(view)) renderTeacherHome(listing);
    } catch(error) {
      logout();
      addReopen(view,error);
    }
  }

  function addReopen(view:HTMLElement,error:unknown) {
    if (!live(view)) return;
    logout();
    const feedback=view.querySelector('#lan-feedback')!;
    feedback.insertAdjacentHTML('afterend',button('lan-reopen','Buka kembali panel guru'));
    bind(view,'lan-reopen',()=>void showTeacher());
    setFeedback(view,error);
  }

  function renderTeacherHome(listing:Awaited<ReturnType<typeof lanTeacherSessions>>) {
    const view=open('Panel Guru LAN',`
      <form class="form-grid" id="lan-create">
        <label>Kelas<select name="grade">${classGrades.map(grade=>option(grade)).join('')}</select></label>
        <label>Bab atau episode<select name="target">${assessmentIds.map(id=>option(id,`${id} · ${assessmentBank[id].title}`)).join('')}</select></label>
        <div class="class-actions"><button type="submit" class="primary">Buat sesi LAN</button>${button('lan-logout','Kunci panel guru')}</div>
      </form><h3>Sesi pada laptop ini</h3>
      <div class="destination-list">${listing.sessions.length?listing.sessions.map(session=>`
        <button type="button" data-lan-session="${escape(session.id)}"><strong>${escape(session.invite)} · ${escape(session.target)} · Kelas ${escape(session.grade)}</strong>
        <small>${session.received} hasil diterima · ${dateLabel(session.createdAt)}</small></button>`).join(''):'<p>Belum ada sesi.</p>'}</div>`);
    bind(view,'lan-logout',()=>{logout();context.back();});
    onSubmit(view,'lan-create',async values=>{
      const session=await createLANSession(teacherKey,String(values.get('grade')),String(values.get('target')));
      if (live(view)) await teacherSession(session.id,listing.addresses);
    });
    view.querySelectorAll<HTMLButtonElement>('[data-lan-session]').forEach(el=>{
      el.onclick=()=>void teacherSession(el.dataset.lanSession!,listing.addresses);
    });
  }

  async function teacherSession(id:string,addresses:string[]) {
    const view=open('Hasil sesi LAN','<p>Memuat hasil yang diterima…</p>'+teacherBack);
    bind(view,'lan-teacher-back',()=>void teacherHome());
    try {
      const {session,results}=await lanTeacherResults(teacherKey,id);
      if (live(view)) renderTeacherSession(session,results,addresses);
    } catch(error) { addReopen(view,error); }
  }

  function renderTeacherSession(session:LANSession,results:LANResult[],addresses:string[]) {
    const view=open('Sesi '+session.invite,`
      <p>Kelas ${escape(session.grade)} · ${escape(session.target)} · ${escape(assessmentBank[session.target].title)}</p>
      ${addresses.length ? `<details class="lan-invite" open><summary>Tautan dan QR siswa</summary>
        <label>Alamat jaringan sekolah<select id="lan-address">${addresses.map(address=>option(address)).join('')}</select></label>
        <p class="lan-break"><a id="lan-url" target="_blank" rel="noopener noreferrer"></a></p>
        <img id="lan-qr" width="185" height="185" alt="QR untuk bergabung ke sesi ${escape(session.invite)}">
        <p>Kode sesi <strong id="lan-invite-code">${escape(session.invite)}</strong></p></details>`
        : `<p>Belum ada alamat IPv4 lokal. Kode sesi <strong id="lan-invite-code">${escape(session.invite)}</strong>.</p>`}
      <div class="class-actions">${button('lan-refresh','Muat ulang hasil')}${button('lan-csv','Ekspor CSV LAN')}${teacherBack}</div>
      <h3>${results.length} hasil diterima</h3><div id="lan-received">${results.map((row,index)=>{
        const {attempt,code,receipt}=row;
        return `<article class="lan-record" data-lan-result="${escape(attempt.id)}">
          <h3>${escape(code)} · ${escape(attempt.mission)} · Percobaan ${attempt.number}</h3>
          <p>${attempt.review?'Ditelaah':'Nilai Sementara'} · ${assessmentScore(attempt,defaultRubric).toLocaleString('id-ID')} / 100</p>
          <details><summary>Bukti dan jawaban</summary>
            ${rows(attempt.evidence)}<p class="assessment-free-text">${escape(attempt.response.reason)}</p>
            <p class="assessment-free-text">${escape(attempt.response.reflection)}</p>
            <p>Perlu penguatan · ${escape(attempt.reinforcement.join(' · ')||'—')}</p>
            <p class="lan-break">Bukti penerimaan <code>${escape(receipt.receiptId)}</code> · ${dateLabel(receipt.receivedAt)}</p>
            ${attempt.review?.note?`<p class="assessment-free-text">${escape(attempt.review.note)}</p>`:''}</details>
          <button type="button" class="secondary" data-lan-review="${index}">${attempt.review?'Ubah telaah':'Telaah alasan dan refleksi'}</button>
          </article>`;
      }).join('')||'<p>Jawaban yang dikirim peserta akan muncul di sini.</p>'}</div>`);
    if (addresses.length) {
      const select=view.querySelector<HTMLSelectElement>('#lan-address')!;
      const showURL=async()=>{
        const link=new URL('/#kelas='+session.invite,select.value).href;
        const anchor=view.querySelector<HTMLAnchorElement>('#lan-url')!;
        anchor.href=link; anchor.textContent=link;
        const image=view.querySelector<HTMLImageElement>('#lan-qr')!;
        image.hidden=true;
        const {default:qrcode}=await import('qrcode-generator');
        if (!live(view)||anchor.href!==link) return;
        const symbol=qrcode(0,'M');
        symbol.addData(link); symbol.make();
        image.src=symbol.createDataURL(5,20);
        image.hidden=false;
      };
      const showQR=()=>void showURL().catch(error=>setFeedback(view,error));
      select.onchange=showQR;
      showQR();
    }
    bind(view,'lan-refresh',()=>void teacherSession(session.id,addresses));
    bind(view,'lan-teacher-back',()=>void teacherHome());
    const exportButton=view.querySelector<HTMLButtonElement>('#lan-csv')!;
    exportButton.disabled=!results.length;
    exportButton.onclick=()=>downloadCSV(`jelajah-sains-lan-${session.invite}.csv`,receivedCSV(session,results));
    view.querySelectorAll<HTMLButtonElement>('[data-lan-review]').forEach(el=>{
      el.onclick=()=>review(session,results[Number(el.dataset.lanReview)],addresses);
    });
  }

  function review(session:LANSession,{code,attempt}:LANResult,addresses:string[]) {
    const view=open('Telaah hasil LAN',`<p>${escape(code)} · ${escape(attempt.mission)} · Percobaan ${attempt.number}</p>
      <h3>Alasan</h3><p class="assessment-free-text">${escape(attempt.response.reason)}</p>
      <h3>Refleksi</h3><p class="assessment-free-text">${escape(attempt.response.reflection)}</p>
      <details><summary>Bukti misi</summary>${rows(attempt.evidence)}</details>
      <form id="lan-review-form" class="form-grid">
        <label>Tingkat telaah<select name="level" required>${option('','Pilih tingkat')}${rubricLevels.map((label,i)=>option(String(i),`${i} · ${label}`)).join('')}</select></label>
        <label>Catatan guru<textarea name="note" maxlength="800" rows="3">${escape(attempt.review?.note??'')}</textarea></label>
        <div class="class-actions"><button type="submit" class="primary">Simpan telaah LAN</button>${button('lan-session-back','Kembali ke hasil')}</div></form>`);
    const level=view.querySelector<HTMLSelectElement>('[name=level]')!;
    level.value=attempt.review?String(attempt.review.level):'';
    bind(view,'lan-session-back',()=>void teacherSession(session.id,addresses));
    onSubmit(view,'lan-review-form',async values=>{
      await saveLANReview(teacherKey,session.id,attempt.id,{
        level:Number(values.get('level')),note:String(values.get('note')??''),previousAt:attempt.review?.at??null,
      });
      if (live(view)) await teacherSession(session.id,addresses);
    });
  }

  return { showJoin,showTeacher,deliveries,logout };
}
