import {icon} from './kitIcon';
import type {Profile,Kit} from './explorerKit';
import {blankTree,branches,budget,editPath,paths,preset,spent,treeLabel,type Branch} from './talentTree';
import './talent.css';

const icons={agile:['alert','dash','gust'],guard:['crystal','mend','aurora'],pulse:['focus','lens','echo']} as const;
export function mountTree(root:HTMLElement,p:Profile,save:(kit:Kit)=>Promise<boolean>,back:()=>void){
  const total=budget(p.level),original=p.kit.tree??blankTree();
  let draft={...original},key:Branch=branches.find(k=>draft[k])??'agile',rank=1,busy=false;
  root.innerHTML=`<section id="talents">
    <header><div><small>Rimba Liar &amp; Bos Wilayah</small><h2>Pohon kemampuan</h2></div>
      <button id="tree-back">Kembali</button></header>
    <div class="tree-body">
      <div class="tree-map">
        <div class="tree-score"><span>Lv. ${p.level} · ${p.xp} XP</span><strong id="tree-points"></strong></div>
        <div class="tree-stems">${branches.map(k=>`<div style="--tint:${paths[k].color}">
          <b>${paths[k].name}</b>
          ${paths[k].nodes.map(([name],i)=>`<button data-node="${k}-${i+1}">
            <i>${icon(icons[k][i])}</i><span>${name}</span></button>`).join('')}</div>`).join('')}</div>
      </div>
      <div class="tree-tools">
        <div id="tree-info" aria-live="polite"></div>
        <button id="tree-edit"></button>
        <div class="tree-auto"><small>Gaya cepat · bagi semua poin</small>
          <div>${branches.map(k=>`<button data-style="${k}" style="--tint:${paths[k].color}">${paths[k].name}</button>`).join('')}</div>
        </div>
        <div class="tree-summary" role="status"></div>
        <div class="tree-footer"><button id="tree-reset">Atur ulang</button><button id="tree-save">Simpan</button></div>
      </div>
    </div>
    <footer>Ganti gratis · ${total===5?'Poin maksimal':(p.next!-p.xp)+' XP lagi ke poin berikutnya'}</footer>
  </section>`;
  const tree=root.querySelector<HTMLElement>('#talents')!;
  const button=(id:string)=>tree.querySelector<HTMLButtonElement>('#tree-'+id)!;
  const summary=tree.querySelector<HTMLElement>('.tree-summary')!;
  const info=tree.querySelector<HTMLElement>('#tree-info')!;
  function draw(){
    const free=total-spent(draft),path=paths[key],active=draft[key]>=rank;
    const [name,effect]=path.nodes[rank-1];
    tree.style.setProperty('--tint',path.color);
    tree.querySelector('#tree-points')!.textContent=free+' / '+total+' poin tersisa';
    for(const k of branches){
      for(let i=1;i<=3;i++){
        const node=tree.querySelector<HTMLButtonElement>('[data-node="'+k+'-'+i+'"]')!;
        node.setAttribute('aria-pressed',String(i<=draft[k]));
        node.setAttribute('aria-current',String(key===k&&i===rank));
        node.setAttribute('aria-label',paths[k].name+' '+i+' · '+paths[k].nodes[i-1][0]);
        node.onclick=()=>{key=k;rank=i;draw();};
      }
      const quick=tree.querySelector<HTMLButtonElement>('[data-style="'+k+'"]')!;
      const build=preset(k,p.level);
      quick.setAttribute('aria-pressed',String(branches.every(b=>build[b]===draft[b])));
      quick.onclick=()=>{draft=build;key=k;rank=build[k];draw();};
    }
    const next=editPath(draft,key,rank,p.level);
    info.innerHTML=`<small>${path.name} · ${rank}/3 · ${active?'Dipilih':'Pratinjau'}</small>
      <strong>${name}</strong><span>${effect}</span>`;
    const cost=rank-draft[key];
    button('edit').disabled=!next;
    button('edit').textContent=active?'Lepas · kembalikan '+(1-cost)+' poin':
      !next?'Kurang '+(cost-free)+' poin':(cost>1?'Ambil jalur':'Ambil')+' · '+cost+' poin';
    button('edit').onclick=()=>{if(next){draft=next;draw();}};
    summary.textContent=treeLabel(draft);
    button('reset').disabled=!spent(draft);
    button('save').disabled=branches.every(k=>draft[k]===original[k]);
  }
  button('reset').onclick=()=>{draft=blankTree();rank=1;draw();};
  button('back').onclick=back;
  button('save').onclick=async()=>{
    if(busy)return;
    busy=true;tree.inert=true;
    const ok=await save({...p.kit,tree:{...draft}});
    busy=false;tree.inert=false;
    if(!tree.isConnected||!tree.closest('dialog')?.open)return;
    if(ok)back();
    else summary.textContent='Belum tersimpan. Coba lagi.';
  };
  draw();button('back').focus({preventScroll:true});
}
