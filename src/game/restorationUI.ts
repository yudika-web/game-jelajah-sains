import type { PlaceId } from '../data/content';
import {
  restorationIds, restorationIndicators, restorationIntervalMinutes, restorationIntervals, restorationLimits,
  type RestorationId,
} from '../data/restorationContent';
import {
  auditCount, auditValues, restorationImproved, withoutInterventions, type RestorationEvent, type RestorationProgress,
} from './restorationMission';

interface Context {
  get(): RestorationProgress;
  send(event: RestorationEvent): Promise<string>;
  open(title: string, html: string): void;
  navigate(place: PlaceId): void;
}

const number = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 3 });
const format = (id: RestorationId, value: number) => `${number.format(value / restorationIndicators[id].scale)} ${restorationIndicators[id].unit}`;
const button = (id: string, label: string, primary = false, disabled = false) =>
  `<button id="m20-${id}" type="button" class="${primary ? 'primary' : 'secondary'}" ${disabled ? 'disabled' : ''}>${label}</button>`;

function auditTable(p: RestorationProgress) {
  return `<table class="restoration-table" aria-label="Data audit awal"><caption>Data audit awal</caption>
    <thead><tr><th scope="col">Indikator</th><th scope="col">Awal</th><th scope="col">Acuan</th></tr></thead>
    <tbody>${restorationIds.map(id => {
      const data = p.audits[id];
      const item = restorationIndicators[id];
      return `<tr><th scope="row">${item.title}</th><td>${data ? format(id, data.initial) : 'Belum dicatat'}</td>
        <td>${data ? format(id, data.reference) : '—'}</td></tr>`;
    }).join('')}</tbody>
    </table>`;
}

function auditSource(id: RestorationId, p: RestorationProgress) {
  const item = restorationIndicators[id];
  const origin = p.audits[id]?.origin;
  return `<p><strong>${item.region}</strong> · ${item.source}.</p><p>Pembanding · ${item.comparison}.</p>` +
    (origin ? `<p>Catatan berasal dari ${origin === 'class' ? 'paket awal kelas' : 'audit lapangan'}.</p>` : '');
}

function reasons(p: RestorationProgress) {
  const { waste, water, energy } = p.audits;
  if (!waste || !water || !energy) return [];
  return [
    ['waste', `Sampah tercampur ${format('waste', waste.initial)} melebihi acuan ${format('waste', waste.reference)}.`],
    ['water', `Cadangan air ${format('water', water.initial)} berada di bawah acuan ${format('water', water.reference)}.`],
    ['energy', `Energi tersimpan ${format('energy', energy.initial)} berada di bawah acuan ${format('energy', energy.reference)}.`],
  ] as const;
}

function summary(p: RestorationProgress) {
  const initial = auditValues(p);
  const history = p.trial?.history;
  const last = history?.at(-1);
  if (!initial || !history || !last) return '';
  const ended = history.length === restorationIntervals;
  const noAction = ended ? withoutInterventions(initial) : null;
  return `<section class="restoration-section">
    <h3>Lembar ringkasan · ${last.minutes} menit virtual</h3>
    <p>Rencana · ${p.selected.map(id => restorationIndicators[id].action).join(' · ')}.</p>
    <table class="restoration-table" aria-label="Perbandingan kondisi awal dan hasil"><thead><tr>
      <th scope="col">Indikator</th><th scope="col">Awal</th><th scope="col">${ended ? 'Akhir' : 'Saat ini'}</th>
    </tr></thead><tbody>${restorationIds.map(id => {
      const before = initial[id], after = last.values[id];
      const state = before === after ? 'Tetap' : restorationImproved(id, before, after) ? 'Membaik' : 'Memburuk';
      return `<tr data-restoration-indicator="${id}"><th scope="row">${restorationIndicators[id].title}</th>
        <td>${format(id, before)}</td><td><strong>${format(id, after)}</strong><small>${state}</small></td></tr>`;
    }).join('')}</tbody></table>
    <div class="restoration-captions"><p>Sampah yang dipilah · ${format('waste', history.reduce((sum, tick) => sum + tick.sortedG, 0))}</p>
    <p>Energi yang belum terpenuhi · ${format('energy', history.reduce((sum, tick) => sum + tick.energyUnmetMWh, 0))}</p></div>
    <details><summary>Pembacaan per interval${noAction ? ' dan skenario tanpa tindakan' : ''}</summary>
      <table class="restoration-table"><thead><tr><th scope="col">Menit</th>${restorationIds.map(id => `<th scope="col">${restorationIndicators[id].title}</th>`).join('')}</tr></thead>
      <tbody>${history.map(tick => `<tr><th scope="row">${tick.minutes}</th>${restorationIds.map(id => `<td>${format(id, tick.values[id])}</td>`).join('')}</tr>`).join('')}
      ${noAction ? `<tr><th scope="row">Akhir tanpa tindakan</th>${restorationIds.map(id => `<td>${format(id, noAction[id])}</td>`).join('')}</tr>` : ''}</tbody>
      </table>
    </details>
  </section>`;
}

