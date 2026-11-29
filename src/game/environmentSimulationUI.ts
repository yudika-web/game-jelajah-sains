import {
  displayEnvironmentValue, environmentIds, environmentLimit, environmentScenarios,
  type EnvironmentId, type EnvironmentOrigin,
} from '../data/environmentScenarios';
import { previewEnvironment, storedValue, type EnvironmentEvent, type EnvironmentProgress, type EnvironmentRun, type EnvironmentTick } from './environmentSimulation';

interface Options {
  get(): EnvironmentProgress;
  send(event: EnvironmentEvent): Promise<string>;
  open(title: string, html: string): void;
}

const number = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 3 });
const reading = (id: EnvironmentId, v: number) => `${number.format(displayEnvironmentValue(id, v))} ${environmentScenarios[id].unit}`;
const balanceReading = (id: EnvironmentId, v: number) => id === 'runoff' ? `${number.format(v / 1000)} L` : reading(id, v);
const btn = (id: string, label: string, primary = false, disabled = false) =>
  `<button type="button" id="environment-${id}" class="${primary ? 'primary' : 'secondary'}" ${disabled ? 'disabled' : ''}>${label}</button>`;

function meter(id: EnvironmentId, title: string, stored: number, role: string) {
  const { capacity } = environmentScenarios[id];
  const value = displayEnvironmentValue(id, stored);
  return `<div class="environment-reading"><p>${title}</p><strong data-environment-reading="${role}">${reading(id, stored)}</strong>
    <meter aria-label="${title}" min="0" max="${displayEnvironmentValue(id, capacity)}" value="${value}" aria-valuetext="${reading(id, stored)}"></meter></div>`;
}

function balance(id: EnvironmentId, tick: EnvironmentTick) {
  const detail = id === 'energySupply' ? ['Pasokan', 'Dilayani', 'Kebutuhan belum terpenuhi', 'Energi lebih']
    : id === 'runoff' ? ['Limpasan masuk', 'Keluar melalui saluran', 'Kapasitas saluran tersisa', 'Luapan']
    : ['Air masuk', 'Pemakaian dan penguapan', 'Kebutuhan air belum terpenuhi', 'Air melimpah'];
  return `<dl class="environment-balance">${[tick.input, tick.released, tick.unmet, tick.excess].map((v, i) =>
    `<div><dt>${detail[i]}</dt><dd>${balanceReading(id, v)}</dd></div>`).join('')}</dl>`;
}

function history(id: EnvironmentId, run: EnvironmentRun) {
  const def = environmentScenarios[id];
  return `<table class="environment-history" aria-label="Riwayat skenario">
    <caption>Catatan tersimpan</caption>
    <thead><tr><th scope="col">Menit virtual</th><th scope="col">Tindakan</th><th scope="col">${def.indicator}</th></tr></thead>
    <tbody><tr><th scope="row">0</th><td>Keadaan awal</td><td>${reading(id, run.initial)}</td></tr>
    ${run.history.map(tick => `<tr><th scope="row">${tick.minutes}</th><td>${tick.action === 'intervene' ? def.intervention : 'Tanpa perubahan'}</td><td>${reading(id, tick.stored)}</td></tr>`).join('')}
    </tbody></table>`;
}

