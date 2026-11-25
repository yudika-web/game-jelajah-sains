import type { PlaceId } from '../data/content';
import {
  forestFoodNodes, forestFoodPlaces, forestObservationIds, forestRoles, requiredForestLinks,
  type ForestFoodNode, type ForestFoodPlace, type ForestSite,
} from '../data/forestFood';
import {
  forestFoodSnapshot, forestLinksReady, type ForestFoodEvent, type ForestFoodProgress,
} from './forestFoodMission';

interface Options {
  get(): ForestFoodProgress;
  send(event: ForestFoodEvent, place: PlaceId): boolean;
  open(title: string, html: string): void;
  navigate(place: PlaceId): void;
}

const nodes = Object.keys(forestFoodNodes) as ForestFoodNode[];
const positions: Record<ForestFoodNode, [number, number]> = {
  leaves: [200, 24], hopper: [92, 106], larva: [308, 106],
  frog: [200, 185], litter: [92, 259], fungus: [308, 259],
};
const boardTitle = 'Pondok Riset · Jaring Kehidupan';
const modelNote = 'Ini model sederhana dari satu petak. Angka organisme berasal dari skenario, dan indeks adalah jumlah dua jenis mangsa model.';

const el = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T | null;
function bind(id: string, fn: () => void) {
  const element = el(id);
  if (element) element.onclick = fn;
}
const button = (id: string, label: string) => `<button class="primary" type="button" id="${id}">${label}</button>`;
const feedback = (message: string) => { el('forest-food-feedback')!.textContent = message; };
const feedbackLine = '<p class="feedback" id="forest-food-feedback" role="status"></p>';

const fieldView: Record<ForestSite, string> = {
  foodWatch: `<path d="M25 180Q120 64 275 117q50 14 100 63Z" fill="#87a860"/>
    <path d="M37 178Q180 126 347 167" stroke="#526d43" fill="none" stroke-width="3"/>
    <path d="M71 152l10-12 9 9 11-12" fill="none" stroke="#6d5931" stroke-width="2"/>
    <path d="M105 135l25-18 21 8-15 7-18 10m8-13-10 18m28-22 18 13" fill="#bb993f" stroke="#5c5632" stroke-width="3"/>
    <path d="M228 140q12-19 23-4 9-15 20-5 11-13 23-4" stroke="#548149" fill="none" stroke-width="11" stroke-linecap="round"/>
    <text x="106" y="96">Belalang</text><text x="245" y="102">Ulat</text>`,
  foodPlot: `<ellipse cx="120" cy="150" rx="94" ry="26" fill="#9ab6a5"/>
    <ellipse cx="116" cy="133" rx="38" ry="22" fill="#648a55"/><ellipse cx="114" cy="117" rx="26" ry="16" fill="#769e64"/>
    <circle cx="102" cy="106" r="5" fill="#344c38"/><circle cx="126" cy="106" r="5" fill="#344c38"/>
    <path d="M196 176q31-41 160-31-44 35-160 31Z" fill="#98754d"/>
    <path d="M240 162l18-10 17 1 14-15m-27 12 10-12m4 16 24-8m-16 10 25 1" stroke="#f2e2b6" stroke-width="3" fill="none"/>
    <text x="89" y="74">Katak</text><text x="222" y="118">Benang jamur</text>`,
};

function instrument(place: ForestSite) {
  return `<figure class="forest-food-figure"><svg viewBox="0 0 400 195" role="img" aria-label="Rekaman pengamatan virtual di ${place === 'foodWatch' ? 'Jalur Papan' : 'Lahan Restorasi'}">
    <rect width="400" height="195" rx="12" fill="#e7edda"/>${fieldView[place]}
    </svg><figcaption>Rekaman model dari alat pengamatan virtual tetap di jalur aman.</figcaption></figure>`;
}