function reportForm(p: RestorationProgress) {
  return `<form id="m20-report" class="restoration-form">
    <label>Prioritas tindakan<select name="priority" required><option value="">Pilih prioritas</option>
      ${p.selected.map(id => `<option value="${id}">${restorationIndicators[id].title}</option>`).join('')}
    </select></label>
    <fieldset><legend>Alasan berdasarkan audit</legend>
      ${reasons(p).map(([id, text]) => `<label class="restoration-choice"><input type="radio" name="reason" value="${id}" required>${text}</label>`).join('')}
    </fieldset>
    <fieldset><legend>Satu keterbatasan</legend>
      ${[...Object.entries(restorationLimits), ['universal', 'Angka ini berlaku pasti untuk semua wilayah.']].map(([key, text]) =>
        `<label class="restoration-choice"><input type="radio" name="limit" value="${key}" required>${text}</label>`).join('')}
    </fieldset>
    <button class="primary">Simpan laporan</button></form>`;
}

export function createRestorationUI(ctx: Context) {
  const element = <T extends HTMLElement = HTMLElement>(id: string) => document.querySelector<T>('#m20-' + id);
  function click(id: string, action: () => void) {
    const control = element<HTMLButtonElement>(id);
    if (control) control.onclick = action;
  }
  function show(title: string, content: string) {
    ctx.open(title, `<div class="restoration-panel">${content}<p id="m20-feedback" role="status" class="lab-message"></p></div>`);
  }
  async function apply(event: RestorationEvent, render: () => void) {
    const feedback = element('feedback');
    if (!feedback) return;
    const panel = document.querySelector<HTMLDialogElement>('#panel');
    const focused = document.activeElement?.id;
    const before = ctx.get();
    const buttons = [...feedback.parentElement!.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')];
    for (const button of buttons) button.disabled = true;
    const message = await ctx.send(event);
    if (!feedback.isConnected || !panel?.open) return;
    if (before !== ctx.get()) render();
    else for (const button of buttons) button.disabled = false;
    element('feedback')!.textContent = message;
    if (focused) document.getElementById(focused)?.focus({ preventScroll: true });
  }
  function classPack() {
    const p = ctx.get();
    const ready = auditCount(p) === restorationIds.length;
    show('Paket awal kelas · M20', '<p>Mulai proyek dengan data awal sampah, air, dan energi serta tiga sumber pembanding.</p>' +
      (ready ? '<p>Ketiga data audit tersedia.</p>' + button('journal', 'Buka proyek', true)
        : button('load-pack', 'Gunakan paket data awal', true)));
    click('load-pack', () => void apply({ type: 'classPack', revision: p.revision }, journal));
    click('journal', journal);
  }
  function mentor() {
    const p = ctx.get();
    show('Bu Nara · Pulihkan Wilayah Jelajah',
      '<p>Wilayah memiliki tiga kebutuhan. Catat sampah, cadangan air, dan energi serta sumber pembandingnya. Gunakan dua tindakan, jalankan simulasi, lalu jelaskan satu prioritas dan satu keterbatasan.</p>' +
      (p.accepted ? button('journal', 'Buka proyek', true) : button('accept', 'Mulai proyek', true)) +
      button('pack', 'Gunakan paket awal kelas'));
    click('accept', () => void apply({ type: 'accept', revision: p.revision }, journal));
    click('journal', journal);
    click('pack', classPack);
  }
  function audit(id: RestorationId) {
    const p = ctx.get(), item = restorationIndicators[id];
    show('Audit ' + item.title.toLowerCase(), auditSource(id, p) +
      `<table class="restoration-table"><caption>Pembacaan awal proyek M20</caption><tbody>
        <tr><th scope="row">Lokasi audit</th><td>${format(id, item.initial)}</td></tr>
        <tr><th scope="row">Lokasi pembanding</th><td>${format(id, item.reference)}</td></tr>
      </tbody></table>` +
      (p.audits[id] ? '<p>Data awal sudah tercatat.</p>' : p.accepted ? button('record', 'Catat data awal', true) :
        '<p>Mulai proyek bersama Bu Nara untuk mencatat data.</p>') + button('journal', 'Buka Jurnal M20'));
    click('record', () => void apply({ type: 'audit', revision: p.revision, id }, () => audit(id)));
    click('journal', journal);
  }
  function journal() {
    const p = ctx.get(), { trial } = p;
    if (!p.accepted) {
      show('Jurnal · Pulihkan Wilayah Jelajah', '<p>Temui Bu Nara atau buka paket untuk memulai proyek.</p>' +
        button('mentor', 'Menuju Bu Nara', true) + button('pack', 'Paket awal kelas'));
      click('mentor', () => ctx.navigate('nara'));
      click('pack', classPack);
      return;
    }

    const ready = auditCount(p) === restorationIds.length;
    const final = trial?.history.length === restorationIntervals;
    const sources = `<details ${ready ? '' : 'open'}><summary>Sumber audit dan pembanding</summary>
      ${restorationIds.map(id => `<div class="restoration-source"><strong>${restorationIndicators[id].title}</strong>${auditSource(id, p)}
        ${button('visit-' + id, 'Menuju lokasi ' + restorationIndicators[id].title.toLowerCase())}</div>`).join('')}</details>`;
    const plan = `<h3>Pilih dua tindakan · ${p.selected.length}/2</h3>
      <div class="restoration-plan">${restorationIds.map(id => {
        const item = restorationIndicators[id];
        return `<button type="button" class="secondary" id="m20-select-${id}" aria-pressed="${p.selected.includes(id)}">
          <strong>${item.action}</strong><small>${item.effect}</small></button>`;
      }).join('')}</div>` + button('start', 'Mulai simulasi', true, p.selected.length !== 2);
    const auditSection = auditTable(p) + sources;
    const currentRun = trial ? `<p>Interval tersimpan · ${trial.history.length}/${restorationIntervals}. Setiap interval berlangsung ${restorationIntervalMinutes} menit virtual.</p>` +
      summary(p) + (final ? reportForm(p) : button('advance', `Majukan ${restorationIntervalMinutes} menit`, true)) + button('retry', 'Ulangi rencana') : '';
    const missing = '<p>Data awal belum lengkap. Catat ketiga indikator sebelum memilih tindakan.</p>' +
      button('start', 'Mulai simulasi', true, true) + button('pack', 'Paket awal kelas');
    const recorded = p.report ? '<div class="success-banner">M20 selesai · 100 XP dan 100 Koin Sains</div>' +
      summary(p) + `<section class="restoration-section"><h3>Alasan dan keterbatasan</h3>
      <p><strong>Prioritas</strong> · ${restorationIndicators[p.report.priority].title}</p>
      <p>${reasons(p).find(([id]) => id === p.report?.reason)?.[1]}</p>
      <p><strong>Keterbatasan</strong> · ${restorationLimits[p.report.limit]}</p></section>` : '';
    show('Jurnal · Pulihkan Wilayah Jelajah', (recorded || (trial ? currentRun : ready ? plan : missing)) + auditSection);
    const send = (event: RestorationEvent) => void apply(event, journal);
    for (const id of restorationIds) {
      click('visit-' + id, () => ctx.navigate(restorationIndicators[id].place));
      click('select-' + id, () => send({ type: 'select', revision: p.revision, id }));
    }
    click('pack', classPack);
    click('start', () => send({ type: 'start', revision: p.revision }));
    if (!trial) return;
    click('advance', () => send({ type: 'step', revision: p.revision, id: trial.id, index: trial.history.length }));
    click('retry', () => {
      show('Ulangi rencana M20', '<p>Kosongkan hasil uji aktif untuk menyusun atau menjalankan ulang dua tindakan? Data audit tetap tersedia.</p>' +
        button('retry-confirm', 'Ulangi rencana', true) + button('retry-cancel', 'Kembali'));
      click('retry-confirm', () => send({ type: 'retry', revision: p.revision, id: trial.id }));
      click('retry-cancel', journal);
    });
    const form = element<HTMLFormElement>('report');
    if (form) form.onsubmit = event => {
      event.preventDefault();
      const data = new FormData(form);
      send({ type: 'finish', revision: p.revision, id: trial.id, priority: String(data.get('priority')),
        reason: String(data.get('reason')), limit: String(data.get('limit')) });
    };
  }
  return { mentor, journal, audit, classPack };
}
