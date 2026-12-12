import type { PlaceId } from '../data/content';
import {
  cellFeatures, cellFunctions, cellPartIds, cellParts, cellSlides, cellTitle, slideIds, type CellPartId, type SlideId,
} from '../data/cellLab';
import { cellSlidesReady, type CellEvent, type CellProgress } from './cellMission';
import { comparisonView, microscopeView } from './cellViews';

interface Options {
  get(): CellProgress;
  send(event: CellEvent, place: PlaceId): boolean;
  open(title: string, contents: string): void;
  navigate(place: PlaceId): void;
}

const el = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const button = (id: string, label: string) => `<button class="primary" type="button" id="${id}">${label}</button>`;
const choices = (options: Record<string,string>) => '<option value="">Pilih…</option>' +
  Object.entries(options).map(([id,label]) => `<option value="${id}">${label}</option>`).join('');
const status = '<p id="cell-feedback" class="feedback" role="status"></p>';

function summary(p: CellProgress) {
  return `<ul>${slideIds.map(id => {
    const observation = p.observations[id];
    return `<li><strong>${cellSlides[id].name}</strong> · ${observation
      ? `${observation.magnification}× · ${cellFeatures[cellSlides[id].feature]}` : 'Belum tercatat'}</li>`;
  }).join('')}</ul>`;
}

