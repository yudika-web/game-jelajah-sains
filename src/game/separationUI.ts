import { experimentDetail } from './experimentDetail';
import {
  particleIds, particleKinds, particleSamples, separationMethodIds, separationMethods, separationSampleIds,
  separationSamples, type ParticleId, type ParticleKind, type SeparationSample,
} from '../data/separationContent';
import { particlesReady, reachesSeparationGoal, separationCount, turbidityIndex,
  type SeparationEvent, type SeparationProgress, type SeparationRun } from './separationMission';
import type { PlaceId } from '../data/content';

interface Context {
  get(): SeparationProgress;
  send(event: SeparationEvent, place?: PlaceId): string;
  open(title: string, html: string): void;
  navigate(id: PlaceId): void;
}

const button = (id: string, label: string, disabled = false, primary = false) =>
  `<button id="m12-${id}" class="${primary ? 'primary' : 'secondary'}" ${disabled ? 'disabled' : ''}>${label}</button>`;
const option = (id: string, label: string, chosen: boolean) =>
  `<button id="m12-${id}" class="secondary" aria-pressed="${chosen}">${label}</button>`;

const atoms = { H: '#e2edfa', O: '#f7c1a4', He: '#ead6f6' };
function atom(x: number, y: number, type: keyof typeof atoms, r = 12) {
  return `<circle cx="${x}" cy="${y}" r="${r}" stroke="#3d555e" fill="${atoms[type]}"/><text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central">${type}</text>`;
}

function particleDiagram(id: ParticleId) {
  const { molecules, name } = particleSamples[id];
  const cards = molecules.map((molecule, index) => {
    const x = 72 + index * 112;
    const y = index % 2 === 0 ? 52 : 76;
    if (molecule === 'He') return atom(x, y, 'He', 17);
    if (molecule === 'O₂') {
      return `<path d="M${x - 16} ${y} h32" stroke="#3d555e" stroke-width="4"/>${atom(x - 16, y, 'O', 15)}${atom(x + 16, y, 'O', 15)}`;
    }
    return `<path d="M${x - 26} ${y + 15} L${x} ${y - 12} L${x + 26} ${y + 15}" fill="none" stroke="#3d555e" stroke-width="4"/>
      ${atom(x - 26, y + 15, 'H')}${atom(x, y - 12, 'O', 16)}${atom(x + 26, y + 15, 'H')}`;
  });
  return `<svg class="separation-diagram" viewBox="0 0 370 125" role="img" aria-label="${name}. Urutan partikel ${molecules.join(', ')}.">
    <rect x="1" y="1" width="368" height="123" rx="12" fill="#edf4f4" stroke="#8bb0b3"/>${cards.join('')}
    </svg><p>Partikel dalam gambar: <strong>${molecules.join(' · ')}</strong></p>`;
}

function resultTable(run: SeparationRun) {
  const source = separationSamples[run.sample];
  const r = run.reading;
  const turbidity = r.waterG > 0 ? String(turbidityIndex(r.suspendedSandG)) : 'Cairan habis';
  return `<table class="separation-table" aria-label="Data ${source.name}">
    <caption>${source.name} · ${separationMethods[run.method]}</caption>
    <thead><tr><th scope="col">Ukuran</th><th scope="col">Awal</th><th scope="col">Akhir</th></tr></thead>
    <tbody>
      <tr><th scope="row">Air pada bagian cair</th><td>${source.waterG} g</td><td>${r.waterG} g</td></tr>
      <tr><th scope="row">Pasir tersuspensi</th><td>${source.sandG} g</td><td>${r.suspendedSandG} g</td></tr>
      <tr><th scope="row">Garam terlarut pada bagian cair</th><td>${source.saltG} g</td><td>${r.dissolvedSaltG} g</td></tr>
      <tr><th scope="row">Pasir pada bagian padat</th><td>0 g</td><td>${r.collectedSandG} g</td></tr>
      <tr><th scope="row">Garam pada bagian padat</th><td>0 g</td><td>${r.solidSaltG} g</td></tr>
      <tr><th scope="row">Air yang berpindah sebagai uap</th><td>0 g</td><td>${r.vaporG} g</td></tr>
      <tr><th scope="row">Indeks kekeruhan model (0–100)</th><td>${turbidityIndex(source.sandG)}</td><td>${turbidity}</td></tr>
    </tbody></table>`;
}

