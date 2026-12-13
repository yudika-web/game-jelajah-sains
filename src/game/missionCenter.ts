import {secretOpen} from './tideVault';
import { isOrbitId, orbit, orbitComplete, orbitIds, type OrbitId } from './orbit';
import { isRidgeId, ridge, ridgeComplete, ridgeIds, type RidgeId } from './resonance';
import { estuary, estuaryComplete, estuaryIds, isEstuaryId, type EstuaryId } from './estuary';
import { chapterOne, chapterOneIds, chapterComplete, nextChapterOne, type ChapterMission } from './chapterOne';
import { regions } from '../data/regions';
import { classLaunch } from './classroom';
import type { GameState, MissionId } from './gameState';
import { missionRecords } from './missionRecords';

const statuses = { new: 'Belum dimulai', active: 'Sedang berjalan', done: 'Selesai', planned: 'Akan datang' };
type Status = keyof typeof statuses;
const kinds = { main: 'Misi utama', side: 'Misi sampingan', logistics: 'Logistik', story: 'Ekspedisi' };
type Kind = keyof typeof kinds;
const keywords: Partial<Record<MissionId,string>> = {
  M01:'metode ilmiah kekeruhan', M02:'perubahan wujud massa jenis', M03:'suhu kalor pemuaian',
  M04:'gerak gaya kendaraan', M05:'klasifikasi organisme teropong', M06:'ekologi jaring makanan',
  M07:'tata surya rotasi revolusi fase bulan', M08:'mikroskop sel', M09:'pencernaan pernapasan peredaran ekskresi',
  M10:'usaha energi katrol bidang miring', M11:'getaran gelombang cahaya bunyi', M12:'pemisahan campuran filtrasi',
  M13:'lapisan bumi lempeng mitigasi', M14:'pertumbuhan perkembangan', M15:'saraf reproduksi homeostasis',
  'M16-E1':'tekanan hidrostatis ROV', 'M16-E4':'gaya apung', 'M17-E1':'listrik rangkaian',
  'M17-E2':'magnet listrik', 'M17-E3':'energi alternatif', M18:'reaksi kimia', M19:'pewarisan bioteknologi',
  M20:'lingkungan sampah air energi',
};
type Entry = { id: MissionId | 'A13' | 'A14' | 'A03' | 'A00' | ChapterMission | EstuaryId | RidgeId | OrbitId; title: string; region: keyof typeof regions; kind: Kind; status: Status };

