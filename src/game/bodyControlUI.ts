import type { PlaceId } from '../data/content';
import {
  anatomy, anatomyIds, bodyControlIds, bodyLessons, nerveChoices, nerveParts, nervePath, thermalConditions, thermalIds,
  type AnatomyDiagram, type AnatomyId, type BodyControlId, type ThermalId,
} from '../data/bodyControlContent';
import {
  bodyEvidenceCount, bodyEvidenceTotal, thermalPhaseMinutes, thermalReading, type BodyControlEvent, type BodyControlProgress,
} from './bodyControlMission';

interface Context {
  classEpisode?(): BodyControlId | undefined;
  get(): BodyControlProgress;
  send(event: BodyControlEvent, place: PlaceId): string;
  open(title: string, html: string): void;
  navigate(id: PlaceId): void;
}

const bench = 'bodyControlBench';
const btn = (id: string, label: string, primary = false, disabled = false) =>
  `<button id="m15-${id}" class="${primary ? 'primary' : 'secondary'}" type="button" ${disabled ? 'disabled' : ''}>${label}</button>`;
const form = (id: string, prompt: string, choices: readonly (readonly [string, string])[], label: string) =>
  `<form class="m15-form" id="m15-${id}"><fieldset><legend>${prompt}</legend>
    ${choices.map(([value, text]) => `<label class="m15-option"><input type="radio" name="answer" value="${value}" required><span>${text}</span></label>`).join('')}
    </fieldset><button class="primary">${label}</button></form>`;

const diagram = {
  male: {
    title: 'Sistem reproduksi laki-laki · bagian yang diamati',
    body: `<path d="M153 158 Q130 152 140 128 Q145 113 145 100 L145 54 Q146 25 177 23 Q196 23 212 46" fill="none" stroke="#826044" stroke-width="8" stroke-linecap="round"/>
      <ellipse cx="168" cy="138" rx="23" ry="28" fill="#9bc3bd" stroke="#366164" stroke-width="2"/>
      <path d="M153 158 C133 151 134 125 148 113" fill="none" stroke="#666198" stroke-width="7" stroke-linecap="round"/>`,
    markers: [
      ['testis', 'M166 143 L128 169 H24', 24, 165],
      ['epididymis', 'M141 132 L112 118 H24', 24, 113],
      ['vas', 'M147 54 L103 46 H24', 24, 42],
    ],
  },
  female: {
    title: 'Sistem reproduksi perempuan · bagian yang diamati',
    body: `<path d="M85 77 Q100 45 129 66 Q181 96 233 66 Q262 45 277 77" fill="none" stroke="#826044" stroke-width="9" stroke-linecap="round"/>
      <ellipse cx="88" cy="88" rx="22" ry="13" fill="#9bc3bd" stroke="#366164" stroke-width="2"/>
      <ellipse cx="274" cy="88" rx="22" ry="13" fill="#9bc3bd" stroke="#366164" stroke-width="2"/>
      <path d="M131 66 Q181 84 231 66 Q227 106 204 120 Q192 130 190 162 H172 Q170 130 158 120 Q135 106 131 66Z"
        fill="#d7acc0" stroke="#76556f" stroke-width="2"/>`,
    markers: [
      ['ovary', 'M86 89 L61 116 H24', 24, 132],
      ['tube', 'M111 57 L89 35 H24', 24, 31],
      ['uterus', 'M181 103 L232 120 H341', 248, 137],
    ],
  },
} as const;

function anatomyGraphic(which: AnatomyDiagram) {
  const { title, body, markers } = diagram[which];
  return `<svg class="m15-anatomy" viewBox="0 0 365 182" role="img" aria-label="${title}. ${markers.map(([id]) => anatomy[id].label).join(', ')}.">
    <rect x="1" y="1" width="363" height="180" rx="12" fill="#f1f6f1" stroke="#b9ccc5"/>
    ${body}
    ${markers.map(([id, path, x, y]) => `<path d="${path}" stroke="#3b5357" fill="none" stroke-width="1.3"/>
      <text x="${x}" y="${y}">${anatomy[id].marker} · ${anatomy[id].label}</text>`).join('')}
    </svg>`;
}

const anatomyChoices = ['vas', 'uterus', 'testis', 'tube', 'epididymis', 'ovary'] as const;
const formatCore = (tenths: number) => (tenths / 10).toFixed(1).replace('.', ',') + ' °C';

