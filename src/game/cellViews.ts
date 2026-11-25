import { cellParts, cellSlides, type CellPartId, type SlideId } from '../data/cellLab';

const onion = Array.from({ length: 8 }, (_, row) => Array.from({ length: 6 }, (_, col) => {
  const x = col * 100 - (row % 2) * 32, y = row * 46;
  return `<g transform="translate(${x} ${y})">
    <path d="M1 3L98 2l1 41-97 2Z" fill="#eed3e7" stroke="#82496f" stroke-width="1.8"/>
    <ellipse cx="${28 + (row * 7 + col * 11) % 54}" cy="${16 + (col * 3) % 15}" rx="5.1" ry="4.3" fill="#7c3e73"/>
  </g>`;
}).join('')).join('');

const cheek = [
  [53, 67, -25], [174, 43, 32], [244, 103, -40], [323, 145, 12], [143, 162, 39],
  [227, 225, -12], [363, 243, 26], [466, 69, -28], [515, 187, 40], [90, 262, -18], [415, 321, -30],
].map(([x,y,angle]) => `<g transform="translate(${x} ${y}) rotate(${angle}) scale(.42)">
  <path d="M-24-12Q-19-26 2-18T28-5L20 14Q3 26-10 16L-26 8Z" fill="#cddaf4" stroke="#57729c" stroke-width="1.4"/>
  <ellipse cx="-2" cy="1" rx="6.1" ry="5" fill="#394e85"/>
</g>`).join('');

export function microscopeView(id: SlideId, magnification: number, focus: number) {
  const sample = cellSlides[id];
  const error = Math.abs(focus - sample.focus);
  const zoomed = magnification === 400;
  const scale = 366 / (zoomed ? 135 : 540);
  const offset = zoomed ? [17 - 193 * scale, 14 - 90 * scale] : [17, 14];
  const length = zoomed ? 100 : 400;
  return `<figure class="cell-view">
    <svg viewBox="0 0 400 286" role="img" aria-label="Citra preparat simulasi · ${sample.name} · ${magnification}×">
      <defs>
        <filter id="cell-focus"><feGaussianBlur stdDeviation="${error * (zoomed ? .95 : 1.9)}"/></filter>
        <clipPath id="cell-field"><rect x="17" y="14" width="366" height="242"/></clipPath>
      </defs>
      <rect width="400" height="286" rx="12" fill="#21392f"/>
      <g clip-path="url(#cell-field)">
        <rect x="17" y="14" width="366" height="242" fill="#faf0ec"/>
        <g transform="translate(${offset.join(' ')}) scale(${scale})">
          <g filter="url(#cell-focus)">${id === 'onion' ? onion : cheek}</g>
        </g>
      </g>
      <path d="M28 239v6h91.5v-6" fill="none" stroke="#283d37" stroke-width="2"/>
      <text x="129" y="245" fill="#253b32">${length} µm</text>
      <text x="18" y="274" fill="white">Citra simulasi · ${magnification}×</text>
    </svg>
    <figcaption>Skala ilustratif untuk bidang pandang ini. ${error ? 'Citra kabur. Geser fokus ke satu sisi dan periksa ketajaman batas sel.' :
      magnification === 100 ? 'Fokus tepat pada pembesaran rendah. Perbesar untuk memeriksa ciri.' : 'Fokus tepat. Periksa bentuk dan struktur yang tampak.'}</figcaption>
  </figure>`;
}

export function comparisonView(selected?: CellPartId) {
  const high = (part: CellPartId, color: string) => selected === part ? '#b37232' : color;
  return `<figure class="cell-view"><svg viewBox="0 0 400 214" role="img" aria-label="Skema sel tumbuhan dan hewan${selected ? ' · ' + cellParts[selected].name : ''}">
    <rect width="400" height="214" rx="12" fill="#edf1e2"/>
    <rect x="24" y="40" width="150" height="124" rx="14" stroke="${high('wall','#50764f')}" stroke-width="9" fill="#dce9bb"/>
    <rect x="33" y="49" width="132" height="106" rx="10" stroke="${high('membrane','#5c966a')}" stroke-width="3" fill="${high('cytoplasm','#e2edc2')}"/>
    <ellipse cx="87" cy="103" rx="23" ry="19" fill="${high('nucleus','#846d9b')}"/>
    <path d="M231 74q17-32 55-33t70 38q22 29 4 55-20 36-66 25-36-1-56-21t-7-64Z"
      fill="${high('cytoplasm','#f0dce7')}" stroke="${high('membrane','#a86d95')}" stroke-width="5"/>
    <ellipse cx="286" cy="104" rx="23" ry="19" fill="${high('nucleus','#846d9b')}"/>
    <text x="100" y="190" text-anchor="middle">Sel tumbuhan</text><text x="298" y="190" text-anchor="middle">Sel hewan</text>
    </svg><figcaption>Model skematis untuk membandingkan bagian sel. Ukuran dan warna disederhanakan.</figcaption></figure>`;
}
