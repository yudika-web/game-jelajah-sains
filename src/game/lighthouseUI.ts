import {
  mirrorLimits, optics, pendulumCycles, soundIds, soundWindowMs, type SoundId,
} from '../data/lighthouseContent';
import {
  lighthouseEvidenceCount, pendulumHalfSteps, pendulumReading, soundReading, traceLighthouseBeam,
  type LighthouseEvent, type LighthouseProgress,
} from './lighthouseMission';
import type { PlaceId } from '../data/content';

interface LighthouseContext {
  effectsEnabled():boolean;
  get(): LighthouseProgress;
  send(event: LighthouseEvent, place?: PlaceId): string;
  open(title: string, html: string): void;
  navigate(id: PlaceId): void;
}

type Instrument = 'pendulum' | 'sound' | 'mirror';
const instruments: Record<Instrument, string> = { pendulum: 'Bandul', sound: 'Bunyi', mirror: 'Cermin' };
const decimal = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 });
const button = (id: string, label: string, disabled = false, primary = false) =>
  `<button id="m11-${id}" class="${primary ? 'primary' : 'secondary'}" ${disabled ? 'disabled' : ''}>${label}</button>`;

function pendulum(p: LighthouseProgress) {
  const { cycles, elapsedMs } = pendulumReading(p.halfSteps);
  const left = p.halfSteps % 2 === 0;
  return `<div class="lighthouse-instrument">
    <svg class="lighthouse-graphic" viewBox="0 0 340 140" role="img" aria-label="Bandul di batas ${left ? 'kiri' : 'kanan'}. Mulai dari kiri.">
      <path d="M125 105 Q170 135 215 105" fill="none" stroke="#698f96" stroke-dasharray="5 5"/>
      <path d="M115 19 H225 M170 19 V125" fill="none" stroke="#74969a" stroke-dasharray="4 4"/>
      <g class="lighthouse-pendulum" transform="rotate(${left ? 28 : -28} 170 19)">
        <path d="M170 19 V111" stroke="#15505e" stroke-width="3"/><circle cx="170" cy="111" r="13" fill="#207b82"/>
      </g>
      <circle cx="170" cy="19" r="5" fill="#15505e"/>
      <text x="122" y="127" text-anchor="end">Awal</text><text x="218" y="127">Seberang</text>
    </svg>
    <p>Satu ayunan lengkap: kiri → kanan → kiri. Stopwatch memakai waktu simulasi.</p>
    <output class="lighthouse-reading" id="m11-time" aria-live="polite">${decimal.format(elapsedMs / 1000)} s · ${cycles} dari ${pendulumCycles} ayunan lengkap</output>
    ${p.halfSteps < pendulumHalfSteps ? button('tick', 'Majukan setengah ayunan', false, true) : ''}
    ${p.halfSteps === pendulumHalfSteps && p.periodSeconds === null ? `<form id="m11-period" class="form-grid">
      <label>Waktu satu ayunan (s)<input id="m11-seconds" name="seconds" type="text" inputmode="decimal" required></label>
      ${button('save-period', 'Catat periode', false, true)}</form>` : ''}
    ${p.periodSeconds !== null ? `<p>Periode tercatat: ${decimal.format(p.periodSeconds)} s per ayunan.</p>` : ''}
  </div>`;
}

