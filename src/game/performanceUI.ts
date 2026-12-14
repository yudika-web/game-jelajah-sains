import type {World} from '../engine/world';
import {tempoLabels,type CombatTempo} from './combatTempo';
import './performance.css';

const decimal=(n:number)=>n.toLocaleString('id-ID',{maximumFractionDigits:1});
interface CombatReport{phase:string;dodged:number;damageTaken:number;counters:number;missed:number}
export function performancePanel(w:World,tempo:CombatTempo=w.combatTempo,boss?:CombatReport){
  const data=w.frames.snapshot(),measuredAt=new Date().toISOString();
  const {fps,p95ms,activeMs,width,height,firstDrawMs}=data;
  const canvas=w.canvas;
  const graphics={resolution:canvas.dataset.resolution,quality:canvas.dataset.quality,
    batterySaver:w.batterySaver,tempo,viewport:[innerWidth,innerHeight]};
  const tip=fps===null?'Mainkan dunia 3D selama 10 detik, lalu buka kembali panel ini.':
    fps<24||(p95ms??0)>65?graphics.resolution==='hd'?'Coba resolusi Otomatis agar gerakan lebih lancar.':
      graphics.quality!=='low'?'Aktifkan Efek ringan untuk mengurangi beban grafis.':
      graphics.resolution!=='economy'?'Coba resolusi Hemat untuk memperlancar gerakan.':
      'Tutup aplikasi lain dan periksa apakah perangkat terasa panas.':
    'Gerakan cukup lancar pada sampel ini. Jika perangkat panas, coba Hemat baterai.';
  const card=document.createElement('details');
  card.id='performance-report';
  card.innerHTML=`<summary>Kinerja perangkat <b>${fps===null?'Cara mengukur':decimal(fps)+' FPS'}</b></summary>
    <div class="perf-body">
      <div class="perf-grid">
        <span>Rata-rata<strong>${fps===null?'—':decimal(fps)+' FPS'}</strong></span>
        <span>Jeda P95<strong>${p95ms===null?'—':p95ms+' ms'}</strong></span>
        <span>Muat awal<strong>${firstDrawMs===null?'—':decimal(firstDrawMs/1000)+' dtk'}</strong></span>
      </div>
      <div class="perf-tip">${tip}</div>
      <small>${width?width+' × '+height+' piksel · ':''}${decimal(activeMs/1000)} dtk aktif · Tempo ${tempoLabels[tempo]}</small>
      ${boss?`<small>Fase ini · ${boss.dodged} kali menghindar · ${boss.damageTaken} kali terkena · ${boss.counters} balasan · ${boss.missed} kesempatan terlewat</small>`:''}
      <small>P95 menunjukkan batas jeda untuk 95% gambar. Muat awal dihitung sampai game menggambar dunia 3D pertama kali.</small>
      <details class="perf-notes"><summary>Catatan uji & unduhan</summary>
        <small>Opsional. Isi angka yang kamu baca dari alat ukur. Biarkan kosong jika tidak tersedia.</small>
        <div class="perf-inputs">
          <label>Suhu (°C)<input name="temperature" type="number" step="any" inputmode="decimal"></label>
          <label>Baterai (%)<input name="battery" type="number" min="0" max="100" step="any" inputmode="decimal"></label>
        </div>
        <label>Kesulitan<select name="rating"><option value="">Belum dinilai</option><option>Mudah</option><option>Pas</option><option>Sulit</option></select></label>
        <button type="button" class="secondary" id="perf-download">Unduh laporan JSON</button>
        <small>Disimpan di perangkatmu tanpa mengirim data.</small>
      </details>
    </div>`;
  card.querySelector('button')!.onclick=()=>{
    const temperature=card.querySelector<HTMLInputElement>('[name=temperature]')!;
    const battery=card.querySelector<HTMLInputElement>('[name=battery]')!;
    if(!temperature.reportValidity()||!battery.reportValidity())return;
    const notes={temperatureC:temperature.valueAsNumber,batteryPercent:battery.valueAsNumber,
      difficulty:card.querySelector('select')!.value||null};
    const report={stage:43,measuredAt,...data,...graphics,boss,notes};
    const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));
    const link=document.createElement('a');
    link.href=url;link.download='jelajah-sains-kinerja-'+Date.now()+'.json';link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  return card;
}
