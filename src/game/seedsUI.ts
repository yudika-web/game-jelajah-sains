import { experimentDetail } from './experimentDetail';
import type { PlaceId } from '../data/content';
import {
  comparatorIds, comparatorLabels, fermentationInterval, genotypes, seedsPerRound, seedsSteps,
  type Comparator, type Genotype, type SeedsEpisode,
} from '../data/seedsContent';
import { doughReading, hasParents, punnett, sampleOffspring, type SeedsEvent, type SeedsProgress } from './seedsMission';

interface Context {
  get(): SeedsProgress;
  send(event: SeedsEvent, place: PlaceId): string;
  open(title: string, html: string): void;
  navigate(id: PlaceId): void;
}

const stations = { seed: 'inheritanceBench', ferment: 'fermentationBench' } as const;
const titles = { seed: 'Meja Persilangan Benih', ferment: 'Meja Fermentasi Adonan' } as const;

const btn = (id: string, label: string, primary = false, disabled = false) =>
  `<button id="m19-${id}" type="button" class="${primary ? 'primary' : 'secondary'}" ${disabled ? 'disabled' : ''}>${label}</button>`;
type Choice = readonly [value: string | number, label: string];
function form(id: string, prompt: string, items: readonly Choice[], label: string) {
  return `<form id="m19-${id}" class="m19-form">
    <fieldset><legend>${prompt}</legend><div class="m19-choices">
    ${items.map(([value, text]) => `<label><input name="answer" type="radio" value="${value}" required><span>${text}</span></label>`).join('')}
    </div></fieldset><button class="primary">${label}</button></form>`;
}

function crossTable(parents: [Genotype, Genotype]) {
  const cells = punnett(parents);
  const [a, b] = parents;
  return `<table class="m19-table m19-punnett" aria-label="Kotak Punnett">
    <caption>Kotak Punnett · satu kotak mewakili 25%</caption>
    <thead><tr><th scope="col">A × B</th><th scope="col">${b[0]}</th><th scope="col">${b[1]}</th></tr></thead>
    <tbody>
      <tr><th scope="row">${a[0]}</th><td>${cells[0]}</td><td>${cells[1]}</td></tr>
      <tr><th scope="row">${a[1]}</th><td>${cells[2]}</td><td>${cells[3]}</td></tr>
    </tbody></table>`;
}

function seedEvidence(state: SeedsProgress['seed']) {
  const { parents, trial, prediction } = state;
  if (!hasParents(parents) || !trial || !trial.step) return '';
  const rounds = sampleOffspring(parents, trial.step);
  const count = rounds.flat().filter(g => g !== 'pp').length;
  const n = rounds.length * seedsPerRound;
  const percentage = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 }).format(count / n * 100);
  const last = rounds.at(-1)!;
  return `<section class="m19-box">
    <p><strong>Prediksi ungu ${prediction}%</strong> · ${parents.join(' × ')}</p>
    <table class="m19-table" aria-label="Hasil putaran benih">
      <caption>Hasil sampel · ${seedsPerRound} keturunan per putaran</caption>
      <thead><tr><th scope="col">Putaran</th><th scope="col">Ungu</th><th scope="col">Putih</th></tr></thead>
      <tbody>${rounds.map((row, i) => {
        const purple = row.filter(g => g !== 'pp').length;
        return `<tr><th scope="row">${i + 1}</th><td>${purple}</td><td>${row.length - purple}</td></tr>`;
      }).join('')}</tbody></table>
    <div class="m19-flowers" role="img" aria-label="Warna dalam putaran ${rounds.length}: ${last.map(g => g === 'pp' ? 'putih' : 'ungu').join(', ')}.">
      ${last.map(g => `<span class="${g === 'pp' ? 'pale' : 'purple'}" aria-hidden="true">${g === 'pp' ? 'Putih' : 'Ungu'}</span>`).join('')}
    </div>
    <p id="m19-sample"><strong>Sampel gabungan</strong> · ${count}/${n} ungu (${percentage}%).</p>
  </section>`;
}