function soundCard(source: SoundId, p: LighthouseProgress, enabled: boolean) {
  const reading = soundReading(source);
  const samples = Array.from({ length: 121 }, (_, i) => {
    const t = i / 120;
    return `${26 + t * 243},${49 - 23 * Math.sin(t * reading.cycles * Math.PI * 2)}`;
  }).join(' ');
  return `<article class="lighthouse-instrument">
    <h3>Sumber ${source}</h3>
    <svg class="lighthouse-graphic" viewBox="0 0 295 110" role="img" aria-label="Sumber ${source}, ${reading.cycles} getaran dalam ${soundWindowMs} milidetik.">
      <path d="M26 15 V83 H269 M26 49 H269" fill="none" stroke="#698f96"/>
      <polyline points="${samples}" fill="none" stroke="#14737c" stroke-width="3"/>
      <text x="26" y="101" text-anchor="middle">0</text><text x="268" y="101" text-anchor="middle">${soundWindowMs} ms</text>
    </svg>
    <p class="lighthouse-reading">${reading.cycles} getaran / ${soundWindowMs} ms = ${reading.frequencyHz} Hz</p>
    <div class="lighthouse-actions">${button('listen-'+source, 'Dengarkan '+source, !enabled)}
    ${button('sound-'+source, p.sounds[source] ? '✓ Tercatat' : 'Catat sumber '+source, p.sounds[source], true)}</div>
  </article>`;
}

function mirror(p: LighthouseProgress) {
  const { source, mirror: center, receiver, width, height } = optics;
  const angle = p.mirrorAngle;
  const { end, hit, normal, incidenceDeg } = traceLighthouseBeam(angle);
  const scale = 64;
  const { x: mx, y: my } = center;
  const left = (receiver.x - receiver.widthM / 2) * scale;
  const right = (receiver.x + receiver.widthM / 2) * scale;
  const status = hit ? 'Berkas mengenai penerima.' : 'Berkas belum mengenai penerima.';
  return `<div class="lighthouse-instrument">
    <svg class="lighthouse-graphic lighthouse-optics" viewBox="0 0 ${width * scale} ${height * scale}" role="img"
      aria-label="Denah posisi alat. ${status} Sudut datang dan pantul ${incidenceDeg} derajat.">
      <path d="M${source.x * scale} ${source.y * scale} L${mx * scale} ${my * scale} L${end.x * scale} ${end.y * scale}"
        fill="none" stroke="#b35b12" stroke-width="4" stroke-linejoin="round"/>
      <line x1="${(mx - normal.x * .9) * scale}" y1="${(my - normal.y * .9) * scale}"
        x2="${(mx + normal.x * .9) * scale}" y2="${(my + normal.y * .9) * scale}" stroke="#31555e" stroke-width="2" stroke-dasharray="5 4"/>
      <line x1="${(mx - .56) * scale}" y1="${my * scale}" x2="${(mx + .56) * scale}" y2="${my * scale}"
        transform="rotate(${angle} ${mx * scale} ${my * scale})" stroke="#24446a" stroke-width="8" stroke-linecap="round"/>
      <circle cx="${source.x * scale}" cy="${source.y * scale}" r="8" fill="#845529"/>
      <line x1="${left}" y1="${receiver.y * scale}" x2="${right}" y2="${receiver.y * scale}"
        stroke="${hit ? '#18714c' : '#465873'}" stroke-width="9"/>
      <text x="${source.x * scale}" y="${source.y * scale + 26}" text-anchor="middle">Sumber</text>
      <text x="${mx * scale}" y="${my * scale + 61}" text-anchor="middle">Cermin</text>
      <text x="${receiver.x * scale}" y="${receiver.y * scale - 13}" text-anchor="middle">Penerima</text>
    </svg>
    <p>Garis jingga menunjukkan berkas. Garis putus-putus tegak lurus cermin (garis normal).</p>
    <output id="m11-beam-status" class="lighthouse-reading" aria-live="polite">${status}</output>
    <p>Cermin ${Math.abs(angle)}° di atas garis mendatar ke kanan · sudut datang ${incidenceDeg}° · sudut pantul ${incidenceDeg}°.</p>
    <div class="lighthouse-actions">
      ${button('turn-more', 'Miringkan 5°', p.restored || angle === mirrorLimits.min)}
      ${button('turn-less', 'Landai 5°', p.restored || angle === mirrorLimits.max)}
      ${button('record-beam', p.recordedAngle !== null ? '✓ Jalur tercatat' : 'Periksa dan catat jalur', p.recordedAngle !== null, true)}
    </div>
  </div>`;
}