function readingTable(condition: ThermalId, phase: 0 | 1 | 2) {
  const { label, ambientC } = thermalConditions[condition];
  const phases = ([0, 1, 2] as const).slice(0, phase + 1);
  return `<table class="m15-table" aria-label="Pembacaan ${label}">
    <caption>${label} · suhu udara ${ambientC} °C</caption>
    <thead><tr><th scope="col">Menit</th><th scope="col">Suhu inti</th><th scope="col">Respons model</th></tr></thead>
    <tbody>${phases.map(step => {
      const reading = thermalReading(condition, step);
      return `<tr><th scope="row">${reading.minutes}</th><td>${formatCore(reading.coreTenths)}</td><td>${reading.response}</td></tr>`;
    }).join('')}</tbody>
    </table>`;
}

function thermalSummary(p: BodyControlProgress) {
  const recorded = thermalIds.filter(id => p.thermal.records[id] !== undefined);
  if (!recorded.length) return '';
  return `<table class="m15-table" aria-label="Perbandingan suhu inti">
    <caption>Catatan suhu inti · data fiktif</caption>
    <thead><tr><th scope="col">Udara</th><th scope="col">Awal</th><th scope="col">5 menit</th><th scope="col">10 menit</th></tr></thead>
    <tbody>${recorded.map(id => `<tr><th scope="row">${thermalConditions[id].ambientC} °C</th>${
      ([0, 1, 2] as const).map(phase => `<td>${formatCore(thermalReading(id, phase).coreTenths)}</td>`).join('')
    }</tr>`).join('')}</tbody></table>`;
}

function nerveList(p: BodyControlProgress) {
  return `<ol class="m15-route">${nervePath.slice(0, p.nerve.steps).map(id => {
    const part = nerveParts[id];
    return `<li><strong>${part.label}</strong> · ${part.role}</li>`;
  }).join('')}</ol>`;
}

