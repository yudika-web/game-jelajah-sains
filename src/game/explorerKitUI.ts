import './explorerKit.css';
import {canBuild,changeKit,materials,missingSite,moduleIds,modules,skillIds,skills,
  type Kit,type KitAction,type ModuleId,type Profile,type SkillId} from './explorerKit';
import {patrolXP} from './trainingArena';
import type {PatrolRegion} from './patrol';

interface Context {
  profile:()=>Profile;
  open:(title:string,html:string,kicker:string)=>void;
  back:()=>void;
  save:(kit:Kit)=>Promise<boolean>;
  route:(region:PatrolRegion)=>boolean;
}
const names=['Perintis','Pengamat','Pelacak','Penjaga','Pemandu','Peneliti','Ahli lapangan','Kapten','Penjelajah utama','Legenda'];
const art:Record<ModuleId|SkillId,string>={
  lens:'<circle r="17" fill="#fac468"/><circle r="13" fill="#31aec9"/><path d="M-11 2 2-11 11-4 4 10Z" fill="#73f0f4"/><circle cx="-4" cy="-6" r="4" fill="#fff"/><ellipse rx="23" ry="8" fill="none" stroke="#fff0bc" transform="rotate(-30)"/>',
  bloom:Array.from({length:8},(_,n)=>`<ellipse cy="-12" rx="6" ry="11" fill="${n%2?'#82d882':'#d1e975'}" transform="rotate(${n*45})"/>`).join('')+'<circle r="10" fill="#ffd071"/><path d="M-3-6H3L-3 6H3Z" fill="#284446"/>',
  crystal:'<path d="M-20-5-9-15 0-6 11-16 21-4 13 13 0 20-14 13Z" fill="#977ce7"/><path d="M-9-6 0-23 10-6 0 16Z" fill="#dcd2ff"/><path d="M0-23 10-6 0 16Z" fill="#b196f0"/><path d="M0-17V6" stroke="white"/>',
  aurora:'<path d="M-23-11Q0-8 23-11L15 7 0 13-15 7Z" fill="#62e7cc"/><path d="M-22-4H22M-18 2H18"/><path d="M0-19 14-10 12 6 0 20-12 6-14-10Z" fill="#ffc260"/><path d="M0-12 8-6 6 4 0 11-6 4-8-6Z" fill="#2e9f9b"/>',
  alert:'<path d="M-22 0Q0-28 22 0Q0 28-22 0Z" fill="#ffc66c"/><circle r="10" fill="#285760"/><circle r="5" fill="#a3f8e9"/><path d="M0-22V-17M14-18 11-14M-14-18-11-14" stroke="#ffc66c"/>',
  mend:'<path d="M0 19C-38-8-10-25 0-11C10-25 38-8 0 19Z" fill="#ff967f"/><path d="M0-8V7M-7 0H7" stroke="white" stroke-width="4"/>',
  echo:'<circle r="6" fill="#f6c75f"/><path d="M-9-10Q-19 0-9 10M9-10Q19 0 9 10M-15-16Q-30 0-15 16M15-16Q30 0 15 16" stroke="#85f6df" stroke-width="3" fill="none"/>',
};
function icon(id:keyof typeof art){
  return `<svg aria-hidden="true" viewBox="-30 -30 60 60" stroke="#193d43" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">${art[id]}</svg>`;
}
function recipe(id:ModuleId,p:Profile){
  const m=modules[id],built=p.kit.crafted.includes(id),on=p.kit.gear===id,missing=missingSite(id,p.wins);
  const cost=(m.source?'1 '+materials[m.source].name.toLowerCase()+' + ':'3 wilayah aman · ')+m.cost+' paduan';
  const control=built?`<button data-gear="${id}" aria-pressed="${on}">${on?'Lepas':'Pakai'}</button>`:
    canBuild(p,id)?`<button data-build="${id}">Rakit & pakai</button>`:
    `<button class="kit-route" data-route="${missing}">Buka rute</button>`;
  return `<article data-module="${id}" class="${on?'kit-on':''}">${icon(id)}
    <div><strong>${m.name}</strong><span>${m.effect}</span>
    <small>${on?'Terpasang':built?'Sudah dirakit':cost}${missing?' · Menangkan patroli '+materials[missing].place:''}</small></div>${control}</article>`;
}
function ability(id:SkillId,p:Profile){
  const skill=skills[id],locked=p.level<skill.level,on=p.kit.skill===id;
  return `<article class="${on?'kit-on':''}">${icon(id)}<div><strong>${skill.name}</strong>
    <span>${skill.effect}</span><small>${locked?'Terbuka di level '+skill.level:on?'Aktif':'Tersedia'}</small></div>
    <button data-skill="${id}" aria-pressed="${on}" ${locked?'disabled':''}>${locked?'Lv. '+skill.level:on?'Nonaktifkan':'Aktifkan'}</button></article>`;
}

