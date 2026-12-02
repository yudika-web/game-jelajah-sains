import { energyConfig, wh } from '../data/energyContent';
import { phaseIds, phaseNames, type PhaseId } from '../data/spaceContent';
import {
  lightLabel, moonReadings, rotationAngles, rotationLabel, rotationReading, rotationSettings, rotationSites,
  stationCharge, stationInterval, stationLight, stationNeedMWh, type SpaceSideId,
} from '../data/spaceSideLessons';
import type { SideInstrument } from '../data/sideLessonDefinition';
import type { SideAstronomyPreview } from './astronomyModel';
import { comparison } from './sideLessonComparison';

const select = (id: string) => document.getElementById(id) as HTMLSelectElement;
const control = (id: string, label: string, options: readonly (readonly [string | number, string])[], current: string | number, fixed = false) =>
  `<label>${label}<select id="${id}" ${fixed ? 'disabled' : ''}>
    ${options.map(([value,text]) => `<option value="${value}" ${value === current ? 'selected' : ''}>${text}</option>`).join('')}
  </select></label>`;

export function spaceSideForm(task: SideInstrument, answers: readonly (string | null)[]) {
  let fields: string;
  if (task.instrument === 'rotation') {
    const day = rotationSettings(answers[0] ?? '');
    fields = control('side-site', 'Penanda ekuator', [['A', 'Pos A'], ['B', 'Pos B']], day?.site ?? 'A', day !== null)
      + control('side-lamp', 'Posisi lampu model', [[0, 'Kiri'], [180, 'Kanan']], day?.light ?? 0, day !== null)
      + control('side-spin', 'Rotasi Bumi', rotationAngles.map(angle => [angle, `${angle}°`]), day?.spin ?? 90);
  } else if (task.instrument === 'phase') {
    fields = control('side-orbit', 'Posisi Bulan pada orbit', moonReadings.map((_, index) => [index, `Titik ${index + 1}`]), 0)
      + control('side-view', 'Pandangan instrumen', [['system', 'Posisi Matahari–Bumi–Bulan'], ['earth', 'Penampakan dari Bumi']], 'system')
      + `<label>Nama fase<select id="side-phase" required><option value="">Pilih…</option>
        ${phaseIds.map(id => `<option value="${id}">${phaseNames[id]}</option>`).join('')}</select></label>`;
  } else {
    fields = '<label class="side-switch"><input id="side-panel-link" type="checkbox"> Hubungkan panel ke bus</label>'
      + '<label class="side-switch"><input id="side-battery-link" type="checkbox"> Hubungkan baterai ke bus</label>';
  }
  return `<p>${task.prompt}</p><form id="side-instrument" class="form-grid">
    ${fields}<div id="side-instrument-live" class="callout" role="status"></div>
    <button id="side-instrument-submit" class="primary" type="submit">${task.action}</button></form>`;
}

export function bindSpaceSideForm(task: SideInstrument, answers: readonly (string | null)[],
  preview: (view: SideAstronomyPreview | null) => void, record: (choice: string) => void) {
  const form = document.getElementById('side-instrument') as HTMLFormElement;
  const output = document.getElementById('side-instrument-live')!;
  const linked = (id: string) => Number((document.getElementById(id) as HTMLInputElement).checked);
  function read() {
    if (task.instrument === 'rotation') {
      const encoded = [select('side-site').value, select('side-lamp').value, select('side-spin').value].join('/');
      const settings = rotationSettings(encoded)!;
      preview({ stage: 'rotation', angleMdeg: settings.spin * 1000, lightMdeg: settings.light * 1000,
        markerOffsetMdeg: rotationSites[settings.site] });
      output.textContent = `Pos ${settings.site} · lampu ${lightLabel(settings.light).toLowerCase()} · ${rotationLabel(rotationReading(settings))}`;
      return encoded;
    }
    if (task.instrument === 'phase') {
      const index = Number(select('side-orbit').value);
      const view = select('side-view').value;
      const earthView = view === 'earth';
      const reading = moonReadings[index];
      preview({ stage: 'phases', angleMdeg: reading.angleMdeg, earthView });
      output.textContent = earthView
        ? `Titik ${index + 1} · sekitar ${Math.round(reading.illuminatedPermille / 10)}% terang terlihat dari Bumi`
        : `Titik ${index + 1} · cahaya Matahari datang dari kiri pada tampilan posisi`;
      return `${index}/${view}/${select('side-phase').value}`;
    }
    const choice = `${linked('side-panel-link')}/${linked('side-battery-link')}`;
    const reading = stationInterval(answers.length, choice, stationCharge(answers))!;
    const change = reading.finalMWh - reading.initialMWh;
    const direction = change > 0 ? 'Bus → baterai' : change < 0 ? 'Baterai → bus' : 'Cadangan sama';
    output.textContent = `${stationLight[reading.condition]} · ${energyConfig.intervalMinutes} menit virtual · Panel ${wh(reading.sourceMWh)} · Kebutuhan ${wh(stationNeedMWh)} · Baterai ${wh(reading.initialMWh)} → ${wh(reading.finalMWh)} · ${direction} · Belum terpenuhi ${wh(reading.unmetMWh)}`;
    return choice;
  }
  form.onchange = read;
  form.onsubmit = event => { event.preventDefault(); record(read()); };
  read();
}

export function spaceSideSummary(id: SpaceSideId, answers: readonly (string | null)[]) {
  if (id === 'S22') return comparison('side-space-rotation', 'Dua posisi pada penanda yang sama',
    ['Pos', 'Lampu', 'Rotasi', 'Keadaan'], answers.slice(0, 2).map(value => {
      const setting = rotationSettings(value ?? '')!;
      return [`Pos ${setting.site}`, lightLabel(setting.light), `${setting.spin}°`, rotationLabel(rotationReading(setting))];
    }));
  if (id === 'S23') return comparison('side-space-phases', 'Fase terlihat dari Bumi',
    ['Titik orbit', 'Fase', 'Terang'], answers.map((value, index) => [`Titik ${index + 1}`,
      phaseNames[value!.split('/')[2] as PhaseId], `≈ ${Math.round(moonReadings[index].illuminatedPermille / 10)}%`]));
  let charge: number = energyConfig.initialMWh;
  return comparison('side-space-power', `Neraca per ${energyConfig.intervalMinutes} menit virtual`,
    ['Kondisi', 'Masuk panel', 'Kebutuhan', 'Baterai awal → akhir'], answers.map((value, index) => {
      const reading = stationInterval(index, value!, charge)!;
      charge = reading.finalMWh;
      return [stationLight[reading.condition], wh(reading.sourceMWh), wh(stationNeedMWh),
        `${wh(reading.initialMWh)} → ${wh(charge)}`];
    }));
}
