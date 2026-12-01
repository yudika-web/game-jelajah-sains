import { materialIds, materials } from '../data/electromagnetContent';
import { cartPull, forestSpecimens, hornbillCounts, rampReadings, restorationPlots, type trailLessonIds } from '../data/trailLessons';
import { albumIllustration } from './albumIllustration';

function comparison(id: string, caption: string, headings: readonly string[], rows: readonly (readonly (string | number)[])[]) {
  if (!rows.length) return '';
  return `<div class="table-scroll side-scale"><table id="${id}" class="side-comparison"><caption>${caption}</caption>
    <thead><tr>${headings.map(label => `<th scope="col">${label}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(([name, ...values]) =>
      `<tr><th scope="row">${name}</th>${values.map(value => `<td>${value}</td>`).join('')}</tr>`).join('')}</tbody>
    </table></div>`;
}

export function trailLessonModel(id: typeof trailLessonIds[number], recorded: number, atStation: boolean) {
  switch (id) {
    case 'S07': {
      const organism = forestSpecimens[recorded];
      return atStation && organism ? albumIllustration(organism) : '';
    }
    case 'S08':
      return (recorded >= 2 ? '<p class="callout">Buah ara → enggang</p>' : '') +
        (recorded >= 3 ? comparison('side-seed-table', 'Hitungan biji utuh pada dua area', ['Area', 'Sebelum', 'Sesudah'],
          hornbillCounts.map(row => [row.site, row.before, row.after])) : '');
    case 'S09':
      return comparison('side-plot-table', 'Pembacaan sesudah hujan virtual', ['Petak', 'Tutupan tumbuhan', 'Alur erosi'],
        restorationPlots.slice(0, recorded).map(row => [row.id === 'open' && recorded >= 3 ? `${row.name} · Ditandai` : row.name,
          `${row.cover}%`, row.damaged]));
    case 'S10': {
      const rows: [string, string][] = [];
      if (recorded >= 1) rows.push(['Roda lama', `${cartPull.wornN} N`]);
      if (recorded >= 3) rows.push(['Roda pengganti', `${cartPull.fittedN} N`]);
      return comparison('side-cart-table', 'Gaya tarik pada laju tetap', ['Kondisi roda', 'Gaya'], rows);
    }
    case 'S11':
      return comparison('side-magnet-table', 'Sampel pada kondisi magnet yang sama', ['Sampel', 'Respons', 'Baki'],
        materialIds.slice(0, recorded).map((key, index) => {
          const sample = materials[key];
          const sorted = recorded > materialIds.length + index;
          return [sample.name, sample.lifted ? 'Terangkat' : 'Tetap di meja',
            sorted ? (sample.lifted ? 'Baki tertarik' : 'Baki tidak terangkat') : 'Belum dipilah'];
        }));
    case 'S12':
      return comparison('side-ramp-table', 'Dua bidang miring dengan kenaikan sama', ['Lintasan', 'Panjang', 'Gaya'],
        rampReadings.slice(0, recorded).map(row => [row.label, `${row.distanceM} m`, `${row.forceN} N`]));
  }
}