function explainRun({ sample, method, reading }: SeparationRun) {
  const { collectedSandG, solidSaltG, vaporG, dissolvedSaltG } = reading;
  if (method === 'evaporate') {
    const residue = collectedSandG
      ? `Wadah menyisakan campuran ${solidSaltG} g garam padat dan ${collectedSandG} g pasir.`
      : `Wadah menyisakan ${solidSaltG} g garam padat.`;
    return `${residue} Sebanyak ${vaporG} g air berpindah ke udara sebagai uap.`;
  }
  const sand = collectedSandG
    ? (method === 'filter' ? `Saringan menahan ${collectedSandG} g pasir.` : `${collectedSandG} g pasir mengendap. Cairan di atasnya dituang ke wadah lain.`)
    : 'Sampel ini hanya berisi larutan garam tanpa pasir.';
  const liquid = method === 'filter' ? 'Filtrat (cairan yang lolos dari saringan)' : 'Bagian cair';
  const note = sample === 'saltwater' ? ' Garam padat belum diperoleh.' : '';
  return `${sand} ${liquid} masih mengandung ${dissolvedSaltG} g garam terlarut.${note}`;
}

const limits = 'Indeks kekeruhan pada sampel ini mengikuti banyaknya pasir tersuspensi. Kelayakan minum di luar lingkup model.';