function doughGraphic(label: string, volume: number, gas: number) {
  const rise = 22 + (volume - 100) * .56;
  const bubbles = gas ? '<g fill="#ffefcb" stroke="#a1733a"><circle cx="47" cy="55" r="3"/><circle cx="64" cy="60" r="4"/><circle cx="55" cy="46" r="3"/></g>' : '';
  return `<figure><svg viewBox="0 0 110 90" role="img" aria-label="${label}, volume ${volume} mililiter, gas ${gas} mililiter model">
    <path d="M30 20V71Q30 76 35 76H75Q80 76 80 71V20" fill="#edf5f3" stroke="#496d73" stroke-width="2"/>
    <path d="M31 74V${75 - rise}Q55 ${66 - rise} 79 ${75 - rise}V74Z" fill="#c99552"/>
    ${bubbles}</svg><figcaption><strong>${label}</strong> · ${volume} mL</figcaption></figure>`;
}

function fermentEvidence(state: SeedsProgress['ferment']) {
  if (!state.trial) return '';
  const { step } = state.trial;
  const reading = doughReading(step);
  return `<section class="m19-box">
    <p><strong>Pembanding</strong> · Adonan tanpa ragi, dengan porsi awal dan suhu yang sama.</p>
    <div class="m19-figures">${doughGraphic('Dengan ragi', reading.yeast.doughMl, reading.yeast.gasMl)}
      ${doughGraphic('Tanpa ragi', reading.control.doughMl, reading.control.gasMl)}</div>
    <table class="m19-table" aria-label="Indikator adonan dan gas">
      <caption>Volume adonan dan indikator gas · mL model</caption>
      <thead><tr><th scope="col">Menit virtual</th><th scope="col">Adonan + ragi</th><th scope="col">Adonan tanpa ragi</th><th scope="col">Gas + ragi</th><th scope="col">Gas tanpa ragi</th></tr></thead>
      <tbody>${Array.from({ length: step + 1 }, (_, i) => {
        const { minutes, yeast, control } = doughReading(i);
        return `<tr><th scope="row">${minutes}</th><td>${yeast.doughMl}</td><td>${control.doughMl}</td><td>${yeast.gasMl}</td><td>${control.gasMl}</td></tr>`;
      }).join('')}</tbody>
    </table>
  </section>`;
}

const questions: Record<SeedsEpisode, { prompt: string; choices: Choice[] }> = {
  seed: {
    prompt: 'Bagaimana hubungan peluang dan hasil sampel?',
    choices: [['exact', 'Setiap putaran harus sama persis dengan prediksi.'],
      ['sampling', 'Peluang berlaku pada setiap keturunan model. Proporsi pada sampel terbatas dapat berbeda.']],
  },
  ferment: {
    prompt: 'Mengapa indikator gas dan volume adonan berubah?',
    choices: [['yeastGas', 'Ragi memanfaatkan gula dan menghasilkan CO₂. Sebagian gas tertahan sehingga adonan mengembang.'],
      ['time', 'Waktu saja membuat kedua adonan menghasilkan gas dalam jumlah yang sama.']],
  },
};

