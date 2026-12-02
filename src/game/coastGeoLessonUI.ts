import {
  formatReading, geoSideRoutes, lightControl, lightReadings, pressureReadings, railReadings, rockSamples,
  type CoastGeoLessonId,
} from '../data/coastGeoLessons';
import { comparison } from './sideLessonComparison';

function routeMap(recorded: number) {
  return `<div class="side-course">
    <p><strong>Peta kondisi sesudah hujan</strong> · arah dari pos menuju titik kumpul</p>
    <div class="side-course-grid">${geoSideRoutes.map(row =>
      `<section data-route="${row.id}" data-closed="${row.id !== 'B'}"><h4>${row.id} · ${row.heading}</h4><p>${row.condition}</p>
      ${row.id === 'B' && recorded >= 2 ? '<strong>Rute dipilih</strong>' : ''}
      </section>`).join('')}</div><p>Pos → koridor terbuka → titik kumpul</p>
    </div>`;
}

export function coastGeoLessonModel(id: CoastGeoLessonId, recorded: number, atStation: boolean) {
  switch (id) {
    case 'S17':
      return comparison('side-pressure-table', 'Tekanan tambahan relatif terhadap permukaan', ['Kedalaman sensor', 'Tekanan'],
        [{ depth: 0, kPa: 0 }, ...pressureReadings].slice(0, Math.max(0, recorded - 1))
          .map(row => [`${row.depth} m`, `${formatReading(row.kPa)} kPa`]));
    case 'S18':
      return comparison('side-light-table', 'Pembacaan fotometer pada kedalaman tetap', ['Kondisi air', 'Kedalaman', 'Iluminansi'],
        lightReadings.slice(0, Math.max(0, recorded - 1)).map(row => [row.name, `${lightControl.depth} m`, `${formatReading(row.lux)} lux`]));
    case 'S19': {
      const sample = rockSamples[Math.floor(recorded / 2)];
      return atStation && sample ? `<figure class="side-rock">
        <div class="side-rock-surface" data-texture="${sample.group}" style="--rock-color:${sample.base};--rock-accent:${sample.accent}" aria-hidden="true"></div>
        <figcaption><strong>Sampel ${sample.id} · pembesaran model</strong><br>${sample.visible}</figcaption>
        </figure>` : '';
    }
    case 'S20': {
      const readings = railReadings.slice(0, recorded);
      return comparison('side-rail-table', 'Pemuaian ruas baja model', ['Suhu', 'Celah', 'Pertambahan panjang'],
        readings.map(row => [`${row.tempC} °C`, `${row.gapMm} mm`, `${row.growthMm} mm`]))
        + (readings.length ? `<figure class="side-rail-model side-scale">
          <figcaption>Celah antarujung · tampilan diperbesar</figcaption>
          ${readings.map(row => `<div class="side-rail-row"><span>${row.tempC} °C</span><span class="side-rail-sections" aria-hidden="true"
            style="--rail-gap:${row.gapMm * .35}rem"><i></i><i></i></span><strong>${row.gapMm} mm</strong></div>`).join('')}
        </figure>` : '');
    }
    case 'S21':
      return atStation || recorded ? routeMap(recorded) : '';
  }
}
