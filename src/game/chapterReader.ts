import { regions } from '../data/regions';
import { habitats } from './fieldNotes';
import type { RegionId } from './gameState';
type Card={title:string;text:string};
const diagrams:Record<RegionId,string[]> = {
  town:['Hujan turun','Aliran permukaan membawa sedimen','Kekeruhan diukur'],
  garden:['Pilih benih','Sesuaikan air dan cahaya','Amati pertumbuhan'],
  rimba:['Amati organisme','Kenali ciri yang terlihat','Kelompokkan dan bandingkan'],
  river:['Pilih satu umpan','Ambil sampel A dan B','Bandingkan dengan prosedur sama'],
  coast:['Produsen','Konsumen pertama','Pemangsa'],
  workshop:['Sumber energi','Rangkaian tertutup','Beban menerima energi'],
  geopark:['Gerak lempeng','Perubahan bentang alam','Amati bukti pada model'],
  space:['Cahaya Matahari','Bagian Bulan tersinari','Fase terlihat dari Bumi'],
};
export function showChapterReader(host:HTMLElement,chapters:Record<RegionId,Card[]>){
  const ids=Object.keys(habitats) as RegionId[];
  host.innerHTML='<section class="fallback chapter-reader"><small>MATERI 2D · BUKU LAPANGAN</small><h1>WebGL 2 belum tersedia.</h1><p>Pilih bab untuk membaca materi, mengikuti bagan, dan membandingkan pengamatan.</p><label>Bab wilayah<select id="chapter-choice">'+ids.map(id=>'<option value="'+id+'">'+regions[id].code+' · '+regions[id].name+'</option>').join('')+'</select></label><div id="chapter-body"></div><nav><button class="secondary" id="chapter-prev">Bab sebelumnya</button><button class="secondary" id="chapter-next">Bab berikutnya</button></nav><p>Berjalan, memancing, pengukuran alat dan perjalanan antariksa memerlukan WebGL 2 dengan akselerasi grafis.</p><button class="secondary" id="retry-webgl">Coba lagi dalam 3D</button></section>';
  const select=host.querySelector<HTMLSelectElement>('#chapter-choice')!,prev=host.querySelector<HTMLButtonElement>('#chapter-prev')!,next=host.querySelector<HTMLButtonElement>('#chapter-next')!;
  function render(index:number,focus=false){
    const id=ids[index],habitat=habitats[id];
    select.value=id;prev.disabled=index===0;next.disabled=index===ids.length-1;
    const material=chapters[id];
    host.querySelector('#chapter-body')!.innerHTML=`<h2 tabindex="-1">${regions[id].name}</h2><figure><figcaption>Urutan dalam model</figcaption><ol>${diagrams[id].map(step=>'<li>'+step+'</li>').join('')}</ol></figure>
      <table><caption>Pengamatan wilayah</caption><thead><tr><th>Lokasi</th><th>Yang dapat dipelajari</th></tr></thead><tbody><tr><th>${habitat.name}</th><td>${habitat.detail}</td></tr></tbody></table>
      ${material.map(card=>'<h3>'+card.title+'</h3><p>'+card.text+'</p>').join('')}`;
    if(focus)host.querySelector<HTMLElement>('h2')!.focus();
  }
  prev.onclick=()=>render(select.selectedIndex-1,true);next.onclick=()=>render(select.selectedIndex+1,true);
  select.onchange=()=>render(select.selectedIndex);host.querySelector<HTMLButtonElement>('#retry-webgl')!.onclick=()=>location.reload();render(0);
}