function diagram(p: ForestFoodProgress) {
  return `<figure class="forest-food-figure"><svg viewBox="0 0 400 286" role="img" aria-label="Jaring yang tercatat. Panah dari makanan ke pemakan.">
    <defs><marker id="forest-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0L7 3.5L0 7Z" fill="#345e4d"/></marker></defs>
    ${p.links.map(({ from, to }) => {
      const [x, y] = positions[from], [tx, ty] = positions[to];
      const dx = tx - x, dy = ty - y;
      const trim = Math.min(67 / Math.max(Math.abs(dx), 1), 18 / Math.max(Math.abs(dy), 1));
      return `<line x1="${x+dx*trim}" y1="${y+dy*trim}" x2="${tx-dx*(trim+.035)}" y2="${ty-dy*(trim+.035)}" stroke="#345e4d" stroke-width="2.5" marker-end="url(#forest-arrow)"/>`;
    }).join('')}
    ${nodes.map(id => {
      const [x, y] = positions[id];
      return `<g><rect x="${x-67}" y="${y-17}" width="134" height="34" rx="9" fill="#e7edda" stroke="#567d60"/>
        <text x="${x}" y="${y+4}" text-anchor="middle">${forestFoodNodes[id].name}</text></g>`;
    }).join('')}
    </svg><figcaption>Makanan → pemakan. Panah serasah menuju jamur menunjukkan perpindahan bahan organik ke pengurai.</figcaption></figure>`;
}

function simulation(p: ForestFoodProgress) {
  const before = p.results?.before ?? forestFoodSnapshot(false);
  const after = p.results?.after ?? forestFoodSnapshot(true);
  if (!p.trial) return '<p>Uji satu perubahan pada petak yang sama. Mulai dengan melihat data awal.</p>' + button('forest-food-start', 'Siapkan simulasi');
  const changed = p.trial !== 'initial';
  return `<p class="model-note">${modelNote}</p>
    <div class="table-scroll"><table><caption>Data petak simulasi</caption>
    <thead><tr><th scope="col">Indikator</th><th scope="col">Awal</th><th scope="col">Sesudah satu langkah</th></tr></thead>
    <tbody><tr><th scope="row">Belalang (individu model)</th><td>${before.hopper}</td><td>${changed ? after.hopper : '—'}</td></tr>
    <tr><th scope="row">Ulat (individu model)</th><td>${before.larva}</td><td>${changed ? after.larva : '—'}</td></tr>
    <tr><th scope="row">Indeks ketersediaan mangsa katak</th><td>${before.preyIndex}</td><td>${changed ? after.preyIndex : '—'}</td></tr></tbody>
    </table></div>
    ${p.trial === 'initial' ? button('forest-food-advance', 'Kurangi populasi belalang satu langkah')
      : '<p>Belalang berkurang. Jalur melalui ulat tetap tersedia. Model mengubah indeks makanan katak tanpa menghitung perubahan jumlah katak.</p>'}
    ${p.trial === 'changed' ? button('forest-food-record', 'Catat data awal dan hasil') : ''}`;
}

