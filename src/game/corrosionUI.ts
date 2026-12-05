import { experimentDetail } from './experimentDetail';
import type { PlaceId } from '../data/content';
import { corrosionDays, corrosionFactors, factorLabels, referenceCoupon, type CorrosionFactor, type CouponSetup } from '../data/corrosionContent';
import { comparisonCoupon, corrosionCount, rustCoverage, rustRate, type CorrosionEvent, type CorrosionProgress } from './corrosionMission';

interface Context {
  get(): CorrosionProgress;
  send(event: CorrosionEvent, place?: PlaceId): string;
  open(title: string, html: string): void;
  navigate(id: PlaceId): void;
}

const bookPlace = 'corrosionBook';
const demoPlace = 'reactionBench';
const benchPlace = 'corrosionBench';
const demoTitle = 'Meja Indikator Reaksi';
const benchTitle = 'Stasiun Uji Kupon Besi';

const button = (id: string, label: string, primary = false, disabled = false) =>
  `<button id="m18-${id}" class="${primary ? 'primary' : 'secondary'}" type="button" ${disabled ? 'disabled' : ''}>${label}</button>`;
type Choice = readonly [value: string, label: string];
function choices(name: string, prompt: string, items: readonly Choice[]) {
  return `<fieldset class="m18-field"><legend>${prompt}</legend>
    ${items.map(([value, label]) => `<label class="m18-option"><input type="radio" name="${name}" value="${value}" required><span>${label}</span></label>`).join('')}
    </fieldset>`;
}

function demoGlass(label: string, bubbling: boolean, tested: boolean) {
  const description = tested ? (bubbling ? 'Gelembung terlihat.' : 'Cairan terlihat tenang.') : 'Wadah siap diuji.';
  return `<figure><svg viewBox="0 0 145 95" role="img" aria-label="${label}. ${description}">
    <path d="M47 23V73Q47 80 55 80H90Q98 80 98 73V23" fill="#ecf5f3" stroke="#42717b" stroke-width="2"/>
    <path d="M48 49H97V72Q97 79 89 79H56Q48 79 48 72Z" fill="#b3d8d2"/>
    ${bubbling ? '<g fill="white" stroke="#42717b"><circle cx="63" cy="63" r="4"/><circle cx="80" cy="53" r="5"/><circle cx="70" cy="36" r="3"/><circle cx="86" cy="26" r="4"/><circle cx="68" cy="16" r="4"/></g>' : ''}
    </svg><figcaption><strong>${label}</strong><br>${description}</figcaption></figure>`;
}

function couponModel(coupon: Readonly<CouponSetup>, day: number, label: string) {
  const coverage = rustCoverage(coupon, day);
  // Display one marked cell per percentage point in a fixed dispersed pattern.
  const cells = Array.from({ length: coverage }, (_, i) => {
    const cell = i * 37 % 100;
    return `<circle cx="${8 + cell % 10 * 7}" cy="${8 + Math.floor(cell / 10) * 7}" r="2.25"/>`;
  });
  return `<figure><svg viewBox="0 0 80 80" role="img" aria-label="Kupon ${label}, ${coverage}% permukaan berkarat">
    <rect x="3" y="3" width="73" height="73" rx="5" stroke="#466168" fill="${coupon.coating ? '#82a99f' : '#c9d6d9'}"/>
    <g fill="#a94820" stroke="#662f18" stroke-width=".4">${cells.join('')}</g>
    </svg><figcaption><strong>Kupon ${label}</strong> · ${coverage}% tertutup karat</figcaption></figure>`;
}

function timeTable(label: string, coupon: Readonly<CouponSetup>, through: number) {
  return `<table class="m18-table" aria-label="${label}">
    <caption>${label}</caption>
    <thead><tr><th scope="col">Hari virtual</th><th scope="col">Karat A (%)</th><th scope="col">Karat B (%)</th></tr></thead>
    <tbody>${Array.from({ length: through + 1 }, (_, day) =>
      `<tr><th scope="row">${day}</th><td>${rustCoverage(referenceCoupon, day)}</td><td>${rustCoverage(coupon, day)}</td></tr>`).join('')}</tbody>
    </table>`;
}
function rates(coupon: Readonly<CouponSetup>, id = '') {
  return `<p ${id ? `id="${id}"` : ''}><strong>Laju rata-rata</strong> · A ${rustRate(referenceCoupon)} dan B ${rustRate(coupon)} poin persentase/hari.
    Laju dihitung dari perubahan persentase selama ${corrosionDays} hari virtual.</p>`;
}