export function createEnvironmentUI(ctx: Options) {
  const node = <T extends HTMLElement = HTMLElement>(id: string) => document.querySelector<T>('#environment-' + id);
  function click(id: string, action: () => void) {
    const button = node<HTMLButtonElement>(id);
    if (button) button.onclick = action;
  }
  function show(title: string, content: string) {
    ctx.open(title, `<div class="environment-panel">${content}<p id="environment-feedback" role="status" class="lab-message"></p></div>`);
  }
  async function apply(event: EnvironmentEvent, render: () => void) {
    const output = node('feedback');
    if (!output) return;
    const focus = document.activeElement?.id;
    const parent = output.parentElement!;
    const buttons = [...parent.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')];
    buttons.forEach(button => { button.disabled = true; });
    const before = ctx.get();
    const panel = document.querySelector<HTMLDialogElement>('#panel');
    const message = await ctx.send(event);
    if (!output.isConnected || !panel?.open) return;
    if (before !== ctx.get()) render();
    else buttons.forEach(button => { button.disabled = false; });
    node('feedback')!.textContent = message;
    const next = focus ? document.getElementById(focus) : null;
    if (next && !next.matches(':disabled')) next.focus({ preventScroll: true });
  }
  function menu() {
    const p = ctx.get();
    show('Pratinjau skenario kelas', '<p>Pilih simulasi. Setiap tindakan menggunakan satu interval virtual. Model tersedia dari pengaturan ini dan dari meja di wilayahnya.</p>' +
      `<div class="environment-menu">${environmentIds.map(id => {
        const run = p.runs[id];
        return btn(id, `${environmentScenarios[id].title}<small>${run ? run.history.length + ' interval tersimpan' : 'Keadaan awal tersedia'}</small>`);
      }).join('')}</div>`);
    for (const id of environmentIds) click(id, () => scenario(id, 'class'));
  }
  function scenario(id: EnvironmentId, origin: EnvironmentOrigin) {
    const def = environmentScenarios[id], state = ctx.get(), run = state.runs[id];
    const reset = () => void apply({ type: 'reset', id, revision: state.revision }, () => scenario(id, origin));
    const started = run ? run.origin === 'class' ? 'Pratinjau kelas' : 'Latihan dari misi aktif' : '';
    const status = `<p>Model simulasi · ${def.interval} menit virtual per interval${started ? ' · ' + started : ''}</p>`;
    if (!run) {
      show(def.title, status + `<p>${def.problem}</p><p>${def.description}</p><p>Keadaan awal · ${reading(id, def.initial)}.</p>` +
        btn('start', 'Mulai skenario', true) + btn('menu', 'Semua skenario'));
      click('start', () => void apply({ type: 'start', id, revision: state.revision, origin }, () => scenario(id, origin)));
      click('menu', menu);
      return;
    }
    const capped = run.history.length === environmentLimit;
    const last = run.history.at(-1);
    const base = previewEnvironment(id, run, 'baseline');
    const change = previewEnvironment(id, run, 'intervene');
    const tick = (action: 'baseline' | 'intervene') =>
      void apply({ type: 'tick', id, revision: state.revision, action }, () => scenario(id, origin));
    show(def.title, status + `<p>${def.problem}</p>` + meter(id, def.indicator + ' tersimpan', storedValue(id, run), 'current') +
      (capped ? `<p>${environmentLimit} interval tercatat. Atur ulang untuk mengulangi skenario.</p>` :
        `<section class="environment-box"><h3>Pratinjau · menit ke-${base.minutes}</h3><p>${def.description}</p>
        <div class="environment-preview">${meter(id, 'Tanpa perubahan', base.stored, 'baseline')}${meter(id, def.intervention, change.stored, 'intervention')}</div>
        <div class="environment-actions">${btn('keep', 'Tanpa perubahan & maju')}${btn('intervene', 'Terapkan tindakan & maju', true)}</div></section>`) +
      (last ? `<section class="environment-box"><h3>Neraca interval terakhir</h3>${balance(id, last)}</section>` : '') +
      history(id, run) + `<div class="environment-actions">${btn('reset', 'Atur ulang skenario')}${btn('menu', 'Semua skenario')}</div>`);
    click('keep', () => tick('baseline'));
    click('intervene', () => tick('intervene'));
    click('reset', () => {
      if (run.history.length > 0) {
        show('Atur ulang skenario', `<p>Hapus ${run.history.length} interval pada ${def.title.toLowerCase()} dan kembali ke keadaan awal?</p>` +
          btn('reset-confirm', 'Atur ulang', true) + btn('reset-cancel', 'Kembali'));
        click('reset-confirm', reset);
        click('reset-cancel', () => scenario(id, origin));
      } else reset();
    });
    click('menu', menu);
  }
  return { menu, scenario };
}
