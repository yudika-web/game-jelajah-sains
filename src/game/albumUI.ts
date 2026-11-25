import type { PlaceId } from '../data/content';
import { albumGroups, albumIds, albumSpecimens, albumTitle, albumTraits, legacyAlbumNotes, type AlbumId } from '../data/albumContent';
import { hasAlbumClassification, type AlbumEvent, type AlbumProgress } from './albumMission';
import { albumIllustration } from './albumIllustration';

interface Options {
  get(): AlbumProgress;
  send(event: AlbumEvent, place: PlaceId): boolean;
  open(title: string, html: string): void;
  navigate(place: PlaceId): void;
}

const textButton = (id: string, label: string) => `<button type="button" class="primary" id="${id}">${label}</button>`;
const choices = (data: Record<string, string>) => '<option value="">Pilih…</option>' +
  Object.entries(data).map(([id, label]) => `<option value="${id}">${label}</option>`).join('');

function entries(p: AlbumProgress) {
  const displayed = p.completed ? albumIds.filter(id => p.observations[id]) : albumIds;
  return `<ul>${displayed.map(id => {
    const specimen = albumSpecimens[id], evidence = p.observations[id], classification = p.classification?.[id];
    const notes = evidence === 'legacy' ? legacyAlbumNotes[id] : undefined;
    return `<li><strong>${specimen.label}</strong> · ${notes ? 'catatan v23' : evidence ? albumTraits[specimen.reason] : 'Belum tercatat'}
      ${classification ? ` · ${albumGroups[classification.group]}` : ''}
      ${notes ? `<ul>${notes.map(note => `<li>${note}</li>`).join('')}</ul>` : ''}</li>`;
  }).join('')}</ul>`;
}