export function openMissionCenter(
  container: HTMLElement,
  choices: readonly (readonly [MissionId, string])[],
  game: GameState,
  inClass: boolean,
  train: () => void,
  canopy: () => void,
  chapter: (id:ChapterMission) => void,
  coastChapter: (id:EstuaryId) => void,
  ridgeChapter: (id:RidgeId) => void,
  orbitChapter: (id:OrbitId) => void,
  vault: (secret:boolean) => void,
  launch: (id: MissionId, completed: boolean) => void,
) {
  const entries: Entry[] = choices.map(([id, title]) => {
    const progress = game[missionRecords[id].property];
    return {
      id, title: title.split(' · ').slice(1).join(' · '),
      region: classLaunch(id, 'post').region,
      kind: id.startsWith('S') ? 'side' : id.startsWith('W') ? 'logistics' : 'main',
      status: progress.completed ? 'done' : ('accepted' in progress ? progress.accepted : progress.history.length > 0) ? 'active' : 'new',
    };
  });
  if (!inClass) entries.unshift({ id:'A00', title:'Arena Latihan Rimba', region:'rimba', kind:'story',
    status: game.expedition.checkpoint === 'complete' ? 'done' : game.expedition.checkpoint === 'new' ? 'new' : 'active' });
  if (!inClass) {
    const runs=game.expedition.canopy;
    entries.unshift({id:'A03',title:'Suar Padam di Rimba',region:'rimba',kind:'story',
      status:runs?.campaign?.step==='complete' ? 'done' : runs?.campaign ? 'active' : runs?.solo?.step==='complete' ? 'done' : runs?.solo ? 'active' : 'new'});
  }

  if(!inClass) for (const id of [...chapterOneIds].reverse()) {
    const info=chapterOne[id], progress=game.expedition.chapterOne;
    entries.unshift({id,title:info.title,region:info.region,kind:'story',
      status:chapterComplete(progress,id) ? 'done' : progress?.[id] ? 'active' : 'new'});
  }
  const coastProgress=game.expedition.estuary;
  if (!inClass) for (const id of estuaryIds) {
    entries.push({id,title:estuary[id].title,region:estuary[id].region,kind:'story',
      status:estuaryComplete(coastProgress,id)?'done':coastProgress?.[id]?'active':'new'});
  }
  const ridgeProgress=game.expedition.ridge;
  if(!inClass) for(const id of ridgeIds) {
    entries.push({id,title:ridge[id].title,region:ridge[id].region,kind:'story',
      status:ridgeComplete(ridgeProgress,id)?'done':ridgeProgress?.[id]?'active':'new'});
  }
  const nextRidge=ridgeIds.find(id=>!ridgeComplete(ridgeProgress,id))??'A09';
  const orbitProgress=game.expedition.orbit;
  if(!inClass) for(const id of orbitIds) {
    entries.push({id,title:orbit[id].title,region:orbit[id].region,kind:'story',
      status:orbitComplete(orbitProgress,id)?'done':orbitProgress?.[id]?'active':'new'});
  }
  const nextOrbit=orbitIds.find(id=>!orbitComplete(orbitProgress,id))??'A12';
  const visit=game.expedition.vault;
  if(!inClass){
    entries.push({id:'A13',title:'Kubah Pasang',region:'coast',kind:'story',status:visit?.stage===5?'done':visit?'active':'new'});
    if(visit&&secretOpen(visit))entries.push({id:'A14',title:'Nyanyian Karang',region:'coast',kind:'story',status:visit.secret?'done':'new'});
  }
  entries.sort((a,b)=>a.id.localeCompare(b.id));
  const nextCoast=estuaryIds.find(id=>!estuaryComplete(coastProgress,id))??'A06';
  const next=nextChapterOne(game.expedition.chapterOne);

  container.innerHTML = `<section class="mission-center">
    ${inClass?'':`<button type="button" id="tide-entry">A13 · Kubah Pasang · ${visit?.stage===5?'Pilih ruang':visit?'Lanjutkan':'Masuk dungeon'} ›</button>`}
    ${inClass ? '' : `<div class="mission-result-summary"><strong>Bab I · Suar Rimba</strong><button type="button" id="chapter-next" class="secondary">${game.expedition.canopy?.campaign?.step==='complete' && next==='A03'?'Tinjau':'Mainkan'} ${next}</button></div>`}
    ${inClass ? '' : `<div class="mission-result-summary"><strong>Bab II · Sungai dan Pesisir</strong><button type="button" id="estuary-next" class="secondary">${estuaryComplete(coastProgress,nextCoast)?'Tinjau bab':'Mainkan'} ${nextCoast}</button></div>`}
    ${inClass ? '' : `<div class="mission-result-summary"><strong>Bab III · Bengkel dan Geopark</strong><button type="button" id="ridge-next" class="secondary">${ridgeComplete(ridgeProgress,nextRidge)?'Tinjau bab':'Mainkan'} ${nextRidge}</button></div>`}
    ${inClass ? '' : `<div class="mission-result-summary"><strong>Bab IV · Antariksa dan Kota</strong><button type="button" id="orbit-next" class="secondary">${orbitComplete(orbitProgress,nextOrbit)?'Tinjau bab':'Mainkan'} ${nextOrbit}</button></div>`}
    ${inClass ? '' : '<button type="button" class="secondary" data-instrument="cellScope">Galeri alat 3D</button>'}
    <label>Cari misi<input id="mission-search" type="search" placeholder="Contoh: M12 atau pemisahan"></label>
    <div class="mission-center-filters">
      <div><label for="mission-kind">Jenis</label><select id="mission-kind"><option value="">Semua</option></select></div>
      <div><label for="mission-region">Wilayah awal</label><select id="mission-region"><option value="">Semua</option></select></div>
      <div><label for="mission-status">Progres</label><select id="mission-status"><option value="">Semua</option></select></div>
    </div>
    <p class="mission-result-summary"><span id="mission-result-count" role="status"></span>
      <button id="mission-clear" type="button" class="secondary">Hapus filter</button></p>
    <p id="mission-launch-feedback" role="alert" hidden></p>
    <ul class="mission-results" id="mission-results" aria-label="Daftar misi"></ul>
  </section>`;
  const gate=container.querySelector<HTMLButtonElement>('#tide-entry');
  if(gate)gate.onclick=()=>vault(false);
  const chapterButton=container.querySelector<HTMLButtonElement>('#chapter-next');
  if(chapterButton) chapterButton.onclick=()=>next==='A03'?canopy():chapter(next);
  const coastButton=container.querySelector<HTMLButtonElement>('#estuary-next');
  if(coastButton) coastButton.onclick=()=>coastChapter(nextCoast);
  const ridgeButton=container.querySelector<HTMLButtonElement>('#ridge-next');
  if(ridgeButton) ridgeButton.onclick=()=>ridgeChapter(nextRidge);
  const orbitButton=container.querySelector<HTMLButtonElement>('#orbit-next');
  if(orbitButton) orbitButton.onclick=()=>orbitChapter(nextOrbit);
  const query = container.querySelector<HTMLInputElement>('#mission-search')!;
  const kind = container.querySelector<HTMLSelectElement>('#mission-kind')!;
  const region = container.querySelector<HTMLSelectElement>('#mission-region')!;
  const status = container.querySelector<HTMLSelectElement>('#mission-status')!;
  const results = container.querySelector<HTMLUListElement>('#mission-results')!;
  const count = container.querySelector('#mission-result-count')!;
  const clear = container.querySelector<HTMLButtonElement>('#mission-clear')!;
  for (const [key,label] of Object.entries(kinds)) kind.add(new Option(label,key));
  for (const [key,value] of Object.entries(regions)) region.add(new Option(value.name,key));
  for (const [key,label] of Object.entries(statuses)) status.add(new Option(label,key));

  function render() {
    const terms = query.value.toLocaleLowerCase('id-ID').trim().split(/\s+/);
    const matches = entries.filter(entry => {
      const haystack = `${entry.id} ${entry.title} ${regions[entry.region].name} ${entry.id==='A13'?'dungeon boss rajapit mutiara rahasia':entry.id==='A14'?'rahasia melodi karang':entry.id === 'A00' ? 'drone patroli sulur pelontar perisai pulsa' : entry.id === 'A03' ? 'boss penjaga kanopi jembatan pak damar' : entry.id==='A01' || entry.id==='A02' ? chapterOne[entry.id].keywords : isEstuaryId(entry.id) ? estuary[entry.id].keywords : isRidgeId(entry.id) ? ridge[entry.id].keywords : isOrbitId(entry.id) ? orbit[entry.id].keywords : keywords[entry.id] ?? ''}`.toLocaleLowerCase('id-ID');
      return (!kind.value || entry.kind === kind.value) && (!region.value || entry.region === region.value)
        && (!status.value || entry.status === status.value) && terms.every(term => haystack.includes(term));
    });
    count.textContent = matches.length ? `${matches.length} hasil` : 'Tidak ada misi yang cocok.';
    results.replaceChildren(...matches.map(entry => {
      const row = document.createElement('li');
      const copy = document.createElement('div');
      const title = document.createElement('strong');
      const meta = document.createElement('small');
      title.textContent = `${entry.id} · ${entry.title}`;
      meta.textContent = `${regions[entry.region].name} · ${statuses[entry.status]}${game.world.activeMission === entry.id ? ' · Misi aktif' : ''}`;
      if(entry.id==='A03' && game.expedition.canopy?.solo?.step==='complete') meta.textContent+=' · Mandiri selesai';
      copy.append(title,meta);
      row.append(copy);
      const id = entry.id;
      {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'secondary';
        button.textContent = id === 'A00' && entry.status === 'done' ? 'Latih ulang' : inClass ? 'Pilih' : entry.status === 'active' ? 'Lanjutkan' : entry.status === 'done' ? 'Tinjau' : 'Mulai di pos';
        button.setAttribute('aria-label', `${button.textContent} ${id}`);
        button.onclick = id==='A13'||id==='A14' ? ()=>vault(id==='A14') : id === 'A00' ? train : id === 'A03' ? canopy : id==='A01' || id==='A02' ? () => chapter(id) : isEstuaryId(id) ? () => coastChapter(id) : isRidgeId(id) ? () => ridgeChapter(id) : isOrbitId(id) ? () => orbitChapter(id) : () => launch(id, entry.status === 'done');
        row.append(button);
      }
      return row;
    }));
  }
  query.oninput = render;
  kind.onchange = region.onchange = status.onchange = render;
  clear.onclick = () => { query.value = kind.value = region.value = status.value = ''; render(); query.focus(); };
  render();
  if (!matchMedia('(pointer: coarse)').matches) query.focus({preventScroll:true});
}