export function createCellUI(o: Options) {
  const bind = (id: string, action: () => void) => { const e = el(id); if (e) e.onclick = action; };

  function mentor() {
    const p = o.get();
    o.open('Bu Nara · ' + cellTitle, '<p>Bandingkan preparat tumbuhan dan hewan. Catat hanya ciri yang terlihat jelas. Setelah itu, pakai model untuk menjelaskan bagian sel yang tidak mudah dibedakan pada preparat.</p>' +
      (p.accepted ? button('cell-to-notes', 'Ke catatan laboratorium') : button('cell-accept', 'Terima tugas M08')));
    bind('cell-accept', () => { if (o.send({ type:'accept' }, 'nara')) mentor(); });
    bind('cell-to-notes', () => o.navigate('cellNotes'));
  }

  function notes() {
    const p = o.get();
    o.open('Catatan Laboratorium Sekolah', '<p>Mulai dengan 100× untuk melihat bidang yang lebih luas. Pilih 400× lalu atur fokus sampai batas sel tajam. Batang skala menunjukkan panjang pada model. Citra simulasi dapat dicatat sebagai bukti, sedangkan skema sel menunjukkan struktur dengan warna dan ukuran yang disederhanakan.</p>' +
      (p.notes ? '<p>Catatan dibaca.</p>' : p.accepted ? button('cell-read', 'Catat bacaan') : button('cell-to-nara', 'Temui Bu Nara')));
    bind('cell-read', () => { if (o.send({ type:'read' }, 'cellNotes')) notes(); });
    bind('cell-to-nara', () => o.navigate('nara'));
  }

  function scope() {
    const gallery='<button type="button" class="secondary" data-instrument="cellScope">Lihat mikroskop 3D</button>';
    const p = o.get();
    if (!p.notes) {
      o.open('Mikroskop Laboratorium', gallery+'<p>Terima tugas dan baca catatan laboratorium untuk mulai mencatat preparat.</p>' + button('cell-to-notes', 'Ke catatan'));
      bind('cell-to-notes', () => o.navigate('cellNotes'));
      return;
    }
    o.open('Mikroskop Laboratorium', gallery+`<div class="cell-scope">
      <div id="cell-preview"></div><form id="cell-observe" class="form-grid">
      <label>Preparat<select id="cell-slide">${slideIds.map(id => `<option value="${id}">${cellSlides[id].name}</option>`).join('')}</select></label>
      <label>Pembesaran total<select id="cell-magnification"><option value="100">100×</option><option value="400">400×</option></select></label>
      <label>Fokus <output for="cell-focus-setting" id="cell-focus-value">0</output>
        <input id="cell-focus-setting" aria-label="Fokus mikroskop" type="range" min="-2" max="2" step="1" value="0"></label>
      <label>Ciri yang terlihat<select id="cell-feature" required>${choices(cellFeatures)}</select></label>
      <button class="primary" id="cell-record">Catat pengamatan</button>${status}</form></div><div id="cell-records"></div>`);
    const slide = el<HTMLSelectElement>('cell-slide'), zoom = el<HTMLSelectElement>('cell-magnification');
    const focus = el<HTMLInputElement>('cell-focus-setting'), feature = el<HTMLSelectElement>('cell-feature');
    const currentSlide = () => slide.value as SlideId;
    function render() {
      el('cell-preview').innerHTML = microscopeView(currentSlide(), Number(zoom.value), Number(focus.value));
      el('cell-focus-value').textContent = focus.value;
      el('cell-records').innerHTML = summary(o.get());
      el<HTMLButtonElement>('cell-record').disabled = !!o.get().observations[currentSlide()];
    }
    slide.onchange = () => {
      zoom.value = '100'; focus.value = '0'; feature.value = '';
      el('cell-feedback').textContent = ''; render();
    };
    zoom.onchange = () => { el('cell-feedback').textContent = ''; render(); };
    focus.oninput = () => { el('cell-feedback').textContent = ''; render(); };
    el<HTMLFormElement>('cell-observe').onsubmit = event => {
      event.preventDefault();
      const id = currentSlide();
      const valid = o.send({ type:'observe', slide: id, magnification: Number(zoom.value), focus: Number(focus.value), feature: feature.value }, 'cellScope');
      el('cell-feedback').textContent = valid ? 'Pengamatan preparat ini tersimpan.'
        : Number(zoom.value) !== 400 ? 'Pilih 400× agar ciri preparat dapat diperiksa.'
        : Number(focus.value) !== cellSlides[id].focus ? 'Temukan posisi fokus dengan batas sel tajam.'
        : cellSlides[id].hint;
      render();
    };
    render();
  }

  function model(selected?: CellPartId) {
    const p = o.get(), ready = cellSlidesReady(p);
    const matchForm = selected && ready && !p.matched.includes(selected);
    o.open('Model Sel Laboratorium', comparisonView(selected) +
      `<div class="cell-parts">${cellPartIds.map(part => `<button class="secondary" type="button" data-cell-part="${part}" aria-pressed="${part === selected}">${cellParts[part].name}${p.matched.includes(part) ? ' ✓' : ''}</button>`).join('')}</div>` +
      (selected ? `<p><strong>${cellParts[selected].name}</strong> · ${cellParts[selected].detail}</p>` : '<p>Pilih bagian untuk melihat letaknya pada skema.</p>') +
      (!ready ? '<p>Catat kedua preparat di mikroskop sebelum mencocokkan fungsi.</p>' + button('cell-to-scope', 'Ke mikroskop') : '') +
      (matchForm ? `<form id="cell-match" class="form-grid"><label>Fungsi<select name="function" required>${choices(cellFunctions)}</select></label><button class="primary">Cocokkan</button></form>` : '') +
      (p.completed ? '<div class="success-banner">M08 selesai · 100 XP · 100 Koin Sains</div>' : p.matched.length === cellPartIds.length ? `<form id="cell-conclude" class="form-grid">
      <label>Persamaan pada kedua jenis sel<select name="shared" required>${choices({
        'membrane-nucleus':'Keduanya memiliki membran dan inti sel', 'both-wall':'Keduanya memiliki dinding sel',
      })}</select></label>
      <label>Perbedaan yang didukung bukti<select name="difference" required>${choices({
        'animal-wall':'Garis luar epitel pipi adalah dinding sel', 'plant-wall':'Deretan batas kaku pada bawang didukung dinding sel. Epitel pipi memiliki membran.',
      })}</select></label><button class="primary">Simpan kesimpulan</button></form>` : '') + status);
    for (const control of document.querySelectorAll<HTMLButtonElement>('[data-cell-part]')) {
      control.onclick = () => {
        const part = control.dataset.cellPart as CellPartId;
        if (!o.get().inspected.includes(part)) o.send({ type:'inspect', part }, 'cellModel');
        model(part);
      };
    }
    bind('cell-to-scope', () => o.navigate('cellScope'));
    if (matchForm) el<HTMLFormElement>('cell-match').onsubmit = event => {
      event.preventDefault();
      const answer = String(new FormData(event.currentTarget as HTMLFormElement).get('function'));
      if (o.send({type:'match', part: selected, answer}, 'cellModel')) model(selected);
      else el('cell-feedback').textContent = 'Baca kembali keterangan bagian yang disorot pada model.';
    };
    const conclusion = el<HTMLFormElement>('cell-conclude');
    if (conclusion) conclusion.onsubmit = event => {
      event.preventDefault();
      const data = new FormData(conclusion);
      if (o.send({type:'finish', shared:String(data.get('shared')), difference:String(data.get('difference'))}, 'cellModel')) model(selected);
      else el('cell-feedback').textContent = 'Periksa dua preparat dan bandingkan letak membran dengan dinding sel pada skema.';
    };
  }

  function journal() {
    const p = o.get();
    o.open('Jurnal · ' + cellTitle, summary(p) + `<p>${p.matched.length}/4 bagian cocok dengan fungsinya.</p>` +
      (p.completed ? '<p>Kedua contoh memiliki membran dan inti sel. Dinding sel tumbuhan terletak di luar membran. Batas epitel pipi adalah membran sel.</p>' : ''));
  }

  return { mentor, notes, scope, model, journal };
}
