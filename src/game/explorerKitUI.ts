import {treeLabel} from './talentTree';
import './explorerKit.css';
import {icon} from './kitIcon';
import {canBuild,changeKit,materials,missingSite,moduleIds,modules,skillIds,skills,techniqueIds,techniques,bossEffects,type TechniqueId,
  type Kit,type KitAction,type ModuleId,type Profile,type SkillId} from './explorerKit';
import {patrolXP} from './trainingArena';
import type {PatrolRegion} from './patrol';

interface Context {
  profile:()=>Profile;
  open:(title:string,html:string,kicker:string)=>void;
  back:()=>void;
  tree:()=>void;
  save:(kit:Kit)=>Promise<boolean>;
  route:(region:PatrolRegion)=>boolean;
}
const names=['Perintis','Pengamat','Pelacak','Penjaga','Pemandu','Peneliti','Ahli lapangan','Kapten','Penjelajah utama','Legenda'];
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

function technique(id:TechniqueId,p:Profile){
  const t=techniques[id],locked=id==='gust'&&!p.gustUnlocked,on=p.loadout.technique===id;
  return `<article class="${on?'kit-on':''}">${icon(id)}<div><strong>${t.name}</strong>
    <span>${t.effect}</span><small>${locked?'Tamatkan cerita A03 untuk membuka':t.rate}</small></div>
    <button data-technique="${id}" aria-pressed="${on}" ${locked||on?'disabled':''}>${locked?'Terkunci':on?'Aktif':'Pilih'}</button></article>`;
}

export function openExplorerKit(c:Context){
  let tab:'modules'|'skills'|'techniques'='modules',saving=false;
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
      <button id="kit-tree" class="kit-entry">Pohon kemampuan · ${treeLabel(p.kit.tree)} ›</button>
      <div class="kit-tabs"><button data-tab="modules" aria-pressed="${tab==='modules'}">Perlengkapan</button>
      <button data-tab="skills" aria-pressed="${tab==='skills'}">Kemampuan</button>
      <button data-tab="techniques" aria-pressed="${tab==='techniques'}">Teknik A03</button></div>
      <div role="status" id="kit-feedback">${message}</div>
      ${tab==='modules'?`<div class="kit-stock"><strong>${p.alloy} paduan</strong> · ${p.wins.length}/3 patroli · ${p.kit.crafted.length}/4 rakitan
        ${p.unused.length?'<small>Bahan tersisa · '+p.unused.map(site=>materials[site].name).join(' · ')+'</small>':''}</div>
      <div class="kit-list">${moduleIds.map(id=>recipe(id,p)).join('')}</div>`:
      tab==='techniques'?`<div class="kit-stock">Gunakan tombol teknik atau T saat Penjaga Kanopi menyerang. Coba semuanya di Latih Penjaga Kanopi → Bekal.</div>
      <div class="kit-list">${techniqueIds.map(id=>technique(id,p)).join('')}</div>
      <div class="kit-stock"><b>Efek saat melawan bos</b>
        <small>${gear?modules[gear].name+' · '+bossEffects[gear]:'Belum memasang modul.'}</small>
        <small>${skill?skills[skill].name+' · '+bossEffects[skill]:'Belum memilih kemampuan.'}</small></div>`:
      `<div class="kit-stock">Pilih satu kemampuan untuk bertarung.</div>
      <div class="kit-list">${skillIds.map(id=>ability(id,p)).join('')}</div>
      <p>Mulai level 5, waktu membalas bertambah 0,1 detik per level. ${p.bonuses.extraTime?'Bonus saat ini +'+p.bonuses.extraTime.toLocaleString('id-ID')+' detik.':''}</p>`}
      <details><summary>Sumber XP dan bahan</summary>
      <p>Petualangan, suar, gua, bos dan penemuan dermaga memberi ${p.xp-p.wins.length*patrolXP-p.vault} XP. Kubah Pasang dan misi rahasia memberi ${p.vault} XP. Patroli memberi ${p.wins.length*patrolXP} XP.</p>
      <p>Kemenangan pertama di setiap wilayah memberi ${patrolXP} XP, 2 paduan dan 1 bahan khas. Rakit keempat modul dengan bahan dari tiga wilayah. Kamu bisa mengganti modul dan kemampuan secara gratis sebelum patroli.</p>
      <p>Efek modul dan kemampuan pada bos dijelaskan di Teknik A03. XP pelajaran dan Koin Sains dihitung terpisah.</p></details>
      <button id="kit-back" class="secondary">Kembali</button>`;
    if(focus){
      root.querySelector<HTMLButtonElement>(focus)?.focus({preventScroll:true});
      dialog.scrollTop=scroll;
    }
  }
  root.onclick=async e=>{
    const b=(e.target as HTMLElement).closest('button');
    if(!b||saving||b.disabled)return;
    if(b.id==='kit-tree'){c.tree();return;}
    if(b.id==='kit-back'){c.back();return;}
    const d=b.dataset;
    if(d.tab==='modules'||d.tab==='skills'||d.tab==='techniques'){
      tab=d.tab;draw('','[data-tab="'+tab+'"]');return;
    }
    if(d.route){
      if(!c.route(d.route as PatrolRegion))root.querySelector('#kit-feedback')!.textContent='Kembali ke darat tanpa kendaraan untuk membuka Atlas.';
      return;
    }
    const action:KitAction=d.technique?{kind:'technique',id:d.technique as TechniqueId}:d.skill?{kind:'skill',id:d.skill as SkillId}:
      {kind:d.build?'build':'gear',id:(d.build??d.gear) as ModuleId};
    const next=changeKit(c.profile(),action);
    if(!next)return;
    saving=true;b.disabled=true;
    const ok=await c.save(next);
    saving=false;
    if(!ok||!root.isConnected||!dialog.open)return;
    const text=action.kind==='technique'?techniques[action.id].name+' aktif untuk Penjaga Kanopi.':action.kind==='skill'?skills[action.id].name+(next.skill?' aktif.':' dinonaktifkan.'):
      modules[action.id].name+(action.kind==='build'?' dirakit dan terpasang.':next.gear?' terpasang.':' dilepas.');
    draw(text,'[data-'+(action.kind==='build'?'gear':action.kind)+'="'+action.id+'"]');
  };
  draw();
}