export function createSeedsUI(ctx: Context) {
  const byId = <T extends HTMLElement = HTMLElement>(id: string) => document.querySelector<T>('#m19-' + id);
  function on(id: string, action: () => void) {
    const el = byId<HTMLButtonElement>(id);
    if (el) el.onclick = action;
  }
  function select(id: string, action: (value: string) => void) {
    const el = byId<HTMLSelectElement>(id);
    if (el) el.onchange = () => action(el.value);
  }
  function submit(id: string, action: (value: string) => void) {
    const el = byId<HTMLFormElement>(id);
    if (el) el.onsubmit = event => {
      event.preventDefault();
      action(String(new FormData(el).get('answer')));
    };
  }
  function show(title: string, content: string) {
    ctx.open(title, `<div class="m19-panel">${experimentDetail(title)}${content}<p id="m19-feedback" class="lab-message" role="status"></p></div>`);
  }
  function apply(event: SeedsEvent, render: () => void, place: PlaceId, nextFocus?: string) {
    const before = ctx.get();
    const focus = document.activeElement?.id;
    const panel = document.querySelector('#panel');
    const scroll = panel?.scrollTop ?? 0;
    const message = ctx.send(event, place);
    if (before !== ctx.get()) {
      render();
      if (panel) panel.scrollTop = event.type === 'finish' ? 0 : scroll;
      const next = nextFocus ? byId(nextFocus) : focus ? document.getElementById(focus) : null;
      (next instanceof HTMLFormElement ? next.querySelector('input') : next)?.focus({ preventScroll: !nextFocus });
    }
    byId('feedback')!.textContent = message;
  }
  function connect() {
    on('go-mentor', () => ctx.navigate('sari'));
    on('go-book', () => ctx.navigate('seedsBook'));
    on('go-seed', () => ctx.navigate(stations.seed));
    on('go-ferment', () => ctx.navigate(stations.ferment));
    on('journal', journal);
  }
  function mentor() {
    show('Bu Sari · Benih dan Fermentasi',
      '<p>Bandingkan prediksi warna bunga dengan beberapa sampel persilangan. Gunakan pembanding untuk mencari peran ragi pada adonan model.</p>' +
      (ctx.get().accepted ? btn('go-book', 'Menuju buku', true) : btn('accept', 'Terima tugas M19', true)));
    on('accept', () => apply({ type: 'accept' }, mentor, 'sari', 'go-book'));
    connect();
  }
  function book() {
    const p = ctx.get();
    show('Buku Pewarisan dan Fermentasi', `<dl class="m19-definitions">
      <dt>Alel</dt><dd>Dalam model bunga kacang ercis, P dominan terhadap p. PP dan Pp berwarna ungu. pp berwarna putih.</dd>
      <dt>Peluang</dt><dd>Satu alel dipilih dari setiap induk untuk tiap keturunan model. Keempat kotak sama peluangnya. Sampel baru mengulangi pengambilan dari kotak yang sama.</dd>
      <dt>Variasi nyata</dt><dd>Model mengasumsikan satu gen, dominansi penuh, dan pilihan alel bebas antarketurunan. Sifat nyata dapat dipengaruhi banyak gen dan lingkungan.</dd>
      <dt>Ragi roti</dt><dd>Mikroorganisme pada adonan model mengubah gula dan menghasilkan karbon dioksida (CO₂). Sebagian gas tertahan di dalam adonan sehingga volumenya bertambah.</dd>
      </dl>${p.read ? btn('go-seed', 'Menuju persilangan benih', true) + btn('go-ferment', 'Menuju fermentasi adonan')
        : p.accepted ? btn('read', 'Catat bacaan', true) : btn('go-mentor', 'Temui Bu Sari')}`);
    on('read', () => apply({ type: 'read' }, book, 'seedsBook', 'go-seed'));
    connect();
  }
  function setupCross(state: SeedsProgress['seed']) {
    const { parents, prediction } = state;
    return `<p>Untuk bukti bab, gunakan pasangan yang memungkinkan bunga ungu dan putih.</p>
      <div class="m19-parents">${parents.map((chosen, i) => `<label>Induk ${i === 0 ? 'A' : 'B'}
        <select id="m19-parent-${i}">
          <option value="" disabled ${chosen === null ? 'selected' : ''}>Pilih genotipe</option>
          ${genotypes.map(g => `<option value="${g}" ${chosen === g ? 'selected' : ''}>${g}</option>`).join('')}
        </select></label>`).join('')}</div>
      ${hasParents(parents) ? crossTable(parents) + (prediction === null
        ? form('predict', 'Peluang warna ungu', [0, 50, 75, 100].map(n => [n, n + '%']), 'Catat prediksi')
        : `<p><strong>Prediksi ungu ${prediction}%.</strong> Ulangi uji dengan induk yang sama untuk memperoleh rangkaian sampel yang sama.</p>`) : ''}
      ${seedEvidence(state)}`;
  }
  function setupFerment(state: SeedsProgress['ferment']) {
    return `<p>Bandingkan adonan yang diberi ragi dengan pembanding. Tentukan faktor yang harus sama.</p>
      <label class="m19-select">Pembanding<select id="m19-comparator">
      <option value="" disabled ${state.comparator === null ? 'selected' : ''}>Pilih kondisi pembanding</option>
      ${comparatorIds.map(id => `<option value="${id}" ${state.comparator === id ? 'selected' : ''}>${comparatorLabels[id]}</option>`).join('')}
      </select></label>${fermentEvidence(state)}`;
  }
  function station(episode: SeedsEpisode) {
    const p = ctx.get(), state = p[episode], place = stations[episode];
    if (!p.read) {
      show(titles[episode], '<p>Alat virtual tersedia gratis. Terima tugas dan catat bacaan dahulu.</p>' +
        (p.accepted ? btn('go-book', 'Menuju buku', true) : btn('go-mentor', 'Temui Bu Sari', true)));
      connect();
      return;
    }
    const trial = state.trial;
    const evidence = episode === 'seed' ? seedEvidence(p.seed) : fermentEvidence(p.ferment);
    const question = questions[episode];
    const render = () => station(episode);
    const action = (event: SeedsEvent, focus?: string) => apply(event, render, place, focus);
    const sampleLabel = episode === 'seed' ? 'Ambil sampel putaran ' : `Majukan ${fermentationInterval} menit`;
    show(titles[episode], '<p>Simulasi · data model</p>' + (state.done
      ? `<div class="success-banner">${p.completed ? 'Bab M19 selesai · 100 XP dan 100 Koin Sains' : 'Bukti bagian ini tersimpan'}</div>${evidence}`
      : (episode === 'seed' ? setupCross(p.seed) : setupFerment(p.ferment)) +
        (trial ? `<div class="m19-actions">
            ${trial.step < seedsSteps ? btn('step', episode === 'seed' ? sampleLabel + (trial.step + 1) : sampleLabel, true) : ''}
            ${btn('reset', 'Ulangi uji')}</div>` +
            (trial.step === seedsSteps ? form('explain', question.prompt, question.choices, 'Simpan bukti dan penjelasan') : '')
          : btn('start', 'Mulai uji', true, episode === 'seed' ? p.seed.prediction === null : p.ferment.comparator === null))) +
      `<div class="m19-actions">${btn('journal', 'Buka Jurnal')}${episode === 'seed' ? btn('go-ferment', 'Menuju fermentasi') : btn('go-seed', 'Menuju persilangan')}</div>`);

    if (episode === 'seed') {
      for (const slot of [0, 1] as const) select('parent-' + slot, genotype => action({ type: 'parent', slot, genotype: genotype as Genotype }));
      submit('predict', value => action({ type: 'predict', value: Number(value) }, 'start'));
    } else {
      select('comparator', comparator => action({ type: 'comparator', comparator: comparator as Comparator }));
    }
    on('start', () => action({ type: 'start', episode, revision: state.revision }, 'step'));
    if (trial) {
      on('step', () => action({ type: 'step', episode, id: trial.id, step: trial.step }, trial.step === seedsSteps - 1 ? 'reset' : 'step'));
      on('reset', () => action({ type: 'reset', episode, id: trial.id }, 'start'));
      submit('explain', reasoning => action({ type: 'finish', episode, id: trial.id, reasoning }));
    }
    connect();
  }
  function journal() {
    const p = ctx.get();
    show('Jurnal · Benih dan Fermentasi',
      (p.completed ? '<div class="success-banner">M19 selesai · 100 XP dan 100 Koin Sains</div>' : '') +
      '<h3>Pewarisan warna bunga</h3>' +
      (p.seed.done ? seedEvidence(p.seed) + '<p>Sampel terbatas bisa berbeda dari prediksi peluang.</p>'
        : '<p>Bukti belum tercatat.</p>' + btn('go-seed', 'Menuju persilangan')) +
      '<h3>Fermentasi adonan</h3>' +
      (p.ferment.done ? fermentEvidence(p.ferment) + '<p>Ragi menghasilkan CO₂ dan sebagian gas tertahan di adonan.</p>'
        : '<p>Bukti belum tercatat.</p>' + btn('go-ferment', 'Menuju fermentasi')));
    connect();
  }
  return { mentor, book, station, journal };
}
