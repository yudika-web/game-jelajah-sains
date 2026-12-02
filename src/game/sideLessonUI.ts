import { spaceSideIds } from '../data/spaceSideLessons';
import { bindSpaceSideForm, spaceSideForm, spaceSideSummary } from './spaceSideLessonUI';
import type { SideAstronomyPreview } from './astronomyModel';
import type { PlaceId } from '../data/content';
import { trailLessonIds } from '../data/trailLessons';
import { coastGeoLessonIds } from '../data/coastGeoLessons';
import { coastGeoLessonModel } from './coastGeoLessonUI';
import type { Decision } from '../data/sideLessonDefinition';
import { trailLessonModel } from './trailLessonUI';
import { containerModels, marketConfig } from '../data/marketContent';
import {
  careAnimals, careCategories, compostMaterials, compostReadings, digestionRoute, iceModules, measurements,
  sideLessons, type SideLessonId,
} from '../data/sideLessons';
import { sideTaskEvidence, type SideLessonEvent, type SideLessonProgress } from './sideLessonMission';

interface Options {
  get(id: SideLessonId): SideLessonProgress;
  send(id: SideLessonId, event: SideLessonEvent, place?: PlaceId): string;
  open(title: string, html: string, kicker: string): void;
  navigate(place: PlaceId): void;
  preview(view: SideAstronomyPreview | null): void;
}

const el = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const recordLabel = 'Simpan pilihan';

function evidence(p: SideLessonProgress) {
  const tasks = sideLessons[p.mission].tasks.slice(0, p.answers.length);
  if (!tasks.length) return '<p>Belum ada bukti tercatat.</p>';
  return `<ol class="side-evidence">${tasks.map((task, index) => `<li><strong>${task.title}</strong><span>${sideTaskEvidence(task, p.answers[index], p.answers.slice(0, index))}</span></li>`).join('')}</ol>`;
}

function welfare(p: SideLessonProgress, preview?: { care: NonNullable<Decision['care']>; correct: boolean }) {
  const tasks = sideLessons.S05.tasks;
  return `<div class="side-animal-status" aria-label="Indikator kebutuhan kandang">
    ${Object.entries(careAnimals).map(([id, label]) => {
      const checks = Object.entries(careCategories).map(([key, category]) => {
        const done = tasks.slice(0, p.answers.length).some(task => task.kind === 'choice' && task.care?.target === id && task.care.category === key);
        const active = preview?.care.target === id && preview.care.category === key;
        const level = done || (active && preview.correct) ? 'met' : active ? 'needs' : 'empty';
        return { category, level };
      });
      const count = checks.filter(check => check.level === 'met').length;
      return `<section class="side-animal"><h4>${label} · ${count}/4 terpenuhi</h4><ul>
        ${checks.map(({ category, level }) => `<li data-care="${level}">${category}: ${level === 'met' ? 'Terpenuhi' : level === 'needs' ? 'Perlu penyesuaian' : 'Belum diatur'}</li>`).join('')}
        </ul></section>`;
    }).join('')}</div>`;
}

function model(p: SideLessonProgress, atStation = false): string {
  const n = p.answers.length;
  const space = spaceSideIds.find(id => id === p.mission);
  if (space) return spaceSideSummary(space, p.answers);
  const trail = trailLessonIds.find(id => id === p.mission);
  if (trail) return trailLessonModel(trail, n, atStation);
  const coastGeo = coastGeoLessonIds.find(id => id === p.mission);
  if (coastGeo) return coastGeoLessonModel(coastGeo, n, atStation);
  if (p.mission === 'S01' && n % 2 === 1) {
    const row = measurements[(n - 1) / 2];
    if (row.tool === 'ruler') return `<figure class="side-scale"><div class="side-ruler" aria-hidden="true">
      <div class="side-ruler-object"></div><div class="side-ruler-ticks">${Array.from({ length: 11 }, (_, i) => `<span>${i * 2}</span>`).join('')}</div></div>
      <figcaption>Papan sejajar dengan nol dan berhenti pada tanda ${row.reading}.</figcaption></figure>`;
    return `<figure class="side-scale"><div class="side-readout" aria-hidden="true">${row.reading}</div>
      <figcaption>${row.tool === 'scale' ? 'Tampilan neraca setelah ditara' : 'Dasar meniskus pada tanda'} ${row.reading}.</figcaption></figure>`;
  }
  if (p.mission === 'S02' && n >= 2) {
    return `<figure class="side-scale"><figcaption>Massa es padat setelah ${marketConfig.virtualMinutes} menit virtual</figcaption>
      ${iceModules.slice(0, n - 1).map(module => {
        const { name, iceG } = containerModels[module];
        return `<label class="side-meter">Wadah ${module} · ${name} · ${iceG} g
          <meter min="0" max="${marketConfig.initialIceG}" value="${iceG}">${iceG} g</meter></label>`;
      }).join('')}</figure>`;
  }
  if (p.mission === 'S03' && n) {
    return `<div class="side-scale"><strong>Jalur makanan yang tercatat</strong><ol class="side-route">
      ${digestionRoute.slice(0, n).map(task => `<li>${task.choices.find(([choice]) => choice === task.answer)![1]}</li>`).join('')}</ol></div>`;
  }
  if (p.mission === 'S05') return `<div id="side-welfare" aria-live="polite">${welfare(p)}</div>`;
  if (p.mission === 'S06' && n > compostMaterials.length) {
    const initial = compostReadings[0].organic;
    return `<figure class="side-scale"><figcaption>Bahan organik awal yang masih bisa dikenali</figcaption>
      ${compostReadings.slice(0, n - compostMaterials.length).map(({ day, organic }) =>
        `<label class="side-meter">Hari ${day} virtual · ${organic} g
          <meter min="0" max="${initial}" value="${organic}">${organic} g</meter></label>`).join('')}</figure>`;
  }
  return '';
}