export function createForestFoodUI(o: Options) {
  function mentor() {
    const p = o.get();
    o.open('Pak Damar · Jaring Kehidupan', p.completed
      ? '<div class="success-banner">M06 selesai · 100 XP · 100 Koin Sains</div><p>Temuanmu tersimpan di Jurnal.</p>'
      : '<p>Belalang di petak restorasi dapat berkurang. Telusuri siapa memakan siapa, lalu uji apa dampaknya pada ketersediaan makanan katak.</p>' +
        (p.accepted ? button('forest-food-to-log', 'Ke log Pos Penjaga') : button('forest-food-accept', 'Terima tugas M06')));
    bind('forest-food-accept', () => { if (o.send({ type: 'accept' }, 'damar')) mentor(); });
    bind('forest-food-to-log', () => o.navigate('foodLog'));
  }

  function station(place: ForestFoodPlace, instrumentOpen = false) {
    const p = o.get(), name = forestFoodPlaces.find(site => site.id === place)!.name;
    if (!p.accepted) {
      o.open(name, '<p>Terima tugas dari Pak Damar di Pos Penjaga.</p>' + button('forest-food-to-damar', 'Ke Pak Damar'));
      bind('forest-food-to-damar', () => o.navigate('damar'));
      return;
    }
    if (place === 'foodLog') {
      o.open(name, '<p>Produsen membuat bahan organik menggunakan energi cahaya. Konsumen mengambil bahan dan energi dari makanan. Pengurai seperti jamur memanfaatkan sisa organisme. Pada jaring makanan, arah panah mengikuti perpindahan dari sumber makanan ke pemakannya.</p>' +
        (p.sources.log ? '<p>Log tercatat di Jurnal.</p>' : button('forest-food-read', 'Catat bacaan log')));
      bind('forest-food-read', () => { if (o.send({ type: 'read', source: 'log' }, place)) station(place); });
      return;
    }
    const report = place === 'foodPlot'
      ? '<p>Catatan petak: pengamatan dari tepi lahan mencatat katak menangkap belalang dan ulat. Serasah lembap menjadi tempat jamur tumbuh. Tepi petak ditandai agar pengamatan tidak mengganggu organisme.</p>' +
        (p.sources.plot ? '<p>Catatan petak tersimpan.</p>' : button('forest-food-read', 'Catat sumber petak'))
      : '<p>Gunakan alat tetap dari Jalur Papan untuk melihat bekas gigitan dan organisme pada daun.</p>';
    const canObserve = p.sources.log && (place === 'foodWatch' || p.sources.plot);
    o.open(name, report + (instrumentOpen ? instrument(place) + forestObservationIds.filter(id => forestFoodNodes[id].site === place).map(id => {
      const n = forestFoodNodes[id];
      return `<section class="journal-entry"><h3>${n.name}</h3><p>${n.evidence}</p>
        ${p.observations.includes(id) ? '<p>Sah · tercatat</p>' :
          `<form class="form-grid" data-forest-observe="${id}"><label>Peran dalam petak<select name="role" required>
            <option value="">Pilih…</option>${Object.entries(forestRoles).map(([value, label]) => `<option value="${value}">${label}</option>`).join('')}
          </select></label><button class="primary">Catat ${n.name.toLowerCase()}</button><p class="feedback" role="status"></p></form>`}</section>`;
    }).join('') : canObserve ? button('forest-food-instrument', 'Buka alat pengamatan') : '<p>Catat log Pos Penjaga dan sumber petak yang tersedia sebelum merekam bukti.</p>'));
    bind('forest-food-read', () => { if (o.send({ type: 'read', source: 'plot' }, place)) station(place); });
    bind('forest-food-instrument', () => station(place, true));
    for (const id of forestObservationIds) {
      const form = document.querySelector<HTMLFormElement>(`[data-forest-observe="${id}"]`);
      if (form) form.onsubmit = event => {
        event.preventDefault();
        const role = String(new FormData(form).get('role'));
        if (o.send({ type: 'observe', id, role }, place)) station(place, true);
        else form.querySelector('[role=status]')!.textContent = 'Bandingkan sumber makanan pada rekaman dengan peran di log.';
      };
    }
  }

  function board() {
    const p = o.get();
    if (!forestLinksReady(p)) {
      o.open(boardTitle, `<p>Baca kedua sumber dan lengkapi lima pengamatan sebelum memasang panah. Tercatat ${p.observations.length}/5.</p>`);
      return;
    }
    const linked = p.links.length === requiredForestLinks.length;
    o.open(boardTitle, diagram(p) + `<p>${p.links.length}/${requiredForestLinks.length} hubungan tercatat.</p>` +
      (linked ? simulation(p) : `<p>Pilih makanan, lalu pilih pemakannya.</p><div class="forest-food-nodes">
        ${nodes.map(id => `<button type="button" class="secondary" data-forest-node="${id}" aria-pressed="false">${forestFoodNodes[id].name}</button>`).join('')}</div>`) +
      (p.completed ? '<div class="success-banner">M06 selesai · 100 XP · 100 Koin Sains</div>' : p.trial === 'recorded' ? `
      <form id="forest-food-conclude" class="form-grid">
        <label>Dampak pada indeks mangsa katak<select name="effect" required><option value="">Pilih…</option>
          <option value="index-lower">Turun dari 20 ke 12</option><option value="index-zero">Habis seluruhnya</option></select></label>
        <label>Bukti bahwa jalur lain tetap berfungsi<select name="evidence" required><option value="">Pilih…</option>
          <option value="larva-stays">Ulat tetap 8 individu model</option><option value="hopper-only">Hanya belalang yang menjadi mangsa</option></select></label>
        <label>Tindakan restorasi<select name="action" required><option value="">Pilih…</option>
          <option value="keep-diversity">Pertahankan keragaman tumbuhan dan ceruk habitat bagi beberapa jalur makanan</option>
          <option value="one-prey">Hilangkan tumbuhan yang menjadi makanan ulat</option></select></label>
        <button class="primary">Simpan kesimpulan</button>
      </form>` : '') + feedbackLine);

    let selected: ForestFoodNode | null = null;
    const nodeButtons = document.querySelectorAll<HTMLButtonElement>('[data-forest-node]');
    for (const b of nodeButtons) b.onclick = () => {
      const id = b.dataset.forestNode as ForestFoodNode;
      if (!selected) {
        selected = id;
        b.setAttribute('aria-pressed', 'true');
        feedback(`Asal: ${forestFoodNodes[id].name}. Pilih pemakan.`);
      } else {
        const from = selected;
        selected = null;
        for (const control of nodeButtons) control.setAttribute('aria-pressed', 'false');
        if (o.send({ type: 'link', from, to: id }, 'forestResearch')) board();
        else feedback('Periksa arah pada catatan: pilih sumber makanan dahulu, kemudian pemakan. Hubungan yang sama cukup dipasang sekali.');
      }
    };
    for (const [id, type] of [['forest-food-start', 'start'], ['forest-food-advance', 'advance'], ['forest-food-record', 'record']] as const) {
      bind(id, () => { if (o.send({ type }, 'forestResearch')) board(); });
    }
    const conclusion = el<HTMLFormElement>('forest-food-conclude');
    if (conclusion) conclusion.onsubmit = event => {
      event.preventDefault();
      const data = new FormData(conclusion);
      if (o.send({ type: 'finish', effect: String(data.get('effect')), evidence: String(data.get('evidence')),
        action: String(data.get('action')) }, 'forestResearch')) board();
      else feedback('Bandingkan kolom awal dan akhir. Cari satu jalur yang masih menyediakan makanan sebelum memilih tindakan.');
    };
  }

  function journal() {
    const p = o.get();
    o.open('Jurnal · Jaring Kehidupan', `<p>${p.observations.length}/5 bukti pengamatan tercatat.</p><ul>${p.observations.map(id => {
      const n = forestFoodNodes[id];
      return `<li><strong>${n.name} · ${forestRoles[n.role]}</strong> ${n.evidence}</li>`;
    }).join('')}</ul>` + diagram(p) +
      (p.trial === 'recorded' ? simulation(p) : '<p>Data simulasi masuk jurnal setelah dipilih Catat di Pondok Riset.</p>') +
      (p.completed ? '<p>Indeks mangsa turun dari 20 menjadi 12. Jalur ulat tetap tersedia. Keragaman tumbuhan dan ceruk memberi beberapa jalur makanan yang dapat dipertahankan.</p>' : ''));
  }

  return { mentor, station, board, journal };
}