function journalReadings(p: LighthouseProgress) {
  const recorded = pendulumReading(p.halfSteps);
  const rayNote = p.recordedAngle === null ? 'Jalur belum dicatat'
    : `Berkas tiba di penerima. Kemiringan cermin ${Math.abs(p.recordedAngle)}°. Sudut datang dan pantul ${traceLighthouseBeam(p.recordedAngle).incidenceDeg}° dari garis normal.`;
  return `<dl class="lighthouse-log">
    <dt>Bandul</dt><dd>${p.periodSeconds === null ? 'Periode belum dicatat' : `${decimal.format(recorded.elapsedMs / 1000)} s ÷ ${recorded.cycles} ayunan = ${decimal.format(p.periodSeconds)} s per ayunan`}</dd>
    ${soundIds.map(id => {
      const s = soundReading(id);
      return `<dt>Sumber ${id}</dt><dd>${p.sounds[id] ? `${s.cycles} getaran / ${s.windowMs} ms = ${s.frequencyHz} Hz` : 'Belum dicatat'}</dd>`;
    }).join('')}
    <dt>Jalur cahaya</dt><dd>${rayNote}</dd>
  </dl>`;
}

export function createLighthouseUI(ctx: LighthouseContext) {
  let audioEnabled = false;
  let audio: AudioContext | undefined;
  let activeTone: OscillatorNode | undefined;
  const station = 'lighthouseStation';
  const book = 'lighthouseBook';
  const byId = <T extends HTMLElement = HTMLElement>(id: string) => document.querySelector<T>('#m11-' + id);
  function bind(id: string, action: () => void) {
    const el = byId<HTMLButtonElement>(id);
    if (el) el.onclick = action;
  }
  function stopAudio() {
    activeTone?.stop();
    activeTone = undefined;
  }
  function listen(source: SoundId) {
    if (!audioEnabled || !ctx.effectsEnabled()) return;
    try {
      audio ??= new AudioContext();
      stopAudio();
      const tone = audio.createOscillator();
      const volume = audio.createGain();
      const now = audio.currentTime;
      tone.frequency.value = soundReading(source).frequencyHz;
      volume.gain.setValueAtTime(0, now);
      volume.gain.linearRampToValueAtTime(.06, now + .03);
      volume.gain.setValueAtTime(.06, now + .36);
      volume.gain.linearRampToValueAtTime(0, now + .44);
      tone.connect(volume).connect(audio.destination);
      tone.onended = () => {
        tone.disconnect();
        volume.disconnect();
        if (activeTone === tone) activeTone = undefined;
      };
      activeTone = tone;
      tone.start();
      tone.stop(now + .45);
      void audio.resume().catch(() => {
        if (activeTone === tone) stopAudio();
        const status = byId('tone-message');
        if (status) status.textContent = 'Audio tidak tersedia. Gunakan grafik gelombang.';
      });
    } catch {
      const status = byId('tone-message');
      if (status) status.textContent = 'Audio tidak tersedia. Gunakan grafik gelombang.';
    }
  }
  function show(title: string, html: string) {
    ctx.open(title, `<div class="lighthouse-panel">${html}<p class="lab-message" id="m11-feedback" role="status"></p></div>`);
  }
  function apply(event: LighthouseEvent, render: () => void, place?: PlaceId) {
    const before = ctx.get();
    const focusId = document.activeElement instanceof HTMLElement ? document.activeElement.id : '';
    const panel = document.querySelector('#panel');
    const scroll = panel?.scrollTop ?? 0;
    const message = ctx.send(event, place);
    if (before !== ctx.get()) {
      render();
      if (panel) panel.scrollTop = scroll;
      const previous = document.getElementById(focusId);
      if (previous && !previous.matches(':disabled')) previous.focus({ preventScroll: true });
      else if (event.type === 'tick') byId('seconds')?.focus();
    }
    byId('feedback')!.textContent = message;
  }
  function mentor() {
    const p = ctx.get();
    show('Kak Lestari · Mercusuar dan Pesan Hilang',
      '<p>Penanda latihan di dermaga padam. Ukur irama bandul, bandingkan dua sumber bunyi, lalu atur cermin agar cahaya sampai ke penerima. Pakai data itu untuk memulihkan penanda dan menjelaskan hasilnya.</p>' +
      (p.accepted ? button('go-book', 'Menuju buku gelombang', false, true) : button('accept', 'Terima tugas M11', false, true)));
    bind('accept', () => apply({ type: 'accept' }, mentor, 'coastLestari'));
    bind('go-book', () => ctx.navigate(book));
  }
  function readingRoom() {
    const p = ctx.get();
    show('Buku Getaran, Bunyi, dan Cahaya', `<dl class="lighthouse-log">
      <dt>Periode (s)</dt><dd>Waktu satu getaran lengkap. Bagi waktu total dengan jumlah getaran lengkap.</dd>
      <dt>Frekuensi (Hz)</dt><dd>Getaran per detik. Pada waktu yang sama, sumber dengan lebih banyak getaran memiliki frekuensi lebih tinggi. Tinggi nada meningkat ketika frekuensi naik.</dd>
      <dt>Pemantulan (°)</dt><dd>Pada cermin datar, sudut datang sama dengan sudut pantul. Ukur kedua sudut dari garis normal, yang tegak lurus permukaan cermin.</dd>
      </dl>${!p.accepted ? button('go-mentor', 'Temui Kak Lestari dahulu') :
        p.read ? button('go-station', 'Menuju stasiun uji', false, true) : button('read', 'Catat bacaan', false, true)}`);
    bind('read', () => apply({ type: 'read' }, readingRoom, book));
    bind('go-mentor', () => ctx.navigate('coastLestari'));
    bind('go-station', () => ctx.navigate(station));
  }
  function bench(instrument?: Instrument) {
    const p = ctx.get();
    if (!p.read) {
      show('Stasiun Uji Mercusuar', '<p>Alat ukur virtual tersedia gratis di dermaga. Terima tugas dan catat bacaan untuk membukanya.</p>' +
        (p.accepted ? button('go-book', 'Menuju buku gelombang') : button('go-mentor', 'Temui Kak Lestari dahulu')));
      bind('go-book', () => ctx.navigate(book));
      bind('go-mentor', () => ctx.navigate('coastLestari'));
      return;
    }
    const active = instrument ?? (p.periodSeconds === null ? 'pendulum' : !soundIds.every(id => p.sounds[id]) ? 'sound' : 'mirror');
    const tabs = Object.entries(instruments).map(([id, label]) =>
      `<button id="m11-tab-${id}" class="secondary" aria-pressed="${id === active}">${label}</button>`).join('');
    const body = active === 'pendulum' ? pendulum(p) : active === 'sound' ? `<p>Bandingkan dua gelombang sinus pada skala waktu dan amplitudo yang sama. Amati grafik untuk mencatat keduanya.</p>
      <label class="check-label"><input type="checkbox" id="m11-audio" ${ctx.effectsEnabled()?'':'disabled'} ${ctx.effectsEnabled()&&audioEnabled ? 'checked' : ''}> Aktifkan audio ${ctx.effectsEnabled()?'':'· efek dimatikan di Pengaturan'}</label>
      <div class="lighthouse-sounds">${soundIds.map(id => soundCard(id, p, audioEnabled&&ctx.effectsEnabled())).join('')}</div>
      <p id="m11-tone-message" role="status"></p>` : mirror(p);
    show('Stasiun Uji Mercusuar', `<p>Model simulasi · ${lighthouseEvidenceCount(p)}/4 pengukuran tercatat.</p>
      <div class="lighthouse-actions" role="group" aria-label="Pilih alat">${tabs}</div>${body}
      ${p.restored ? '<p id="m11-restored" class="success-banner">✓ Penanda mercusuar menyala.</p>' + button('journal', 'Jelaskan hasil di Jurnal', false, true)
        : button('restore', 'Pulihkan penanda mercusuar', lighthouseEvidenceCount(p) !== 4, true)}`);
    for (const id of Object.keys(instruments) as Instrument[]) bind('tab-'+id, () => {
      bench(id);
      byId('tab-'+id)?.focus();
    });
    const atStation = (event: LighthouseEvent) => apply(event, () => bench(active), station);
    bind('tick', () => atStation({ type: 'tick', from: p.halfSteps }));
    const periodForm = byId<HTMLFormElement>('period');
    if (periodForm) periodForm.onsubmit = (e) => {
      e.preventDefault();
      const text = String(new FormData(periodForm).get('seconds')).trim();
      atStation({ type: 'period', seconds: /^\d+(?:[.,]\d+)?$/.test(text) ? Number(text.replace(',', '.')) : NaN });
    };
    const audioInput = byId<HTMLInputElement>('audio');
    if (audioInput) audioInput.onchange = () => {
      audioEnabled = audioInput.checked;
      if (!audioEnabled) stopAudio();
      for (const id of soundIds) byId<HTMLButtonElement>('listen-'+id)!.disabled = !audioEnabled;
    };
    for (const id of soundIds) {
      bind('listen-'+id, () => listen(id));
      bind('sound-'+id, () => atStation({ type: 'sound', source: id }));
    }
    bind('turn-more', () => atStation({ type: 'turn', from: p.mirrorAngle, direction: -1 }));
    bind('turn-less', () => atStation({ type: 'turn', from: p.mirrorAngle, direction: 1 }));
    bind('record-beam', () => atStation({ type: 'beam', angle: p.mirrorAngle }));
    bind('restore', () => atStation({ type: 'restore' }));
    bind('journal', journal);
  }
  function journal() {
    const p = ctx.get();
    const form = `<form id="m11-conclusion" class="form-grid">
      <label>Berdasarkan stopwatch, berapa periode bandul?
        <select name="period" required><option value="">Pilih periode</option><option value="6">6 s, sama dengan waktu total</option><option value="1.5">1,5 s, waktu total dibagi 4</option><option value="0.75">0,75 s, waktu satu lintasan</option></select>
      </label>
      <label>Sumber mana yang bernada lebih tinggi?
        <select name="sound" required><option value="">Pilih sumber</option><option value="A">A, karena lebih sedikit getaran pada rentang yang sama</option><option value="B">B, karena lebih banyak getaran pada rentang yang sama</option></select>
      </label>
      <label>Bagaimana cermin membuat berkas tiba di penerima?
        <select name="light" required><option value="">Pilih penjelasan</option><option value="straight">Berkas diteruskan lurus melewati cermin</option><option value="reflection">Berkas dipantulkan. Sudut datang sama dengan sudut pantul dari garis normal.</option></select>
      </label>
      ${button('finish', 'Simpan kesimpulan', false, true)}
    </form>`;
    show('Jurnal · Mercusuar dan Pesan Hilang', journalReadings(p) + (p.completed ?
      '<div class="success-banner">✓ M11 selesai · 100 XP dan 100 Koin Sains</div><p>Satu ayunan memerlukan 1,5 s. Sumber B bernada lebih tinggi. Cermin memantulkan berkas ke penerima dengan sudut datang dan sudut pantul yang sama dari garis normal.</p>' :
      p.restored ? form : '<p>Pulihkan penanda di stasiun uji untuk menulis kesimpulan.</p>' + button('go-station', 'Menuju stasiun uji')));
    bind('go-station', () => ctx.navigate(station));
    const el = byId<HTMLFormElement>('conclusion');
    if (el) el.onsubmit = (e) => {
      e.preventDefault();
      const data = new FormData(el);
      const answer = { period: String(data.get('period')), sound: String(data.get('sound')), light: String(data.get('light')) };
      apply({ type: 'finish', answer }, journal);
    };
  }
  return { mentor, book: readingRoom, bench, journal, stopAudio };
}
