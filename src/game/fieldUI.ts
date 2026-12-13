import {hasPatrol,patrols} from './patrol';
import { regions } from '../data/regions';
import { cosmetic } from '../data/appearanceCatalog';
import type { PlaceId } from '../data/content';
import type { RegionId } from './gameState';
import { baits, displayItems, fieldSeeds, fieldSites, fishSamples, habitats, mayDisplay, type FieldNotes } from './fieldNotes';
import { fishIllustration } from '../data/riverContent';

type Context = {
  vault:()=>void; patrol:()=>void; kit:(back:()=>void)=>void;
  notes:()=>FieldNotes; region:()=>RegionId; owned:()=>readonly string[];
  open:(title:string,body:string,kicker:string)=>void; go:(id:PlaceId)=>void;
  save:()=>Promise<boolean>; leave:()=>void; mission:()=>void; localMap:()=>void;
};
const ordered=Object.keys(habitats) as RegionId[];
const byId=(id:string)=>document.getElementById(id)!;
const choices=(labels:readonly string[])=>labels.map((name,i)=>'<option value="'+i+'">'+name+'</option>').join('');
const action=(id:string,label:string)=>'<button class="secondary" id="'+id+'">'+label+'</button>';
const habitatAction=action('field-record','Catat habitat di Jurnal');
const connections:Record<RegionId,RegionId[]>={town:['garden','rimba','river','workshop','space'],garden:['town'],rimba:['town'],river:['town','coast'],coast:['river'],workshop:['town','geopark'],geopark:['workshop'],space:['town']};
const outwardGates:Partial<Record<RegionId,Partial<Record<RegionId,PlaceId>>>>={
  town:{garden:'gardenGate',rimba:'rimbaGate',river:'riverGate',workshop:'workshopGate',space:'observatory'},
  river:{coast:'riverCoastDock'},workshop:{geopark:'geoTerminal'},
};
function path(from:RegionId,to:RegionId){
  const queue:RegionId[][]=[[from]],seen=new Set<RegionId>([from]);
  for(const route of queue){
    const end=route[route.length-1];if(end===to)return route;
    for(const next of connections[end])if(!seen.has(next)){seen.add(next);queue.push([...route,next]);}
  }
  return [from];
}
export function createFieldUI(c:Context){
  let destination:RegionId|undefined;
  function atlas(selected:RegionId=destination??c.region()){
    const here=c.region(),local=selected===here, region=regions[selected],entry=habitats[selected],sites=fieldSites[selected]??{};
    if(local)destination=undefined;
    const route=path(here,selected);
    const buttons=Object.entries({...sites,[entry.place]:sites[entry.place]??entry.name}).map(([id,label])=>'<button class="secondary" data-field-go="'+id+'">'+label+'</button>').join('');
    const stamps=c.notes().patrols??[];
    const patrol=hasPatrol(selected)?`<section class="patrol-card">
      <div><small>PATROLI · ${stamps.length}/3</small><strong>${patrols[selected].name} ${stamps.includes(selected)?'✓':''}</strong></div>
      ${local?'<button type="button" id="patrol-open">'+(stamps.includes(selected)?'Ulangi patroli':'Mulai patroli')+'</button>':'<span>Datangi wilayah ini untuk berpatroli.</span>'}</section>`:
      '<p class="patrol-links">Patroli tersedia di '+(['town','garden','workshop'] as const).map(id=>'<button type="button" data-patrol-region="'+id+'">'+regions[id].name+(stamps.includes(id)?' ✓':'')+'</button>').join(' ')+'</p>';
    c.open('Atlas penjelajah',`<section class="field-atlas"><div class="atlas-photo" style="background-image:url(./atlas/${selected}.webp)"><div><small>${region.code}</small><h3>${region.name}</h3></div></div>
      <nav class="atlas-regions" aria-label="Pilih wilayah">${ordered.map(id=>'<button data-field-region="'+id+'" aria-pressed="'+(id===selected)+'">'+regions[id].name.split(' ·')[0]+'</button>').join('')}</nav>
      ${patrol}
      ${local&&here==='coast'?action('field-vault','A13 · Masuk Kubah Pasang'):''}
      <button type="button" class="kit-entry" id="atlas-kit">Profil penjelajah · Rakit perlengkapan ›</button>
      ${local?'<h3>Jelajahi dari sini</h3><div class="field-actions">'+buttons+'</div>':'<p class="field-route">'+route.map(id=>regions[id].name.split(' ·')[0]).join(' → ')+'</p>'+action('field-gate','Menuju keberangkatan ke '+regions[route[1]].name)}
      <footer>${action('field-local','Peta setempat')}${action('field-book','Koleksi habitat · '+c.notes().visited.length+'/8')}${action('field-leave','Kembali ke misi')}</footer></section>`,'EKSPLORASI BEBAS');
    document.querySelectorAll<HTMLButtonElement>('[data-field-region]').forEach(b=>b.onclick=()=>{atlas(b.dataset.fieldRegion as RegionId);document.querySelector<HTMLButtonElement>('[data-field-region="'+b.dataset.fieldRegion+'"]')?.focus();});
    document.querySelectorAll<HTMLButtonElement>('[data-field-go]').forEach(b=>b.onclick=()=>c.go(b.dataset.fieldGo as PlaceId));
    document.querySelectorAll<HTMLButtonElement>('[data-patrol-region]').forEach(b=>b.onclick=()=>atlas(b.dataset.patrolRegion as RegionId));
    if(local&&here==='coast')byId('field-vault').onclick=c.vault;
    byId('atlas-kit').onclick=()=>c.kit(()=>atlas(selected));
    if(local&&hasPatrol(selected))byId('patrol-open').onclick=c.patrol;
    if(!local)byId('field-gate').onclick=()=>{
      destination=selected;
      const next=route[1],gate=outwardGates[here]?.[next]??regions[here].gate;
      c.go(gate);
    };
    byId('field-local').onclick=c.localMap;byId('field-book').onclick=collection;byId('field-leave').onclick=c.leave;
  }
  function collection(){
    const notes=c.notes();
    c.open('Koleksi habitat',`<p>${notes.visited.length} dari 8 catatan lapangan tersimpan.</p><div class="field-collection">${ordered.map(id=>notes.visited.includes(id)?'<article><strong>'+habitats[id].name+'</strong><p>'+habitats[id].detail+'</p></article>':'<article><strong>'+regions[id].name+'</strong><p>Belum diamati di lokasi.</p></article>').join('')}</div>${action('field-mission-book','Buka jurnal misi')}`,'JURNAL SAINS');
    byId('field-mission-book').onclick=c.mission;
  }
  function station(id:PlaceId,message=''){
    const region=c.region(),entry=habitats[region],notes=c.notes(),isHabitat=id===entry.place;
    const title=fieldSites[region]?.[id]??(isHabitat?entry.name:undefined);
    if(!title)return false;
    let html=isHabitat?`<h3>${entry.name}</h3><p>${entry.detail}</p>${notes.visited.includes(region)?'<p>✓ Habitat tercatat di Jurnal.</p>':habitatAction}`:'';
    if(id==='sideSunnyPlot'){
      const seed=notes.seed&&fieldSeeds[notes.seed];
      html+=`<p>Petak bebas. Dalam model kebun ini, buncis tumbuh di tempat terbuka dan selada dataran hangat dirawat dengan naungan ringan. Keduanya memakai media lembap.</p>
      ${seed?'<p><strong>'+seed.name+'</strong> · '+['Benih ditanam','Berkecambah','Daun terbuka'][notes.growth]+'</p>':''}
      ${!seed||notes.growth===2?'<label>Pilih benih<select id="field-seed">'+Object.entries(fieldSeeds).map(([key,v])=>'<option value="'+key+'">'+v.name+'</option>').join('')+'</select></label>'+action('field-plant',seed?'Mulai tanaman baru':'Tanam benih'):'<label>Cahaya petak<select id="field-light">'+choices(['Terbuka','Naungan ringan'])+'</select></label>'+action('field-grow','Sirami dan majukan satu hari virtual')}`;
    }
    if(id==='sideAnimalPens')html+='<p>Periksa kedua tempat minum, lalu isi tempat pakan sesuai kebutuhan hewan.</p>'+(['chicken','rabbit'] as const).map(key=>'<div class="field-task"><strong>'+(key==='chicken'?'Ayam':'Kelinci')+'</strong>'+(notes[key]?'<span>✓ Air dan pakan tersedia</span>':'<label>Pakan<select id="feed-'+key+'">'+choices(['Ransum ayam','Rumput kering'])+'</select></label>'+action('care-'+key,'Isi air dan pakan'))+'</div>').join('');
    if(id==='sideAnimalPens'&&notes.chicken&&notes.rabbit)html+=action('field-care-again','Mulai hari perawatan berikutnya');
    if(id==='sideCompost')html+='<p>Campurkan daun kering dan sisa sayur. Pengurai memerlukan udara dan kelembapan yang cukup.</p><p><strong>'+['Baki kosong','Bahan tercampur','Bahan mulai terurai','Kompos model matang'][notes.compost]+'</strong></p>'+action('field-compost',['Campur bahan','Balik dan lembapkan · hari 7','Periksa tekstur · hari 14','Mulai baki baru'][notes.compost]);
    if(id==='wardrobe')html+='<p>Pajang satu perlengkapan pada rak di sisi lemari.</p><label>Barang milikmu<select id="field-item"><option value="">Rak kosong</option>'+displayItems.filter(item=>mayDisplay(item,c.owned())).map(item=>'<option value="'+item+'" '+(notes.display===item?'selected':'')+'>'+cosmetic(item)!.name+'</option>').join('')+'</select></label>'+action('field-mount','Atur pajangan');
    const site=id==='fishingA'?'A':id==='fishingB'?'B':null;
    if(site)html+=`<p>Amati satu sampel tiga ikan model dari lokasi ${site}. Pilih umpan yang sama di kedua lokasi untuk membandingkan hasil. Tarikan dan pelepasan berlangsung dalam satu langkah.</p>
      <label>Umpan<select id="field-bait">${choices(baits)}</select></label>${action('field-fish','Amati dan lepaskan')}
      <table><caption>Catatan sampel model</caption><thead><tr><th>Umpan</th><th>Tepian A</th><th>Dermaga B</th></tr></thead><tbody>${baits.map((bait,i)=>'<tr><th>'+bait+'</th>'+(['A','B'] as const).map(s=>'<td>'+(notes.fishing[s].includes(i)?fishSamples[s][i].join(', '):'Belum diamati')+'</td>').join('')+'</tr>').join('')}</tbody></table><p>Hasil latihan menggambarkan sampel kecil. Jumlah ikan di seluruh perairan belum diketahui.</p>`;
    c.open(title,'<section class="field-station">'+html+'<p id="field-feedback" role="status"></p></section>','JELAJAH BEBAS · '+regions[region].name.toUpperCase());
    byId('field-feedback').textContent=message;
    const bind=(key:string,fn:()=>void)=>{const el=document.getElementById(key);if(el)el.onclick=fn;};
    const value=(key:string)=>(byId(key) as HTMLSelectElement).value;
    async function done(text:string){
      const feedback=byId('field-feedback'),section=feedback.closest('section')!;
      const selections=Array.from(section.querySelectorAll('select'),select=>[select.id,select.value] as const);
      section.querySelectorAll<HTMLButtonElement|HTMLSelectElement>('button,select').forEach(control=>control.disabled=true);
      feedback.textContent='Menyimpan catatan…';
      if(!await c.save() || !feedback.isConnected || !feedback.closest('dialog')?.open)return false;
      station(id,text);
      for(const [key,value] of selections){
        const select=document.getElementById(key) as HTMLSelectElement|null;
        if(select)select.value=value;
      }
      const status=byId('field-feedback');status.tabIndex=-1;status.focus();
      return true;
    }
    bind('field-record',()=>{if(!notes.visited.includes(region))notes.visited.push(region);done('Catatan habitat tersimpan.');});
    bind('field-plant',()=>{notes.seed=value('field-seed') as keyof typeof fieldSeeds;notes.growth=0;done('Benih ditanam di petak bebas.');});
    bind('field-grow',()=>{const light=value('field-light')==='0'?'Terbuka':'Naungan ringan';
      if(fieldSeeds[notes.seed!].light!==light){byId('field-feedback').textContent='Sesuaikan cahaya dengan kebutuhan tanaman.';return;}
      notes.growth++;done('Satu hari virtual berlalu.');});
    for(const key of ['chicken','rabbit'] as const)bind('care-'+key,()=>{if(value('feed-'+key)!==(key==='chicken'?'0':'1')){byId('field-feedback').textContent='Periksa kembali kebutuhan pakan hewan ini.';return;}notes[key]=true;done('Air bersih dan pakan tersedia.');});
    bind('field-care-again',()=>{notes.chicken=false;notes.rabbit=false;done('Hari virtual baru. Periksa kembali kedua kandang.');});
    bind('field-compost',()=>{notes.compost=(notes.compost+1)%4;done('Kondisi baki diperbarui.');});
    bind('field-mount',()=>{const item=value('field-item');if(!item||mayDisplay(item,c.owned())){notes.display=item||null;done(item?'Barang terpasang di rak.':'Rak dikosongkan.');}});
    if(site)bind('field-fish',async()=>{
      const bait=Number(value('field-bait'));
      if(!notes.fishing[site].includes(bait))notes.fishing[site].push(bait);
      if(await done('Tiga ikan diamati dan dilepaskan.')){
        const first=fishSamples[site][bait][0];
        byId('field-feedback').insertAdjacentHTML('afterend',fishIllustration(first==='pipih'?'flat':'whiskered'));
      }
    });
    return true;
  }
  return {atlas,collection,station};
}
