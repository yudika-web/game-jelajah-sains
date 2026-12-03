import { assessmentProgress } from './assessmentEvidence';
import { assessmentBank, assessmentIds, type AssessmentId, type ChoiceItem, type ProblemItem } from '../data/assessmentBank';
import {
  assessmentScore, assessmentStatus, classroomAssessments, relatedAssessments,
  rubricAreas, rubricLevels, validateRubric, type AssessmentAttempt, type AssessmentResponse,
  type Rubric, type RubricArea,
} from './assessment';
import { assessmentCSV, assessmentItemIds, assessmentReportRows, type AssessmentReportRow } from './assessmentReport';
import {
  loadAssessments, loadClassroomAssessmentReports, reviewAssessment, saveClassRubric,
  type AssessmentOwner, type Classroom, type ClassroomAssessmentReport,
} from './classroomStorage';
import { escapeText as escape } from './gardenUI';
import type { GameState } from './gameState';

interface AssessmentUIContext {
  open(title: string, html: string, kicker?: string): void;
  back(): void;
  game(): GameState;
  current(): Classroom | null;
  owner(): AssessmentOwner | null;
  submit(owner: AssessmentOwner, mission: AssessmentId, response: AssessmentResponse, previousCount: number): Promise<AssessmentAttempt>;
}
const button = (id:string,label:string,cls='secondary') => `<button type="button" class="${cls}" id="${id}">${label}</button>`;
const option = (value:string,label:string) => `<option value="${escape(value)}">${escape(label)}</option>`;
const options = (list:readonly string[]) => list.map(value=>option(value,value)).join('');
const evidenceList = (evidence:readonly string[]) => evidence.length
  ? `<ul>${evidence.map(line=>`<li>${escape(line)}</li>`).join('')}</ul>` : '<p>Belum ada bukti yang tercatat.</p>';
const score = (attempt:AssessmentAttempt,rubric:Rubric) => `${assessmentScore(attempt,rubric).toLocaleString('id-ID')} / 100`;
const status = (attempt:AssessmentAttempt) => attempt.review ? 'Nilai akhir' : 'Nilai Sementara';
const dateLabel = (value:string) => new Date(value).toLocaleString('id-ID',{dateStyle:'short',timeStyle:'short'});

function choiceField(key: 'concept'|'data', item:ChoiceItem) {
  return `<fieldset class="assessment-question"><legend>${item.prompt}</legend>
    ${item.options.map((label,index)=>`<label class="assessment-choice"><input type="radio" name="${key}" value="${index}" required> ${label}</label>`).join('')}
    ${hint(key,item.hint)}</fieldset>`;
}
function hint(key: 'concept'|'data'|'problem', text:string) {
  return `<details class="assessment-hint" data-hint="${key}"><summary>Bantuan konsep</summary><p>${text}</p></details>`;
}
function problemField(item:ProblemItem) {
  const buttons = (row:number)=>item.options.map((label,index)=>
    `<button type="button" class="secondary" data-problem-row="${row}" data-problem-option="${index}" aria-pressed="false">${label}</button>`).join('');
  return `<fieldset class="assessment-question"><legend>${item.prompt}</legend>
    ${item.kind==='order'
      ? `<div class="assessment-actions">${buttons(0)}</div><ol id="assessment-order" aria-live="polite"></ol>${button('assessment-undo','Batalkan pilihan terakhir')}`
      : item.labels.map((label,index)=>`<div class="assessment-pair" role="group" aria-label="${label}"><strong>${label}</strong><div class="assessment-actions">${buttons(index)}</div></div>`).join('')}
    ${hint('problem',item.hint)}</fieldset>`;
}
function attemptDetails(attempt:AssessmentAttempt) {
  const { response,answerLabels } = attempt;
  return `<ul><li>Konsep (${attempt.levels.concept}/3) · ${escape(answerLabels.concept)}</li>
    <li>Data (${attempt.levels.data}/3) · ${escape(answerLabels.data)}</li>
    <li>Pemecahan masalah (${attempt.levels.problem}/3) · ${escape(answerLabels.problem.join(' · '))}</li></ul>
    <p><strong>Perlu penguatan</strong> ${escape(attempt.reinforcement.join(' · ')||'—')}</p>
    <p><strong>Bantuan konsep dibuka</strong> ${escape(attempt.hintLabels.join(' · ')||'—')}</p>
    <p><strong>Alasan</strong></p><p class="assessment-free-text">${escape(response.reason)}</p>
    <p><strong>Refleksi</strong></p><p class="assessment-free-text">${escape(response.reflection)}</p>
    ${attempt.review ? `<p><strong>Telaah guru</strong> ${attempt.review.level}/3 · ${rubricLevels[attempt.review.level]}</p>${attempt.review.note ? `<p class="assessment-free-text">${escape(attempt.review.note)}</p>` : ''}` : ''}
    <details><summary>Bukti saat jawaban dikirim</summary>${evidenceList(attempt.evidence)}</details>`;
}

