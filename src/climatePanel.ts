import {Climate,climateSettings,hours,skies,saveClimate} from './game/climate';
import './climatePanel.css';

function options(labels:Record<string,string>){
  return Object.entries(labels).map(([key,label])=>`<option value="${key}">${label}</option>`).join('');
}
export const climatePanel=`<section class="climate-panel" aria-label="Suasana jelajah">
  <div id="climate-preview">
    <svg aria-hidden="true" viewBox="0 0 300 76" preserveAspectRatio="xMaxYMax slice">
      <g class="stars" fill="#fffcdb"><circle cx="175" cy="16" r="1.2"/><circle cx="213" cy="29" r="1"/><circle cx="279" cy="14" r="1.4"/><circle cx="203" cy="9" r="1.2"/></g>
      <circle fill="#ffefb2" cx="246" cy="27" r="14"/>
      <g class="clouds" fill="#f6fffe" opacity=".78"><path d="M212 36q-5-9 8-9q8-16 20-2q13-3 15 11Z M258 19q2-7 8-6q6-13 16-3q13-3 15 9Z"/></g>
      <path fill="#335466" opacity=".6" d="M105 76L186 37 201 44 228 36 254 48 288 27 300 32V76Z"/>
      <path fill="#16484b" d="M90 76L188 56 237 65 300 43V76Z"/>
      <path fill="#0d373b" d="M161 76L300 57V76Z M279 65h-19l6-11h-4l8-16 8 16h-4Z M296 64h-17l8-22Z M207 71h-16l8-22Z"/>
      <path class="drizzle" stroke="#e5fbff" stroke-width="1.6" d="M218 41l-3 7m14-7-3 7m14-7-3 7m14-7-3 7m15-23-3 7m14-7-3 7m14-7-3 7"/>
      <path class="mist" stroke="#e5fbff" stroke-width="4" stroke-linecap="round" opacity=".72" d="M190 50h60m-28 8h69m-26-14h34"/>
    </svg>
    <div><strong>Suasana jelajah</strong><output id="climate-status" aria-live="polite"></output></div>
  </div>
  <div class="climate-fields"><label>Waktu<select id="climate-time">${options(hours)}</select></label>
  <label>Cuaca<select id="climate-weather">${options(skies)}</select></label></div>
  <p>Satu hari otomatis berlangsung 8 menit saat menjelajah. Cuaca tidak memengaruhi hasil percobaan.</p>
</section>`;

export function bindClimate(panel:HTMLElement,climate:Climate,refresh:()=>void){
  const time=panel.querySelector<HTMLSelectElement>('#climate-time')!;
  const weather=panel.querySelector<HTMLSelectElement>('#climate-weather')!;
  const preview=panel.querySelector<HTMLElement>('#climate-preview')!;
  time.value=climate.settings.time;
  weather.value=climate.settings.weather;
  function display(){
    preview.dataset.period=climate.period;
    preview.dataset.weather=climate.weather;
    preview.querySelector('output')!.textContent=`${climate.timeLabel} · ${skies[climate.weather]}`;
  }
  time.onchange=weather.onchange=()=>{
    climate.settings=climateSettings(time.value,weather.value);
    climate.advance(0,true);
    display();
    refresh();
    if(!saveClimate(climate.settings))panel.querySelector('#settings-feedback')!.textContent='Pengaturan suasana hanya berlaku di tab ini.';
  };
  display();
}