export function createBodyControlUI(ctx: Context) {
  let assisted = false;
  let active: BodyControlId | null = null;
  let shownDiagram: AnatomyDiagram = 'male';
  let chosenPart: AnatomyId | null = null;

  const element = <T extends HTMLElement = HTMLElement>(id: string) => document.querySelector<T>('#m15-' + id);
  function click(id: string, action: () => void) {
    const el = element<HTMLButtonElement>(id);
    if (el) el.onclick = action;
  }
  function submit(id: string, action: (choice: string) => void) {
    const el = element<HTMLFormElement>(id);
    if (el) el.onsubmit = event => {
      event.preventDefault();
      action(String(new FormData(el).get('answer')));
    };
  }
  function show(title: string, html: string) {
    ctx.open(title, `<div id="m15-panel" class="m15-panel${assisted ? ' m15-assist' : ''}">
      ${html}<p id="m15-feedback" class="lab-message" role="status"></p></div>`);
    const aid = element<HTMLInputElement>('assist');
    if (aid) aid.onchange = () => {
      assisted = aid.checked;
      element('panel')?.classList.toggle('m15-assist', assisted);
    };
  }
  function aidControl() {
    return `<label class="check-label m15-touch"><input type="checkbox" id="m15-assist" ${assisted ? 'checked' : ''}> Perbesar kontrol sentuh</label>`;
  }
  function apply(event: BodyControlEvent, render: () => void, place: PlaceId = bench, nextFocus?: string) {
    const p = ctx.get();
    const focused = document.activeElement?.id;
    const panel = document.querySelector('#panel');
    const scroll = panel?.scrollTop ?? 0;
    const message = ctx.send(event, place);
    if (p !== ctx.get()) {
      render();
      if (panel) panel.scrollTop = event.type === 'explain' ? 0 : scroll;
      const restored = nextFocus ? element(nextFocus) : focused ? document.getElementById(focused) : null;
      const next = restored instanceof HTMLFormElement ? restored.querySelector<HTMLElement>('input') : restored;
      if (next && !next.matches(':disabled')) next.focus({ preventScroll: !nextFocus });
    }
    element('feedback')!.textContent = message;
  }
  function mentor() {
    show('Bu Ratri · Pusat Kendali Tubuh', `<h3>Pengantar guru</h3>
      <p>Bab IPA kelas IX memuat tiga episode yang dapat dipilih dalam urutan bebas. Gunakan diagram dan angka fiktif yang tersedia di meja. Pembahasan reproduksi berfokus pada struktur dan fungsi dengan istilah ilmiah.</p>
      <p>Diskusikan hasil model. Data tubuh dan pengalaman pribadi siswa tidak diperlukan.</p>
      ${ctx.get().accepted ? btn('go', 'Menuju meja simulasi', true) : btn('accept', 'Catat pengantar guru', true)}`);
    click('accept', () => apply({ type: 'accept' }, mentor, 'ratri', 'go'));
    click('go', () => ctx.navigate(bench));
  }
  function menu() {
    active = null;
    const p = ctx.get();
    if (!p.accepted) {
      show('Meja Simulasi Pusat Kendali Tubuh', '<p>Mulai dari pengantar guru bersama Bu Ratri.</p>' + btn('mentor', 'Temui Bu Ratri', true));
      click('mentor', () => ctx.navigate('ratri'));
      return;
    }
    const entries = bodyControlIds.filter(id => !ctx.classEpisode?.() || id === ctx.classEpisode?.()).map(id => {
      const status = p.explained.includes(id) ? 'Tuntas' : p.read.includes(id)
        ? `${bodyEvidenceCount(p, id)}/${bodyEvidenceTotal[id]} bukti` : 'Belum mulai';
      return btn(id, `E${bodyControlIds.indexOf(id) + 1} · ${bodyLessons[id].title}<small>${status}</small>`);
    });
    show('Meja Simulasi Pusat Kendali Tubuh',
      (p.completed ? '<div class="success-banner">M15 selesai · 100 XP dan 100 Koin Sains</div>' : `<p>${p.explained.length}/3 episode tuntas.</p>`) +
      aidControl() + `<div class="m15-episodes">${entries.join('')}</div>` + btn('journal', 'Buka Jurnal M15'));
    for (const id of bodyControlIds) click(id, () => episode(id));
    click('journal', journal);
  }
  function nerveModel(p: BodyControlProgress) {
    const outcome = p.nerve.steps === nervePath.length;
    return `<div class="m15-box">
      <p class="m15-status"><span class="m15-lamp${p.nerve.lamp ? ' lit' : ''}" aria-hidden="true"></span> Lampu virtual ${p.nerve.lamp ? 'menyala' : 'padam'}</p>
      ${p.nerve.steps ? nerveList(p) : ''}
      ${outcome ? '<p id="m15-response"><strong>Respons teramati</strong> · Jari model menekan tombol.</p>'
        : p.nerve.lamp ? '<p id="m15-choose-nerve">Pilih bagian berikutnya pada jalur.</p><div class="m15-actions">' +
          nerveChoices.map(id => btn(id, nerveParts[id].label, false, nervePath.slice(0, p.nerve.steps).includes(id))).join('') + '</div>'
        : btn('lamp', 'Nyalakan lampu model', true)}
      </div>`;
  }
  function anatomyModel(p: BodyControlProgress) {
    const visible = anatomyIds.filter(id => anatomy[id].diagram === shownDiagram);
    const roles = anatomyChoices.filter(id => anatomy[id].diagram === shownDiagram).map(id => [id, anatomy[id].role] as const);
    return `<div class="m15-actions" aria-label="Pilih diagram" role="group">
      <button type="button" class="secondary" id="m15-male" aria-pressed="${shownDiagram === 'male'}">Laki-laki</button>
      <button type="button" class="secondary" id="m15-female" aria-pressed="${shownDiagram === 'female'}">Perempuan</button></div>
      ${anatomyGraphic(shownDiagram)}
      <div class="m15-actions" aria-label="Pilih label struktur pada diagram" role="group">
      ${visible.map(id => `<button type="button" class="secondary" id="m15-${id}" aria-pressed="${chosenPart === id}">
        ${anatomy[id].marker} · ${anatomy[id].label}${p.anatomy.includes(id) ? ' ✓' : ''}</button>`).join('')}</div>
      ${chosenPart ? (p.anatomy.includes(chosenPart) ? `<p>${anatomy[chosenPart].label} · ${anatomy[chosenPart].role}.</p>`
        : form('match', `Fungsi ${anatomy[chosenPart].label.toLowerCase()}`, roles, 'Catat pasangan')) : ''}`;
  }
  function thermalModel(p: BodyControlProgress) {
    const { trial, records } = p.thermal;
    return `<p>Setiap uji dimulai dari 37,0 °C. Suhu udara tetap selama satu uji.</p>
      <div class="m15-actions" role="group" aria-label="Atur suhu udara model">
      ${thermalIds.map(id => {
        const t = thermalConditions[id];
        return btn(id, `${t.label} · ${t.ambientC} °C${records[id] ? ' ✓' : ''}`, false, !!records[id] || trial?.condition === id);
      }).join('')}</div>
      ${trial ? `<div class="m15-box">${readingTable(trial.condition, trial.phase)}
        <div class="m15-actions">${trial.phase !== 2 ? btn('advance', `Majukan ${thermalPhaseMinutes} menit`, true) : btn('record', 'Catat pembacaan', true)}
        ${btn('retry', 'Ulangi kondisi ini')}</div></div>` : ''}
      ${thermalSummary(p)}`;
  }
  function episode(id: BodyControlId) {
    active = id;
    const p = ctx.get();
    const definition = bodyLessons[id];
    const read = p.read.includes(id);
    const done = p.explained.includes(id);
    const count = bodyEvidenceCount(p, id);
    const complete = count === bodyEvidenceTotal[id];
    const model = id === 'M15-E1' ? nerveModel : id === 'M15-E2' ? anatomyModel : thermalModel;
    show(`${id} · ${definition.title}`,
      `<p>${definition.instruction}</p>${aidControl()}<details ${read ? '' : 'open'}><summary>Catatan model</summary><p>${definition.notes}</p></details>
      ${!read ? btn('read', 'Catat bacaan model', true) : `<p id="m15-evidence">${count}/${bodyEvidenceTotal[id]} bukti</p>` + model(p)}
      ${done ? `<div id="m15-done" class="success-banner" role="status">${p.completed ? 'Bab M15 selesai' : 'Episode tuntas'} · Bukti tersimpan</div>`
        : complete ? form('explain', 'Pilih penjelasan berdasarkan bukti model', definition.choices, 'Simpan penjelasan') : ''}
      <div class="m15-actions">${btn('menu', 'Semua episode')}${done ? btn('journal', 'Buka Jurnal M15', true) : ''}</div>`);
    const rerender = () => episode(id);
    const send = (event: BodyControlEvent, focus?: string) => apply(event, rerender, bench, focus);
    click('menu', menu);
    click('journal', journal);
    if (id === 'M15-E2') {
      for (const side of ['male', 'female'] as const) click(side, () => {
        shownDiagram = side;
        chosenPart = null;
        rerender();
        element(side)?.focus();
      });
      for (const part of anatomyIds) click(part, () => {
        chosenPart = part;
        rerender();
        (element('match')?.querySelector('input') ?? element(part))?.focus();
      });
      const part = chosenPart;
      if (part) submit('match', role => send({ type: 'anatomy', part, role: role as AnatomyId }, part));
    }
    if (done) return;
    click('read', () => send({ type: 'read', episode: id }, id === 'M15-E1' ? 'lamp' : id === 'M15-E2' ? shownDiagram : 'neutral'));
    submit('explain', answer => send({ type: 'explain', episode: id, answer },
      p.explained.length === bodyControlIds.length - 1 ? 'journal' : 'menu'));
    if (id === 'M15-E1') {
      click('lamp', () => send({ type: 'stimulate' }, nerveChoices[0]));
      for (const part of nerveChoices) click(part, () => send({ type: 'neuron', part, step: p.nerve.steps },
        p.nerve.steps < nervePath.length - 1 ? nerveChoices.find(next => next !== part && !nervePath.slice(0, p.nerve.steps).includes(next)) : 'explain'));
    }
    if (id === 'M15-E3') {
      const { trial, serial } = p.thermal;
      const start = (condition: ThermalId) => send({ type: 'thermalStart', condition, serial }, 'advance');
      for (const condition of thermalIds) click(condition, () => start(condition));
      if (trial) {
        click('retry', () => start(trial.condition));
        click('advance', () => send({ type: 'thermalStep', id: trial.id, phase: trial.phase }, trial.phase === 1 ? 'record' : 'advance'));
        click('record', () => send({ type: 'thermalRecord', id: trial.id }, thermalIds.find(next => next !== trial.condition && !p.thermal.records[next]) ?? 'explain'));
      }
    }
  }
  function journal() {
    const p = ctx.get();
    const details = bodyControlIds.filter(id => !ctx.classEpisode?.() || id === ctx.classEpisode?.()).map(id => {
      const suffix = p.explained.includes(id) ? 'Tuntas' : `${bodyEvidenceCount(p, id)}/${bodyEvidenceTotal[id]} bukti`;
      const evidence = id === 'M15-E1' ? (p.nerve.steps ? nerveList(p) : '') : id === 'M15-E2'
        ? (p.anatomy.length ? '<ul>' + p.anatomy.map(part => `<li>${anatomy[part].label} · ${anatomy[part].role}.</li>`).join('') + '</ul>' : '')
        : thermalIds.filter(condition => p.thermal.records[condition]).map(condition => readingTable(condition, 2)).join('');
      const lesson = bodyLessons[id];
      const explanation = p.explained.includes(id) ? lesson.choices.find(([option]) => option === lesson.answer)?.[1] : null;
      return `<details><summary>${id} · ${lesson.title} · ${suffix}</summary>
        ${evidence || '<p>Belum ada bukti tercatat.</p>'}${explanation ? `<p>${explanation}</p>` : ''}</details>`;
    });
    show('Jurnal · Pusat Kendali Tubuh', (p.completed ? '<div class="success-banner">M15 selesai · 100 XP dan 100 Koin Sains</div>'
      : `<p>${p.explained.length}/3 episode tuntas.</p>`) + details.join('') + btn('go', 'Menuju meja simulasi'));
    click('go', () => ctx.navigate(bench));
  }
  return { mentor, station: () => { const id = ctx.classEpisode?.() ?? active; if (id) episode(id); else menu(); }, journal };
}
