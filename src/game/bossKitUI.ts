import {bossEffects,equipForBoss,moduleIds,modules,skillIds,skills,techniqueIds,techniques,
  type BossLoadout,type Profile,type Kit} from './explorerKit';
import {icon} from './kitIcon';
import './bossKit.css';

type Slot='technique'|'gear'|'skill';
const titles={technique:'Teknik',gear:'Modul',skill:'Kemampuan'};
const labels={...techniques,...modules,...skills};
const choices={
  technique:techniqueIds.map(id=>({id,slot:'technique' as const,description:techniques[id].effect,rate:techniques[id].rate,lock:'Tamatkan cerita A03'})),
  gear:moduleIds.map(id=>({id,slot:'gear' as const,description:bossEffects[id],rate:'',lock:'Rakit di profil'})),
  skill:skillIds.map(id=>({id,slot:'skill' as const,description:bossEffects[id],rate:'',lock:'Perlu level '+skills[id].level})),
};

export function editBossKit(
  root:HTMLElement,p:Profile,current:BossLoadout,trial:boolean,
  apply:(draft:BossLoadout,kit:Kit|null)=>Promise<boolean>
){
  const draft={...current};
  let slot:Slot='technique',saving=false;
  root.innerHTML=`<div class="supply-slots"></div>
    <p class="supply-tip">${trial?'Latihan bebas · Coba semua pilihan tanpa mengubah profil.':'Pilihan disimpan ke profil. Rakit modul di Profil penjelajah.'}</p>
    <div class="supply-list"></div><div role="status"></div>
    <button class="primary" id="supply-apply">${trial?'Coba di latihan':'Simpan & pakai'}</button>`;
  const slots=root.querySelector<HTMLElement>('.supply-slots')!;
  const list=root.querySelector<HTMLElement>('.supply-list')!;
  const confirm=root.querySelector<HTMLButtonElement>('#supply-apply')!;
  function draw(){
    slots.innerHTML=(['technique','gear','skill'] as const).map(key=>{
      const id=draft[key];
      return `<button data-slot="${key}" aria-pressed="${key===slot}">${id?icon(id):'<i>＋</i>'}
        <small>${titles[key]}</small><b>${id?labels[id].name:'Kosong'}</b></button>`;
    }).join('');
    list.replaceChildren();
    for(const {id,slot:key,description,rate,lock} of choices[slot]){
      const selected=draft[slot]===id;
      const locked=!trial&&!equipForBoss(p,{...draft,[slot]:id});
      const item=document.createElement('button');
      item.dataset.pick=id;item.disabled=locked;
      item.setAttribute('aria-pressed',String(selected));
      item.innerHTML=`${icon(id)}<span><strong>${labels[id].name}</strong>${description}
        <small>${locked?lock:selected&&key!=='technique'?'Ketuk lagi untuk melepas':rate}</small></span><i aria-hidden="true">${selected?'✓':locked?'–':''}</i>`;
      item.onclick=()=>{
        if(saving)return;
        if(key==='technique')draft.technique=id;
        else if(key==='gear')draft.gear=selected?null:id;
        else draft.skill=selected?null:id;
        draw();list.querySelector<HTMLButtonElement>('[data-pick="'+id+'"]')?.focus({preventScroll:true});
      };
      list.append(item);
    }
  }
  slots.onclick=e=>{
    const key=(e.target as HTMLElement).closest('button')?.dataset.slot;
    if(saving||!key)return;
    slot=key as Slot;list.scrollTop=0;draw();slots.querySelector<HTMLButtonElement>('[data-slot="'+slot+'"]')?.focus({preventScroll:true});
  };
  confirm.onclick=async()=>{
    if(saving)return;
    const kit=trial?null:equipForBoss(p,draft);
    saving=confirm.disabled=true;
    if((trial||kit)&&await apply(draft,kit))return;
    saving=confirm.disabled=false;
    root.querySelector('[role=status]')!.textContent='Bekal belum tersimpan. Coba lagi.';
  };
  draw();
}