interface ReportFilters { grade: string; session: string; chapter: string }
export function createAssessmentUI(context: AssessmentUIContext) {
  let filters: ReportFilters = { grade:'',session:'',chapter:'' };

  function open(title:string,content:string) {
    context.open(title,`<section id="assessment-view">${content}<p id="assessment-feedback" class="feedback" role="status"></p></section>`,'EVALUASI IPA');
    return document.getElementById('assessment-view')!;
  }
  const bind = (view:HTMLElement,id:string,click:()=>void) => {
    const el = view.querySelector<HTMLButtonElement>('#'+id);
    if (el) el.onclick = click;
  };
  const live = (view:HTMLElement) => view.isConnected && !!view.closest('dialog[open]');
  const feedback = (view:HTMLElement,error:unknown) => {
    view.querySelector('#assessment-feedback')!.textContent = error instanceof Error ? error.message : 'Data evaluasi belum dapat dibaca.';
  };
  const back = button('evaluation-back','Kembali ke daftar evaluasi');
  const reportBack = button('evaluation-report-back','Kembali ke rekap');
  const classBack = button('evaluation-class-back','Kembali ke Mode Kelas');

  function choices() {
    const session = context.current();
    return session ? classroomAssessments(session.config) : relatedAssessments(context.game().world.activeMission);
  }
  function available() {
    const game = context.game(), active = game.world.activeMission.split('-')[0];
    return choices().some(mission=>mission.split('-')[0]===active&&assessmentProgress(game,mission).complete);
  }
  async function list() {
    const owner = context.owner();
    const game = context.game(), missions = choices();
    const view = open('Evaluasi IPA', `<div id="evaluation-missions"><p>Memuat evaluasi…</p></div>${classBack}`);
    bind(view,'evaluation-class-back',context.back);
    if (!owner) { feedback(view,Error('Progres belum tersedia.')); return; }
    try {
      const rows = await Promise.all(missions.map(async mission=>({mission,progress:assessmentProgress(game,mission),...(await loadAssessments(owner,mission))})));
      if (!live(view)) return;
      const list = view.querySelector('#evaluation-missions')!;
      list.innerHTML = rows.length ? `<div class="destination-list">${rows.map(({mission,progress,attempts})=>`
        <button type="button" data-evaluation-mission="${mission}" ${progress.complete||attempts.length?'':'disabled'}>
          <strong>${mission} · ${assessmentBank[mission].title}</strong><small>${owner.mode==='adventure'&&attempts.length ? 'Latihan terkirim' : assessmentStatus(progress,attempts.at(-1))}</small>
        </button>`).join('')}</div>` : '<p>Evaluasi akhir tersedia untuk misi utama.</p>';
      list.querySelectorAll<HTMLButtonElement>('[data-evaluation-mission]').forEach(el=>{
        el.onclick = ()=>void show(owner,el.dataset.evaluationMission as AssessmentId);
      });
    } catch (error) { if (live(view)) feedback(view,error); }
  }

  async function show(owner:AssessmentOwner,mission:AssessmentId) {
    const spec = assessmentBank[mission];
    const progress = assessmentProgress(context.game(),mission);
    const view = open(`${mission} · ${spec.title}`,'<p>Memuat jawaban…</p>'+back);
    bind(view,'evaluation-back',()=>void list());
    try {
      const { attempts,rubric } = await loadAssessments(owner,mission), latest = attempts.at(-1);
      if (!live(view)) return;
      if (!latest && progress.complete) { form(owner,mission,0); return; }
      const resultStatus = (attempt:AssessmentAttempt) => owner.mode==='adventure' ? 'Skor latihan' : status(attempt);
      const result = open(`${mission} · ${spec.title}`, `
        ${latest ? `<p id="evaluation-score"><strong>${resultStatus(latest)} · ${score(latest,rubric)}</strong> · Percobaan ${latest.number}</p>` : '<p>Selesaikan misi ini untuk memulai evaluasi.</p>'}
        ${latest && !latest.review ? `<p>${owner.mode==='classroom'?'Alasan dan refleksi menunggu telaah guru.':'Latihan Petualangan mencatat hasil soal terstruktur. Telaah alasan tersedia dalam sesi kelas.'}</p>` : ''}
        ${latest ? `<p id="evaluation-locked">Jawaban terkirim dan terkunci.</p>` : ''}
        ${attempts.map(attempt=>`<details class="assessment-attempt" ${attempt===latest?'open':''}><summary>Percobaan ${attempt.number} · ${resultStatus(attempt)} · ${score(attempt,rubric)}</summary>${attemptDetails(attempt)}</details>`).join('')}
        <div class="assessment-actions">${progress.complete && latest ? button('evaluation-retry','Mulai perbaikan','primary') : ''}${back}</div>`);
      bind(result,'evaluation-back',()=>void list());
      bind(result,'evaluation-retry',()=>form(owner,mission,attempts.length));
    } catch (error) { if (live(view)) feedback(view,error); }
  }

  function form(owner:AssessmentOwner,mission:AssessmentId,previousCount:number) {
    const spec = assessmentBank[mission];
    const progress = assessmentProgress(context.game(),mission);
    const view = open(`${mission} · ${spec.title}`, `<p>Percobaan ${previousCount+1} · Jawaban dikunci setelah dikirim.</p>
      <details id="evaluation-evidence" open><summary>Bukti dari misi</summary>${evidenceList(progress.evidence)}</details>
      <form id="evaluation-form"><fieldset id="evaluation-fields">
      ${choiceField('concept',spec.concept)}${choiceField('data',spec.data)}${problemField(spec.problem)}
      <label for="evaluation-reason">${spec.reason}</label><textarea id="evaluation-reason" name="reason" maxlength="800" rows="3" required></textarea>
      <label for="evaluation-reflection">Refleksi · Apa yang berubah dari dugaan awalmu atau masih ingin kamu ketahui?</label>
      <textarea id="evaluation-reflection" name="reflection" maxlength="800" rows="3" required></textarea>
      <div class="assessment-actions"><button type="submit" class="primary">Kirim Jawaban</button>${back}</div>
      </fieldset></form>`);
    bind(view,'evaluation-back',()=>void (previousCount ? show(owner,mission) : list()));
    const fields = view.querySelector<HTMLFieldSetElement>('#evaluation-fields')!;
    const answers:number[] = [];
    const aids = new Set<AssessmentResponse['hints'][number]>();
    view.querySelectorAll<HTMLDetailsElement>('[data-hint]').forEach(el=>{
      el.querySelector('summary')!.onclick = ()=>{ if (!el.open) aids.add(el.dataset.hint as AssessmentResponse['hints'][number]); };
    });
    const item = spec.problem;
    const buttons = view.querySelectorAll<HTMLButtonElement>('[data-problem-option]');
    function renderProblem() {
      const order = view.querySelector('#assessment-order');
      if (order) {
        order.innerHTML = answers.map(value=>`<li>${item.options[value]}</li>`).join('');
        view.querySelector<HTMLButtonElement>('#assessment-undo')!.disabled = !answers.length;
      }
      buttons.forEach(el=>{
        const value = Number(el.dataset.problemOption);
        const selected = item.kind==='order' ? answers.includes(value) : answers[Number(el.dataset.problemRow)]===value;
        el.setAttribute('aria-pressed',String(selected));
        if (item.kind==='order') el.disabled = selected;
      });
    }
    buttons.forEach(el=>{ el.onclick = ()=>{
      const value = Number(el.dataset.problemOption), row = Number(el.dataset.problemRow);
      if (item.kind==='order') answers.push(value);
      else {
        const previous = answers.indexOf(value);
        if (previous>=0) answers[previous] = -1;
        if (previous!==row) answers[row] = value;
      }
      renderProblem();
    }; });
    bind(view,'assessment-undo',()=>{ answers.pop(); renderProblem(); });
    renderProblem();
    view.querySelector<HTMLFormElement>('#evaluation-form')!.onsubmit = event=>{
      event.preventDefault();
      if (fields.disabled) return;
      const data = new FormData(event.currentTarget as HTMLFormElement);
      const response = {
        concept:Number(data.get('concept')??NaN),data:Number(data.get('data')??NaN),
        problem:Array.from({length:item.answer.length},(_,index)=>answers[index]??-1),
        reason:String(data.get('reason')??''),reflection:String(data.get('reflection')??''),hints:[...aids],
      };
      fields.disabled = true;
      void context.submit(owner,mission,response,previousCount).then(()=>{
        if (live(view)) void show(owner,mission);
      }).catch(error=>{
        if (live(view)) { fields.disabled=false; renderProblem(); feedback(view,error); }
      });
    };
  }

  async function report() {
    const view = open('Rekap guru lokal','<p>Memuat sesi tersimpan…</p>'+classBack);
    bind(view,'evaluation-class-back',context.back);
    try {
      const reports = await loadClassroomAssessmentReports();
      if (live(view)) renderReport(reports);
    } catch(error) { if (live(view)) feedback(view,error); }
  }

  function renderReport(reports:ClassroomAssessmentReport[],focus?:keyof ReportFilters) {
    const rows = assessmentReportRows(reports).filter(row=>
      (!filters.grade||row.session.config.grade===filters.grade)
      && (!filters.session||row.session.id===filters.session) && (!filters.chapter||row.chapter===filters.chapter));
    const sessions = reports.filter(({session})=>!filters.grade||session.config.grade===filters.grade);
    const selected = sessions.find(({session})=>session.id===filters.session);
    const chapterOptions = [...new Set(assessmentIds.map(id=>id.split('-')[0]))];
    const view = open('Rekap guru lokal', `<div class="form-grid assessment-filters">
      <label>Kelas<select id="evaluation-filter-grade">${option('','Semua kelas')}${options(['VII','VIII','IX'])}</select></label>
      <label>Sesi<select id="evaluation-filter-session">${option('','Semua sesi')}${sessions.map(({session})=>
        option(session.id,`${session.config.code} · ${session.config.target} · ${dateLabel(session.createdAt)}`)).join('')}</select></label>
      <label>Bab<select id="evaluation-filter-chapter">${option('','Semua bab')}${options(chapterOptions)}</select></label>
      </div>
      <div class="assessment-actions">
        ${button('evaluation-export','Ekspor CSV','primary')}
        ${selected ? button('evaluation-rubric','Atur rubrik sesi') : ''}
        ${button('evaluation-coverage','Cakupan dan telaah soal')}${classBack}
      </div>
      ${rows.length ? `<div class="table-scroll"><table id="assessment-report">
        <caption>${rows.length} hasil sesuai filter</caption>
        <thead><tr><th>Kode / Kelas</th><th>Misi dan bukti</th><th>Pertama</th><th>Terakhir</th><th>Perlu penguatan</th><th>Telaah</th></tr></thead>
        <tbody>${rows.map((row,index)=>{
          const first = row.attempts[0], latest = row.latest;
          const label = (attempt?:AssessmentAttempt)=>attempt ? `${score(attempt,row.rubric)}<br><small>${status(attempt)}</small>` : '—';
          const pending = row.attempts.filter(attempt=>!attempt.review).length;
          return `<tr><th scope="row">${escape(row.session.config.code)}<br><small>${row.session.config.grade}</small></th>
            <td><strong>${row.mission} · ${assessmentBank[row.mission].title}</strong>
            ${latest && !row.progress.complete ? '<p>Misi saat ini belum selesai.</p>' : ''}
            ${evidenceList(latest?.evidence??row.progress.evidence)}</td>
            <td>${label(first)}</td><td>${label(latest)}</td><td>${escape(latest?.reinforcement.join(' · ')||'—')}</td>
            <td>${row.status}${pending ? `<br><small>${pending} percobaan tertunda</small>` : ''}
            ${latest ? `<br><button type="button" class="secondary" data-evaluation-row="${index}">Lihat percobaan</button>` : ''}</td></tr>`;
        }).join('')}</tbody></table></div>` : '<p>Belum ada evaluasi misi utama pada filter ini.</p>'}`);
    bind(view,'evaluation-class-back',context.back);
    bind(view,'evaluation-coverage',coverage);
    if (selected) bind(view,'evaluation-rubric',()=>rubricForm(selected));
    const exportButton = view.querySelector<HTMLButtonElement>('#evaluation-export')!;
    exportButton.disabled = !rows.length;
    exportButton.onclick = ()=>{
      const url = URL.createObjectURL(new Blob([assessmentCSV(rows)],{type:'text/csv;charset=utf-8'}));
      const link = document.createElement('a');
      link.href=url; link.download='jelajah-sains-rekap.csv'; link.click();
      window.setTimeout(()=>URL.revokeObjectURL(url),1000);
    };
    for (const field of ['grade','session','chapter'] as const) {
      const select = view.querySelector<HTMLSelectElement>('#evaluation-filter-'+field)!;
      select.value=filters[field];
      select.onchange = ()=>{
        filters = {...filters,[field]:select.value};
        if (field==='grade' && filters.session && !reports.some(({session})=>
          session.id===filters.session && (!filters.grade||session.config.grade===filters.grade))) filters.session='';
        renderReport(reports,field);
      };
      if (focus===field) select.focus();
    }
    view.querySelectorAll<HTMLButtonElement>('[data-evaluation-row]').forEach(el=>{
      el.onclick = ()=>teacherAttempts(rows[Number(el.dataset.evaluationRow)]);
    });
  }

  function teacherAttempts(row:AssessmentReportRow) {
    const view = open(`${row.session.config.code} · ${row.mission}`, `<p>${assessmentBank[row.mission].title} · Kelas ${row.session.config.grade}</p>
      ${row.attempts.map(attempt=>`<details class="assessment-attempt" ${attempt===row.latest?'open':''}><summary>
        Percobaan ${attempt.number} · ${status(attempt)} · ${score(attempt,row.rubric)}</summary>
        ${attemptDetails(attempt)}
        <p>Dikirim ${dateLabel(attempt.submittedAt)}</p>
        <button type="button" class="secondary" data-evaluation-review="${attempt.number-1}">${attempt.review?'Ubah telaah':'Telaah alasan dan refleksi'}</button>
      </details>`).join('')}${reportBack}`);
    bind(view,'evaluation-report-back',()=>void report());
    view.querySelectorAll<HTMLButtonElement>('[data-evaluation-review]').forEach(el=>{
      el.onclick = ()=>reviewForm(row,row.attempts[Number(el.dataset.evaluationReview)]);
    });
  }

  function reviewForm(row:AssessmentReportRow,attempt:AssessmentAttempt) {
    const view = open(`Telaah ${row.mission} · Percobaan ${attempt.number}`,`
      ${attemptDetails(attempt)}<form id="assessment-review-form" class="form-grid">
      <label>Tingkat penjelasan dan refleksi<select name="level" required>
      ${option('','Pilih tingkat')}${rubricLevels.map((label,index)=>option(String(index),`${index} · ${label}`)).join('')}</select></label>
      <label>Catatan guru<textarea name="note" maxlength="800" rows="3">${escape(attempt.review?.note??'')}</textarea></label>
      <div class="assessment-actions"><button type="submit" class="primary">Simpan telaah</button>
        ${button('evaluation-attempt-back','Kembali ke percobaan')}</div></form>`);
    bind(view,'evaluation-attempt-back',()=>teacherAttempts(row));
    const form = view.querySelector<HTMLFormElement>('#assessment-review-form')!;
    if (attempt.review) form.querySelector<HTMLSelectElement>('select')!.value=String(attempt.review.level);
    form.onsubmit = event=>{
      event.preventDefault();
      const values = new FormData(form), level = Number(values.get('level')), note = String(values.get('note')??'');
      saveReportForm(view,form,()=>reviewAssessment(row.session.id,row.mission,attempt.id,attempt.review?.at??null,level,note));
    };
  }

  function rubricForm({session,rubric}:ClassroomAssessmentReport) {
    const view = open(`Rubrik sesi · ${session.config.code}`,`<p>Total bobot harus 100%. Perubahan memperbarui tampilan nilai semua percobaan pada sesi ini.</p>
      <form id="assessment-rubric-form" class="form-grid">${Object.entries(rubricAreas).map(([key,label])=>
        `<label>${label} (%)<input name="${key}" value="${rubric[key as RubricArea]}" type="number" min="0" max="100" step="1" required></label>`).join('')}
      <div class="assessment-actions"><button type="submit" class="primary">Simpan rubrik</button>${reportBack}</div></form>`);
    bind(view,'evaluation-report-back',()=>void report());
    const form = view.querySelector<HTMLFormElement>('#assessment-rubric-form')!;
    form.onsubmit = event=>{
      event.preventDefault();
      const weights = Object.fromEntries([...new FormData(form)].map(([key,value])=>[key,Number(value)])) as Rubric;
      saveReportForm(view,form,async()=>{ await saveClassRubric(session.id,validateRubric(weights)); });
    };
  }

  function saveReportForm(view:HTMLElement,form:HTMLFormElement,action:()=>Promise<void>) {
    const submit = form.querySelector<HTMLButtonElement>('[type=submit]')!;
    if (submit.disabled) return;
    submit.disabled=true;
    void action().then(()=>{ if (live(view)) void report(); }).catch(error=>{
      if (live(view)) { submit.disabled=false; feedback(view,error); }
    });
  }

  function coverage() {
    const view = open('Cakupan dan telaah soal', `<p>Bank versi 1. Setiap butir berstatus draf, menunggu telaah guru.</p>
      <div class="table-scroll"><table><thead><tr><th>Bab</th><th>Evaluasi</th><th>Sumber misi</th><th>Butir</th></tr></thead>
      <tbody>${assessmentIds.map(mission=>{
        const spec = assessmentBank[mission];
        const keys = [spec.concept.options[spec.concept.answer],spec.data.options[spec.data.answer],
          spec.problem.answer.map((index,row)=>spec.problem.kind==='match'
            ? `${spec.problem.labels[row]} · ${spec.problem.options[index]}` : spec.problem.options[index]).join(' → '),
          'Telaah alasan dan refleksi memakai rubrik guru.'];
        const prompts = [spec.concept.prompt,spec.data.prompt,spec.problem.prompt,spec.reason];
        return `<tr><td>${mission.split('-')[0]}</td><th scope="row">${mission} · ${spec.title}</th><td>${spec.source}</td>
          <td>${assessmentItemIds(mission).map((id,index)=>`<details><summary>${id} · Draf</summary>
            <p>${prompts[index]}</p><p><strong>Acuan</strong> ${keys[index]}</p></details>`).join('')}</td></tr>`;
      }).join('')}</tbody></table></div>${reportBack}`);
    bind(view,'evaluation-report-back',()=>void report());
  }

  return { available,list,report };
}