export function createAlbumUI(o: Options) {
  const find = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T | null;
  function bind(id: string, action: () => void) {
    const element = find(id);
    if (element) element.onclick = action;
  }

  function mentor() {
    const p = o.get();
    const intro = '<p>Amati ciri organisme dari jalur aman. Bentuk daun, jumlah kaki, dan struktur tubuh membantu kita mengelompokkan temuan. Teropong tersedia gratis di pos.</p>';
    const classified = hasAlbumClassification(p.classification, albumIds);
    const next = albumIds.find(id => !p.observations[id]);
    let content = intro;
    if (p.completed) {
      content = `<div class="success-banner">M05 selesai · 100 XP · 100 Koin Sains sekali</div>${entries(p)}`;
    } else if (classified) {
      content = `<p>Coba jelaskan dasar pengelompokanmu sebelum menyerahkan album.</p>
        <form id="album-conclude" class="form-grid">
          <label>Mengapa capung dan laba-laba ditempatkan dalam kelompok berbeda?
            <select name="conclusion" required><option value="">Pilih…</option>
              <option value="leg-count">Capung punya enam kaki dan laba-laba delapan.</option>
              <option value="site">Keduanya diamati di lokasi berbeda.</option>
            </select>
          </label>
          <button class="primary">Serahkan album</button><p id="album-feedback" role="status"></p>
        </form>`;
    } else if (!p.accepted) {
      content += textButton('album-accept', 'Terima album');
    } else if (!p.scope) {
      content += textButton('album-borrow', 'Pinjam teropong');
    } else {
      content += next ? textButton('album-next', `Ke ${albumSpecimens[next].location}`)
        : textButton('album-next', 'Ke Pondok Riset');
    }
    o.open(`Pak Damar · ${albumTitle}`, content);
    bind('album-accept', () => { if (o.send({ type: 'accept' }, 'damar')) mentor(); });
    bind('album-borrow', () => { if (o.send({ type: 'borrow' }, 'damar')) mentor(); });
    bind('album-next', () => o.navigate(next ?? 'forestResearch'));
    const conclusion = find<HTMLFormElement>('album-conclude');
    if (conclusion) conclusion.onsubmit = event => {
      event.preventDefault();
      const answer = String(new FormData(conclusion).get('conclusion'));
      if (o.send({ type: 'finish', conclusion: answer }, 'damar')) mentor();
      else find('album-feedback')!.textContent = 'Bandingkan jumlah kaki yang tercatat pada kedua organisme.';
    };

  }

  function observe(id: AlbumId, phase: 'arrive' | 'use' | 'observe' = 'arrive') {
    const p = o.get(), specimen = albumSpecimens[id], recorded = !!p.observations[id];
    let content = '<p>Ambil posisi di ceruk aman. Amati organisme dari sini.</p>';
    if (recorded) content = `${albumIllustration(id)}<p id="album-recorded" role="status">Ciri tercatat di album.</p>`;
    else if (p.completed) content = `${albumIllustration(id)}<p>Album profil ini sudah diserahkan.</p>`;
    else if (!p.scope) content += '<p>Pinjam teropong gratis dari Pak Damar.</p>' + textButton('album-mentor', 'Ke Pak Damar');
    else if (phase === 'arrive') content += textButton('album-use', 'Pakai Alat');
    else if (phase === 'use') content += '<p>Teropong siap. Arahkan pandangan pada model.</p>' + textButton('album-observe', 'Amati');
    else content = `${albumIllustration(id)}
      <form id="album-record-form" class="form-grid"><label>Ciri yang terlihat<select name="trait" required>${choices(albumTraits)}</select></label>
        <button class="primary">Catat</button><p id="album-feedback" role="status"></p>
      </form>`;
    o.open(`${specimen.label} · ${specimen.location}`, content);
    bind('album-mentor', () => o.navigate('damar'));
    bind('album-use', () => observe(id, 'use'));
    bind('album-observe', () => observe(id, 'observe'));
    const form = find<HTMLFormElement>('album-record-form');
    if (form) form.onsubmit = event => {
      event.preventDefault();
      const trait = String(new FormData(form).get('trait'));
      if (o.send({ type: 'record', id, trait }, id)) observe(id);
      else find('album-feedback')!.textContent = specimen.hint;
    };
  }

  function classify() {
    const p = o.get(), count = Object.keys(p.observations).length;
    const guide = `<details open><summary>Kunci klasifikasi</summary><ul>${albumIds.map(id => {
      const { group, reason } = albumSpecimens[id];
      return `<li>${albumTraits[reason]} → ${albumGroups[group]}</li>`;
    }).join('')}</ul></details>`;
    let content = guide;
    if (p.completed || hasAlbumClassification(p.classification, albumIds)) {
      content = `<p id="album-classified">${p.completed ? 'Album sudah diserahkan.' : 'Klasifikasi sah. Tunjukkan album kepada Pak Damar.'}</p>${entries(p)}`;
      if (!p.completed) content += textButton('album-mentor', 'Ke Pak Damar');
    } else if (!p.accepted) {
      content += textButton('album-mentor', 'Ke Pak Damar');
    } else if (!p.guide) {
      content += textButton('album-read', 'Catat bacaan kunci');
    } else if (count < albumIds.length) {
      content += `<p>Tercatat ${count}/${albumIds.length}. Lengkapi pengamatan dari Peta.</p>${entries(p)}`;
    } else {
      content += `<details><summary>Ciri dari album</summary>${entries(p)}</details>
        <form id="album-groups" class="form-grid">${albumIds.map(id => `<fieldset>
          <legend>${albumSpecimens[id].label}</legend>
          <label>Kelompok<select name="${id}-group" required>${choices(albumGroups)}</select></label>
          <label>Ciri pendukung<select name="${id}-reason" required>${choices(albumTraits)}</select></label></fieldset>`).join('')}
          <button class="primary">Periksa klasifikasi</button><p id="album-feedback" role="status"></p>
        </form>`;
    }
    o.open('Pondok Riset · Kunci klasifikasi', content);
    bind('album-mentor', () => o.navigate('damar'));
    bind('album-read', () => { if (o.send({ type: 'read' }, 'forestResearch')) classify(); });
    const form = find<HTMLFormElement>('album-groups');
    if (form) form.onsubmit = event => {
      event.preventDefault();
      const data = new FormData(form);
      const answers = Object.fromEntries(albumIds.map(id => [id, { group: data.get(`${id}-group`), reason: data.get(`${id}-reason`) }]));
      const wrong = albumIds.find(id => answers[id].group !== albumSpecimens[id].group || answers[id].reason !== albumSpecimens[id].reason);
      if (wrong) find('album-feedback')!.textContent = `Bandingkan catatan ${albumSpecimens[wrong].label.toLowerCase()} dengan kunci klasifikasi.`;
      else if (o.send({ type: 'classify', answers }, 'forestResearch')) classify();
    };
  }

  function journal() {
    const p = o.get();
    const conclusion = p.conclusion ? '<p>Kesimpulan: capung memiliki enam kaki dan laba-laba delapan.</p>' : '';
    o.open(`Jurnal · ${albumTitle}`, `<p>${Object.keys(p.observations).length} pengamatan tercatat. ${p.completed ? 'Album diserahkan.' : ''}</p>${entries(p)}${conclusion}`);
  }

  return { mentor, observe, classify, journal };
}