function setupLabel(coupon: Readonly<CouponSetup>, factor: CorrosionFactor) {
  return factorLabels[factor][coupon[factor] ? 'on' : 'off'];
}
function evidenceTable(factor: CorrosionFactor) {
  const coupon = comparisonCoupon(factor);
  const name = factorLabels[factor].name;
  return `<section class="m18-box">
    <p><strong>Perbandingan ${name.toLowerCase()}</strong> · A ${setupLabel(referenceCoupon, factor).toLowerCase()}, B ${setupLabel(coupon, factor).toLowerCase()}.</p>
    ${timeTable('Data ' + name.toLowerCase(), coupon, corrosionDays)}${rates(coupon)}
    <p><strong>Pengamatan</strong> · Bercak jingga-cokelat terlihat pada kupon yang mengalami korosi.</p>
    </section>`;
}

export function createCorrosionUI(ctx: Context) {
  const get = <T extends HTMLElement = HTMLElement>(id: string) => document.querySelector<T>('#m18-' + id);
  function click(id: string, action: () => void) {
    const el = get<HTMLButtonElement>(id);
    if (el) el.onclick = action;
  }
  function submit(id: string, action: (data: FormData) => void) {
    const el = get<HTMLFormElement>(id);
    if (el) el.onsubmit = event => { event.preventDefault(); action(new FormData(el)); };
  }
  function show(title: string, content: string) {
    ctx.open(title, `<div class="m18-panel">${experimentDetail(title)}${content}<p id="m18-feedback" class="lab-message" role="status"></p></div>`);
  }
  function apply(event: CorrosionEvent, render: () => void, place?: PlaceId, nextFocus?: string) {
    const p = ctx.get();
    const activeId = document.activeElement?.id;
    const panel = document.querySelector('#panel');
    const scroll = panel?.scrollTop ?? 0;
    const message = ctx.send(event, place);
    if (p !== ctx.get()) {
      render();
      if (panel) panel.scrollTop = event.type === 'finish' ? 0 : scroll;
      const next = nextFocus ? get(nextFocus) : activeId ? document.getElementById(activeId) : null;
      (next instanceof HTMLFormElement ? next.querySelector('input') : next)?.focus({ preventScroll: !nextFocus });
    }
    get('feedback')!.textContent = message;
  }
  function mentor() {
    show('Kak Bima · Misteri Bengkel Berkarat', '<p>Kak Bima menemukan bercak pada beberapa benda besi di Bengkel. Cari faktor yang memengaruhi laju korosi. Amati juga tanda reaksi pada percobaan pembanding.</p>' +
      (ctx.get().accepted ? button('go-book', 'Menuju Buku Reaksi dan Korosi', true) : button('accept', 'Terima tugas M18', true)));
    click('accept', () => apply({ type: 'accept' }, mentor, 'bima', 'go-book'));
    click('go-book', () => ctx.navigate(bookPlace));
  }
  function book() {
    const p = ctx.get();
    show('Buku Reaksi dan Korosi', `<dl class="m18-definitions">
      <dt>Karat</dt><dd>Besi bereaksi dengan oksigen dalam kondisi berair. Produk karat mencakup senyawa oksida besi terhidrasi.</dd>
      <dt>Uji yang adil</dt><dd>Ubah satu faktor. Kupon besi, luas permukaan, udara, suhu, dan lama uji berlaku sama. Uji kontak air, garam, atau pelapis dengan mengatur kupon B.</dd>
      <dt>Pengamatan</dt><dd>Catat yang terlihat, seperti bercak atau gelembung. Gunakan data dan pengetahuan tentang zat awal untuk menjelaskan hasilnya.</dd>
      </dl>${p.read ? button('go-demo', 'Menuju Meja Indikator Reaksi', true) : p.accepted
        ? button('read', 'Catat bacaan', true) : button('go-mentor', 'Temui Kak Bima', true)}`);
    click('read', () => apply({ type: 'read' }, book, bookPlace, 'go-demo'));
    click('go-demo', () => ctx.navigate(demoPlace));
    click('go-mentor', () => ctx.navigate('bima'));
  }
  function access(title: string, p: CorrosionProgress) {
    show(title, '<p>Alat uji virtual tersedia gratis. Terima tugas dan catat bacaan untuk memulai.</p>' +
      (p.accepted ? button('go-book', 'Menuju Buku Reaksi dan Korosi', true) : button('go-mentor', 'Temui Kak Bima', true)));
    click('go-book', () => ctx.navigate(bookPlace));
    click('go-mentor', () => ctx.navigate('bima'));
  }
  function demo() {
    const p = ctx.get();
    if (!p.read) { access(demoTitle, p); return; }
    const tested = p.demo !== 'ready';
    show(demoTitle, `<p>Demonstrasi virtual. Tambahkan cuka model ke wadah berisi air dan ke wadah berisi larutan soda kue.</p>
      <div class="m18-figures">${demoGlass('Air + cuka', false, tested)}${demoGlass('Larutan soda kue + cuka', tested, tested)}</div>
      ${p.demo === 'ready' ? button('demo', 'Jalankan demonstrasi', true) : p.demo === 'observed' ?
        `<form id="m18-demo-record">${choices('observation', 'Apa yang terlihat pada dua wadah?', [
          ['both', 'Kedua wadah menampilkan gelembung.'], ['bubbles', 'Gelembung terlihat pada wadah larutan soda kue dan cuka.'],
        ])}<button class="primary">Catat pengamatan</button></form>` :
        '<p><strong>Pengamatan tercatat</strong> · Gelembung terlihat pada wadah larutan soda kue dan cuka.</p>' + button('go-bench', 'Menuju Stasiun Uji Kupon Besi', true)}`);
    click('demo', () => apply({ type: 'demo' }, demo, demoPlace, 'demo-record'));
    click('go-bench', () => ctx.navigate(benchPlace));
    submit('demo-record', data => apply({ type: 'demoRecord', observation: String(data.get('observation')) }, demo, demoPlace, 'go-bench'));
  }
  function setup(p: CorrosionProgress) {
    return `<fieldset class="m18-field"><legend>Variabel yang diubah</legend><div class="m18-actions">${corrosionFactors.map(id =>
      `<button id="m18-factor-${id}" class="secondary" type="button" aria-pressed="${p.plan.factor === id}">${factorLabels[id].name}</button>`).join('')}</div></fieldset>
      <table class="m18-table" aria-label="Kondisi awal kupon">
      <caption>Kondisi dua kupon besi · suhu, udara, dan luas sama</caption>
      <thead><tr><th scope="col">Faktor</th><th scope="col">Kupon A</th><th scope="col">Kupon B</th></tr></thead>
      <tbody>${corrosionFactors.map(id => `<tr><th scope="row">${factorLabels[id].name}</th>
        <td>${setupLabel(referenceCoupon, id)}</td><td>
          <label class="check-label m18-setting"><input id="m18-adjust-${id}" type="checkbox" ${p.plan.coupon[id] ? 'checked' : ''}
            aria-label="${factorLabels[id].on} pada kupon B">${setupLabel(p.plan.coupon, id)}</label>
        </td></tr>`).join('')}</tbody></table>`;
  }
  function bench() {
    const p = ctx.get();
    if (!p.read) { access(benchTitle, p); return; }
    const { trial, plan } = p;
    const run = trial ? `<section class="m18-box" aria-label="Uji aktif"><h3 id="m18-day" tabindex="-1">Hari ke-${trial.day}</h3>
      <div class="m18-figures">${couponModel(referenceCoupon, trial.day, 'A')}${couponModel(plan.coupon, trial.day, 'B')}</div>
      ${timeTable('Data kupon aktif', plan.coupon, trial.day)}
      ${trial.day === corrosionDays ? rates(plan.coupon, 'm18-rate') : ''}
      ${trial.day < corrosionDays ? button('step', 'Majukan 1 hari', true) : ''}
      ${button('reset', 'Ulangi uji')}
      </section>` : button('start', 'Mulai uji', true);
    const recorded = trial && plan.factor && p.comparisons[plan.factor] === trial.id;
    const record = !trial || trial.day < corrosionDays ? '' : recorded ? '<p><strong>Pengamatan uji tercatat.</strong></p>' :
      `<form id="m18-record"><h3>Pengamatan</h3>
      ${choices('observation', 'Perubahan apa yang terlihat pada kupon berkarat?', [
        ['smooth', 'Permukaan tetap sama pada semua hari.'], ['spots', 'Muncul bercak jingga-cokelat pada permukaan.'],
      ])}
      ${choices('faster', 'Kupon mana yang laju rata-ratanya lebih besar?', [['A', 'Kupon A'], ['B', 'Kupon B']])}
      <button class="primary">Catat pengamatan dan laju</button></form>`;
    show(benchTitle, `<p>Model simulasi · ${corrosionCount(p)}/3 perbandingan tersedia di Jurnal. Catat sedikitnya satu.</p>` +
      (p.completed ? '<p>M18 selesai. Catatan tersedia di Jurnal.</p>' : setup(p) + run + record) +
      (p.demo === 'recorded' || p.completed ? button('journal', 'Buka Jurnal M18', !!recorded) : button('go-demo', 'Menuju Meja Indikator Reaksi')));
    click('journal', journal);
    click('go-demo', () => ctx.navigate(demoPlace));
    for (const factor of corrosionFactors) {
      click('factor-' + factor, () => apply({ type: 'factor', factor }, bench, benchPlace));
      const input = get<HTMLInputElement>('adjust-' + factor);
      if (input) input.onchange = () => apply({ type: 'adjust', factor, value: input.checked }, bench, benchPlace);
    }
    click('start', () => apply({ type: 'start', revision: p.revision }, bench, benchPlace, 'step'));
    if (trial) {
      click('step', () => apply({ type: 'step', id: trial.id, day: trial.day }, bench, benchPlace, trial.day === corrosionDays - 1 ? 'day' : 'step'));
      click('reset', () => apply({ type: 'reset', id: trial.id }, bench, benchPlace, 'start'));
      submit('record', data => apply({ type: 'record', id: trial.id, observation: String(data.get('observation')), faster: String(data.get('faster')) },
        bench, benchPlace, p.demo === 'recorded' ? 'journal' : 'go-demo'));
    }
  }
  function journal() {
    const p = ctx.get();
    const report = corrosionFactors.filter(id => p.comparisons[id] !== undefined).map(evidenceTable).join('');
    const summary = p.demo === 'recorded' ? '<p><strong>Pengamatan demonstrasi</strong> · Gelembung terlihat pada larutan soda kue dan cuka.</p>' :
      '<p>Catat indikator reaksi di meja demonstrasi.</p>' + button('go-demo', 'Menuju Meja Indikator Reaksi');
    const conclusion = `<form id="m18-conclusion"><h3>Kesimpulan</h3>
      ${choices('rust', 'Apa yang menjelaskan munculnya bercak karat?', [
        ['colour', 'Besi hanya berubah warna tanpa menghasilkan zat baru.'],
        ['new', 'Besi bereaksi dengan oksigen dalam kondisi berair dan menghasilkan senyawa karat.'],
      ])}
      ${choices('bubbles', 'Apa penjelasan yang didukung demonstrasi?', [
        ['identify', 'Bentuk gelembung saja memastikan gasnya karbon dioksida.'],
        ['gas', 'Gelembung menunjukkan pembentukan gas pada reaksi model. Identitas gas memerlukan informasi tentang reaksi atau uji tambahan.'],
      ])}<button class="primary">Simpan kesimpulan</button></form>`;
    show('Jurnal · Misteri Bengkel Berkarat',
      (p.completed ? '<div class="success-banner">M18 selesai · 100 XP dan 100 Koin Sains</div>' : '') + summary +
      (report || '<p>Catat sedikitnya satu perbandingan terkontrol.</p>' + button('go-bench', 'Menuju Stasiun Uji Kupon Besi')) +
      (p.completed ? '<p><strong>Kesimpulan</strong> · Reaksi besi menghasilkan senyawa karat. Dalam model demonstrasi, gas terbentuk dari reaksi larutan soda kue dan cuka.</p>'
        : report && p.demo === 'recorded' ? conclusion : ''));
    click('go-demo', () => ctx.navigate(demoPlace));
    click('go-bench', () => ctx.navigate(benchPlace));
    submit('conclusion', data => apply({ type: 'finish', rust: String(data.get('rust')), bubbles: String(data.get('bubbles')) }, journal));
  }
  return { mentor, book, demo, bench, journal };
}