export function openExplorerKit(c:Context){
  let tab:'modules'|'skills'='modules',saving=false;
  c.open('Profil penjelajah','<section id="explorer-kit"></section>','EKSPEDISI');
  const root=document.getElementById('explorer-kit')!;
  const dialog=root.closest('dialog')!;
  function draw(message='',focus?:string){
    const p=c.profile(),gear=p.kit.gear,skill=p.kit.skill;
    const pct=p.next?100*(p.xp-p.start)/(p.next-p.start):100;
    const scroll=dialog.scrollTop;
    root.innerHTML=`<div class="kit-banner">
      <div class="kit-badge"><small>LEVEL</small><strong>${p.level}</strong></div>
      <div><b>${names[p.level-1]}</b>
        <span id="kit-xp">${p.xp} XP Ekspedisi${p.vault===225?' · ♫ Maestro Karang':p.vault?' · Penjaga Pasang':''}</span>
        <div class="kit-progress"><i style="width:${pct}%"></i></div>
        <small>${p.next?p.next-p.xp+' XP lagi ke level '+(p.level+1):'Level tertinggi'}</small>
      </div></div>
      <div class="kit-equipped"><span>Modul <b>${gear?modules[gear].name:'Belum dipasang'}</b></span>
        <span>Kemampuan <b>${skill?skills[skill].name:'Belum aktif'}</b></span></div>
      <div class="kit-tabs"><button data-tab="modules" aria-pressed="${tab==='modules'}">Perlengkapan</button>
      <button data-tab="skills" aria-pressed="${tab==='skills'}">Kemampuan</button></div>
      <div role="status" id="kit-feedback">${message}</div>
      ${tab==='modules'?`<div class="kit-stock"><strong>${p.alloy} paduan</strong> · ${p.wins.length}/3 patroli · ${p.kit.crafted.length}/4 rakitan
        ${p.unused.length?'<small>Bahan tersisa · '+p.unused.map(site=>materials[site].name).join(' · ')+'</small>':''}</div>
      <div class="kit-list">${moduleIds.map(id=>recipe(id,p)).join('')}</div>`:
      `<div class="kit-stock">Aktifkan satu kemampuan untuk patroli.</div>
      <div class="kit-list">${skillIds.map(id=>ability(id,p)).join('')}</div>
      <p>Mulai level 5, waktu membalas bertambah 0,1 detik per level. ${p.bonuses.extraTime?'Bonus saat ini +'+p.bonuses.extraTime.toLocaleString('id-ID')+' detik.':''}</p>`}
      <details><summary>Sumber XP dan bahan</summary>
      <p>A00–A12 dan penemuan dermaga memberi ${p.xp-p.wins.length*patrolXP-p.vault} XP. Kubah Pasang dan misi rahasia memberi ${p.vault} XP. Patroli memberi ${p.wins.length*patrolXP} XP.</p>
      <p>Kemenangan pertama di setiap wilayah memberi ${patrolXP} XP, 2 paduan dan 1 bahan khas. Rakit keempat modul dengan bahan dari tiga wilayah. Kamu bisa mengganti modul dan kemampuan secara gratis sebelum patroli.</p>
      <p>Efek hanya berlaku saat patroli. XP pelajaran dan Koin Sains dihitung terpisah.</p></details>
      <button id="kit-back" class="secondary">Kembali</button>`;
    if(focus){
      root.querySelector<HTMLButtonElement>(focus)?.focus({preventScroll:true});
      dialog.scrollTop=scroll;
    }
  }
  root.onclick=async e=>{
    const b=(e.target as HTMLElement).closest('button');
    if(!b||saving||b.disabled)return;
    if(b.id==='kit-back'){c.back();return;}
    const d=b.dataset;
    if(d.tab==='modules'||d.tab==='skills'){
      tab=d.tab;draw('','[data-tab="'+tab+'"]');return;
    }
    if(d.route){
      if(!c.route(d.route as PatrolRegion))root.querySelector('#kit-feedback')!.textContent='Kembali ke darat tanpa kendaraan untuk membuka Atlas.';
      return;
    }
    const action:KitAction=d.skill?{kind:'skill',id:d.skill as SkillId}:
      {kind:d.build?'build':'gear',id:(d.build??d.gear) as ModuleId};
    const next=changeKit(c.profile(),action);
    if(!next)return;
    saving=true;b.disabled=true;
    const ok=await c.save(next);
    saving=false;
    if(!ok||!root.isConnected||!dialog.open)return;
    const text=action.kind==='skill'?skills[action.id].name+(next.skill?' aktif.':' dinonaktifkan.'):
      modules[action.id].name+(action.kind==='build'?' dirakit dan terpasang.':next.gear?' terpasang.':' dilepas.');
    draw(text,'[data-'+(action.kind==='skill'?'skill':'gear')+'="'+action.id+'"]');
  };
  draw();
}