export function createSeparationUI(ctx: Context) {
  const byId = <T extends HTMLElement = HTMLElement>(id: string) => document.querySelector<T>('#m12-' + id);
  function on(id: string, action: () => void) {
    const el = byId<HTMLButtonElement>(id);
    if (el) el.onclick = action;
  }
  function show(title: string, html: string) {
    ctx.open(title, `<div class="separation-panel">${experimentDetail(title)}${html}<p id="m12-feedback" class="lab-message" role="status"></p></div>`);
  }
  function apply(event: SeparationEvent, render: () => void, place?: PlaceId, nextFocus?: string) {
    const before = ctx.get();
    const focus = document.activeElement?.id;
    const panel = document.querySelector('#panel');
    const scroll = panel?.scrollTop ?? 0;
    const message = ctx.send(event, place);
    if (before !== ctx.get()) {
      render();
      if (panel) panel.scrollTop = event.type === 'finish' ? 0 : scroll;
      const previous = focus ? document.getElementById(focus) : null;
      if (nextFocus) byId(nextFocus)?.focus();
      else if (previous && !previous.matches(':disabled')) previous.focus({ preventScroll: true });
    }
    byId('feedback')!.textContent = message;
  }
  function mentor() {
    const p = ctx.get();
    show('Kak Bima · Air untuk Laboratorium',
      '<p>Laboratorium butuh dua hasil. Pisahkan pasir sambil mengumpulkan cairannya, lalu peroleh garam padat dari sampel larutan. Gunakan model partikel untuk memahami apa yang akan dipisahkan.</p>' +
      (p.accepted ? button('go-book', 'Menuju Buku Materi dan Campuran', false, true) : button('accept', 'Terima tugas M12', false, true)));
    on('accept', () => apply({ type: 'accept' }, mentor, 'bima', 'go-book'));
    on('go-book', () => ctx.navigate('separationBook'));
  }
  function book() {
    const p = ctx.get();
    show('Buku Materi dan Campuran', `<dl class="separation-definitions">
      <dt>Unsur</dt><dd>Terdiri dari satu jenis atom. Atom sejenis dapat berdiri sendiri atau bergabung dalam satu molekul.</dd>
      <dt>Senyawa</dt><dd>Mengandung dua atau lebih jenis atom yang terikat dalam perbandingan tetap.</dd>
      <dt>Campuran</dt><dd>Mengandung dua atau lebih zat. Komponennya dapat dipisahkan berdasarkan sifat fisik, misalnya ukuran partikel atau perubahan wujud.</dd>
      <dt>Pengendapan</dt><dd>Butir pasir kasar turun karena gravitasi. Cairan di atas endapan bisa dituang ke wadah lain.</dd>
      <dt>Filtrasi</dt><dd>Pori saringan menahan butir pasir. Air dan garam terlarut melewati saringan biasa.</dd>
      <dt>Penguapan</dt><dd>Air berubah wujud dan berpindah sebagai uap. Garam terlarut yang tertinggal membentuk padatan pada kondisi model.</dd>
      </dl>${!p.accepted ? button('go-mentor', 'Temui Kak Bima') : p.read
        ? button('go-particles', 'Menuju Meja Model Partikel', false, true) : button('read', 'Catat bacaan', false, true)}`);
    on('go-mentor', () => ctx.navigate('bima'));
    on('read', () => apply({ type: 'read' }, book, 'separationBook', 'go-particles'));
    on('go-particles', () => ctx.navigate('particleBench'));
  }
  function setupRoute(p: SeparationProgress) {
    if (p.read) return button('go-particles', 'Menuju Meja Model Partikel', false, true);
    if (p.accepted) return button('go-book', 'Menuju Buku Materi dan Campuran', false, true);
    return button('go-mentor', 'Temui Kak Bima', false, true);
  }
  function bindRoutes() {
    on('go-mentor', () => ctx.navigate('bima'));
    on('go-book', () => ctx.navigate('separationBook'));
    on('go-particles', () => ctx.navigate('particleBench'));
    on('go-bench', () => ctx.navigate('separationBench'));
  }
  function particles(selected?: ParticleId) {
    const p = ctx.get();
    if (!p.read) {
      show('Meja Model Partikel', '<p>Terima tugas dan catat bacaan untuk membuka meja model.</p>' + setupRoute(p));
      bindRoutes();
      return;
    }
    const active = selected ?? particleIds.find(id => !p.classified.includes(id)) ?? particleIds[0];
    const sample = particleSamples[active];
    const tabs = particleIds.map(id => option('particle-' + id, particleSamples[id].name + (p.classified.includes(id) ? ' ✓' : ''), active === id));
    const classified = p.classified.includes(active);
    show('Meja Model Partikel', `<p>Model partikel · ${p.classified.length}/${particleIds.length} dikelompokkan. Amati jenis atom dan susunannya.</p>
      <div class="separation-controls" role="group" aria-label="Pilih model">${tabs.join('')}</div>
      <section class="separation-card"><h3>${sample.name}</h3>${particleDiagram(active)}
      ${classified ? `<p><strong>${particleKinds[sample.kind]} · Tercatat</strong></p>` :
        `<div class="separation-controls" role="group" aria-label="Tentukan kelompok">${Object.entries(particleKinds).map(([id, label]) => button('class-' + id, label)).join('')}</div>`}
      </section>${particlesReady(p) ? button('go-bench', 'Menuju Stasiun Pemisahan', false, true) : ''}`);
    for (const id of particleIds) on('particle-' + id, () => {
      particles(id);
      byId('particle-' + id)?.focus();
    });
    for (const kind of Object.keys(particleKinds) as ParticleKind[]) {
      on('class-' + kind, () => apply({ type: 'classify', particle: active, kind }, () => particles(active), 'particleBench', 'particle-' + active));
    }
    bindRoutes();
  }
  function bench() {
    const p = ctx.get();
    if (!particlesReady(p)) {
      show('Stasiun Pemisahan Campuran', '<p>Alat virtual tersedia gratis. Kelompokkan keempat model partikel untuk memulai uji.</p>' + setupRoute(p));
      bindRoutes();
      return;
    }
    const sample = p.sample ? separationSamples[p.sample] : null;
    const trial = p.trial;
    const locked = p.completed;
    const samples = separationSampleIds.map(id => option('sample-' + id, separationSamples[id].name + (p.records[id] ? ' ✓' : ''), p.sample === id));
    const methods = separationMethodIds.map(id => option('method-' + id, separationMethods[id], p.method === id));
    const setup = `<fieldset class="separation-field"><legend>Sampel</legend><div class="separation-controls">${samples.join('')}</div></fieldset>
      ${sample ? `<section class="separation-card"><p><strong>Tujuan</strong> · ${sample.goal}</p>
        <p>${sample.waterG} g air · ${sample.sandG} g pasir tersuspensi · ${sample.saltG} g garam terlarut</p></section>
        <fieldset class="separation-field"><legend>Metode</legend><div class="separation-controls">${methods.join('')}</div></fieldset>` : '<p>Pilih sampel untuk melihat komponen dan tujuannya.</p>'}`;
    const reading = trial ? `<section class="separation-result" aria-label="Hasil uji aktif">
      <strong>${reachesSeparationGoal(trial.sample, trial.reading) ? 'Tujuan tercapai' : 'Tujuan belum tercapai'}</strong>
      <p id="m12-observation">${explainRun(trial)}</p>${resultTable(trial)}
      <div class="separation-controls">
      ${button('record', p.records[trial.sample]?.id === trial.id ? '✓ Hasil tercatat' : 'Catat hasil', p.records[trial.sample]?.id === trial.id, true)}
      ${button('reset', 'Siapkan sampel baru')}
      </div></section>` : button('run', 'Jalankan uji', !p.sample || !p.method, true);
    show('Stasiun Pemisahan Campuran', `<p>Model simulasi · ${separationCount(p)}/2 hasil tercatat.</p>
      ${locked ? '<p>M12 selesai. Pengukuran tersedia di Jurnal.</p>' : setup + reading}
      <p>${limits}</p>${separationCount(p) === 2 ? button('journal', 'Buka Jurnal M12', false, true) : ''}`);
    for (const id of separationSampleIds) on('sample-' + id, () => apply({ type: 'sample', sample: id }, bench, 'separationBench'));
    for (const id of separationMethodIds) on('method-' + id, () => apply({ type: 'method', method: id }, bench, 'separationBench'));
    if (p.sample && p.method) {
      const { sample, method, serial } = p;
      on('run', () => apply({ type: 'run', sample, method, serial }, bench, 'separationBench', 'record'));
    }
    if (trial) {
      on('record', () => apply({ type: 'record', id: trial.id }, bench, 'separationBench', 'reset'));
      on('reset', () => apply({ type: 'reset', id: trial.id }, bench, 'separationBench', 'run'));
    }
    on('journal', journal);
  }
  function journal() {
    const p = ctx.get();
    const data = separationSampleIds.map(id => {
      const run = p.records[id];
      return run ? `<section class="separation-result"><p>${explainRun(run)}</p>${resultTable(run)}</section>`
        : `<p>${separationSamples[id].name} · hasil belum tercatat</p>`;
    }).join('');
    const form = `<form id="m12-conclusion" class="form-grid">
      <label>Apa yang terjadi pada sampel pertama?
        <select name="clarify" required><option value="">Pilih penjelasan</option><option value="removed">Pasir dan garam pindah ke bagian padat.</option><option value="dissolved">Pasir berpindah ke bagian padat dan garam masih terlarut.</option></select>
      </label>
      <label>Mengapa garam padat diperoleh dari sampel kedua?
        <select name="recover" required><option value="">Pilih penjelasan</option><option value="vapor">Air menguap dan garam tertinggal dalam wadah.</option><option value="together">Garam menguap bersama air.</option></select>
      </label>
      <label>Apa arti indeks kekeruhan 0 pada hasil pertama?
        <select name="indicator" required><option value="">Pilih penjelasan</option><option value="pure">Cairan sudah murni karena terlihat jernih.</option><option value="model">Pasir tersuspensi habis pada model. Garam terlarut masih terukur.</option></select>
      </label>
      ${button('finish', 'Simpan kesimpulan', false, true)}</form>`;
    const success = '<div class="success-banner">✓ M12 selesai · 100 XP dan 100 Koin Sains</div><p>Pemisahan pertama memindahkan pasir dari cairan yang masih bergaram. Penguapan pada sampel kedua memindahkan air menjadi uap dan meninggalkan garam padat.</p>';
    show('Jurnal · Air untuk Laboratorium', `<p>${p.classified.length}/${particleIds.length} model partikel dikelompokkan · ${separationCount(p)}/2 hasil pemisahan.</p>` +
      (p.completed ? success : '') + data + `<p>${limits}</p>` +
      (p.completed ? '' : separationCount(p) === 2 ? form : button('go-bench', 'Menuju Stasiun Pemisahan')));
    bindRoutes();
    const el = byId<HTMLFormElement>('conclusion');
    if (el) el.onsubmit = e => {
      e.preventDefault();
      const data = new FormData(el);
      const answer = { clarify: String(data.get('clarify')), recover: String(data.get('recover')), indicator: String(data.get('indicator')) };
      apply({ type: 'finish', answer }, journal);
    };
  }
  return { mentor, book, particles, bench, journal };
}