export function createSideLessonUI(o: Options) {
  const status = '<p id="side-feedback" class="feedback" role="status"></p>';
  const open = (id: SideLessonId, title: string, html: string) => o.open(title, html, `${id} · MISI SAMPINGAN`);
  function journal(id: SideLessonId, reset = false) {
    const p = o.get(id);
    const lesson = sideLessons[id];
    const next = p.accepted ? lesson.tasks[p.answers.length]?.place : lesson.start;
    const summary = p.completed ? `<div id="side-result" class="success-banner" tabindex="-1">${id} selesai · ${lesson.title}</div>`
      : `<p>${p.accepted ? 'Berlangsung' : 'Belum dimulai'} · ${p.answers.length} dari ${lesson.tasks.length} bukti tercatat.</p>`;
    open(id, `Jurnal · ${lesson.title}`, `${summary}<p>${lesson.objective}</p>
      ${p.reward ? '<p>Hadiah pertama tercatat · 50 XP dan 30 Koin Sains.</p>' : ''}
      ${p.completed || spaceSideIds.some(space => space === id) ? model(p) : ''}<h3>Bukti</h3>${evidence(p)}
      <div class="side-actions">
        ${next ? '<button class="primary" id="side-go">Ke langkah aktif</button>' : ''}
        ${reset ? '<button class="danger" id="side-confirm-reset">Kosongkan bukti latihan ini</button><button class="secondary" id="side-cancel-reset">Batal</button>'
      : p.accepted ? '<button class="secondary" id="side-reset">Ulangi latihan</button>' : ''}
      </div>${reset ? '<p>Riwayat hadiah dan progres misi lain tetap tersimpan.</p>' : ''}`);
    if (next) el('side-go').onclick = () => o.navigate(next);
    if (reset) {
      el('side-confirm-reset').onclick = () => { o.send(id, { type: 'reset' }); journal(id); };
      el('side-cancel-reset').onclick = () => journal(id);
    } else if (p.accepted) {
      el('side-reset').onclick = () => journal(id, true);
    }
  }

  function station(id: SideLessonId, place: PlaceId, latest = '') {
    const p = o.get(id);
    const lesson = sideLessons[id];
    const step = p.answers.length;
    const task = lesson.tasks[step];
    if (p.completed) { journal(id); return; }
    const expected = p.accepted ? task.place : lesson.start;
    const atStep = place === expected;
    const question = task.kind === 'choice' ? `<form id="side-choice" class="form-grid">
      <label>${task.prompt}<select id="side-answer" name="answer" required><option value="">Pilih…</option>
        ${task.choices.map(([value, label]) => `<option value="${value}">${label}</option>`).join('')}
      </select></label><button class="primary" type="submit">${recordLabel}</button></form>`
      : task.kind === 'instrument' ? spaceSideForm(task, p.answers)
      : `<p>${task.prompt}</p><button class="primary" id="side-observe">${task.action}</button>`;
    const body = !atStep ? '<p>Langkah berikutnya berada di lokasi lain.</p><button class="primary" id="side-go">Ke lokasi langkah berikutnya</button>'
      : !p.accepted ? `<p>${lesson.intro}</p><button class="primary" id="side-accept">Terima ${id}</button>`
      : `<p>${step + 1} dari ${lesson.tasks.length} · <strong>${task.title}</strong></p>${question}`;
    const showBeforeAction = id === 'S07' || id === 'S19' || id === 'S21';
    open(id, lesson.title, `${latest ? `<p class="callout" id="side-latest" role="status">${latest}</p>` : ''}
      ${p.accepted && atStep && showBeforeAction ? model(p, true) : ''}${body}${p.accepted && !showBeforeAction ? model(p) : ''}${status}
      <details class="side-reference"><summary>Kartu panduan</summary><p>${lesson.reference}</p></details>
      ${p.accepted && step ? `<details class="side-reference"><summary>Bukti tercatat (${step})</summary>${evidence(p)}</details>` : ''}
      <button class="secondary" id="side-journal">Buka Jurnal ${id}</button>`);
    el('side-journal').onclick = () => journal(id);
    if (!atStep) { el('side-go').onclick = () => o.navigate(expected); return; }
    if (!p.accepted) {
      el('side-accept').onclick = () => { o.send(id, { type: 'accept' }, place); station(id, place); };
      return;
    }
    const record = (choice: string | null) => {
      const message = o.send(id, { type: 'record', choice, step }, place);
      if (o.get(id).answers.length !== step) {
        station(id, place, message);
        (el('side-result') ?? el('side-go') ?? el('side-answer') ?? el('side-observe') ?? el('side-instrument-submit'))?.focus();
      } else el('side-feedback').textContent = message;
    };
    if (task.kind === 'observe') { el('side-observe').onclick = () => record(null); return; }
    if (task.kind === 'instrument') { bindSpaceSideForm(task, p.answers, o.preview, record); return; }
    const select = el<HTMLSelectElement>('side-answer');
    const care = task.care;
    if (care) select.onchange = () => {
      el('side-welfare').innerHTML = welfare(p, select.value ? { care, correct: select.value === task.answer } : undefined);
    };
    el<HTMLFormElement>('side-choice').onsubmit = event => { event.preventDefault(); record(select.value); };
  }

  return { journal, station };
}
