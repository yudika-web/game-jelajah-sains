import { albumSpecimens, type AlbumId } from '../data/albumContent';

const views: Record<AlbumId, string> = {
  albumFern: `
    <path d="M60 190Q111 82 182 40M262 198Q276 119 292 54" stroke="#457244" stroke-width="6" fill="none"/>
    ${[0, 1, 2, 3, 4].map(i => `<path d="M${84+i*17} ${143-i*20}q-37 -38 -56 -12 20 12 56 12m0 0q45 -19 62 -1 -29 14 -62 1" fill="#719754"/>`).join('')}
    <path d="M263 182Q214 133 228 80q66 7 82 34 9-41 58-45 0 77-105 113" fill="#779956"/>
    ${[0, 1, 2, 3, 4].map(i => `<circle cx="${255+i*11}" cy="${112+i*10}" r="3.8" fill="#925b38"/><circle cx="${292+i*10}" cy="${163-i*10}" r="3.8" fill="#925b38"/>`).join('')}
    <text x="24" y="224">Helaian atas</text><text x="226" y="224">Helaian bawah</text>`,
  albumMoss: `
    <path d="M37 179Q36 133 79 145q30-35 63-10 35-31 69-1 30-28 65 2 49-7 66 37l-10 29H52Z" fill="#718e47"/>
    ${[0, 1, 2, 3].map(i => `<path d="M${110+i*52} 161q-13-58 ${i%2 ? -12 : 14} -${70+i%2*19}" fill="none" stroke="#916b43" stroke-width="3"/><ellipse cx="${124+i*52-(i%2)*26}" cy="${91-i%2*19}" rx="10" ry="6" fill="#aa753e" transform="rotate(-24 ${124+i*52-(i%2)*26} ${91-i%2*19})"/>`).join('')}
    <path d="M42 196h300" stroke="#674f31" stroke-width="12"/>`,
  albumDragonfly: `
    <g fill="#cee4d8" stroke="#65837c" stroke-width="2">
    <path d="M190 103Q115 20 40 50q-1 35 150 64Z"/><path d="M193 119Q74 79 33 119q6 29 160 12Z"/>
    <path d="M210 103Q285 20 360 50q1 35-150 64Z"/><path d="M207 119Q326 79 367 119q-6 29-160 12Z"/></g>
    <path d="M183 101l-40-12-9-13m49 37-43 1-9 12m53 0-40 18-4 13M217 101l40-12 9-13m-49 37 43 1 9 12m-53 0 40 18 4 13" stroke="#304640" stroke-width="3" fill="none"/>
    <ellipse cx="200" cy="116" rx="16" ry="29" fill="#39776c"/><circle cx="200" cy="81" r="14" fill="#305b53"/>
    <path d="M200 135v72" stroke="#39776c" stroke-width="13"/><path d="M194 151h12m-12 13h12m-12 13h12m-12 13h12" stroke="#88a559" stroke-width="2"/>`,
  albumFlower: `
    <path d="M200 115v88m0-27q-43-34-72-12 35 28 72 20" stroke="#557b46" fill="#739953" stroke-width="6"/>
    <g fill="#c56c8b" stroke="#aa506f" stroke-width="2">${[0, 60, 120, 180, 240, 300].map(angle => `<ellipse cx="200" cy="68" rx="21" ry="36" transform="rotate(${angle} 200 104)"/>`).join('')}</g>
    <circle cx="200" cy="104" r="26" fill="#f1c66a"/>
    <g fill="#9b573d">${[0, 72, 144, 216, 288].map(angle => `<ellipse cx="200" cy="89" rx="4" ry="6" transform="rotate(${angle} 200 104)"/>`).join('')}</g>
    <circle cx="200" cy="104" r="5" fill="#637d48"/>`,
  albumSpider: `
    <g stroke="#614838" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round">
    ${[0, 1, 2, 3].map(i => `<path d="M181 ${96+i*11}L${111-i*5} ${62+i*32}L${75+i*3} ${34+i*56}"/><path d="M219 ${96+i*11}L${289+i*5} ${62+i*32}L${325-i*3} ${34+i*56}"/>`).join('')}</g>
    <ellipse cx="200" cy="146" rx="46" ry="39" fill="#8b6749"/><ellipse cx="200" cy="98" rx="28" ry="29" fill="#70513d"/>
    <circle cx="192" cy="83" r="3" fill="#f6e2bc"/><circle cx="208" cy="83" r="3" fill="#f6e2bc"/>`,
  albumFrog: `
    <path d="M152 127q-47-8-33 33 26 13 51 2m81-35q47-8 33 33-26 13-51 2" fill="none" stroke="#507545" stroke-width="18" stroke-linecap="round"/>
    <path d="M173 149l-37 35 19 7m71-42 37 35-19 7" fill="none" stroke="#759956" stroke-width="8" stroke-linecap="round"/>
    <ellipse cx="200" cy="126" rx="61" ry="44" fill="#6b9257"/>
    <ellipse cx="200" cy="93" rx="51" ry="27" fill="#7da365"/><circle cx="167" cy="76" r="14" fill="#8dae66"/><circle cx="233" cy="76" r="14" fill="#8dae66"/>
    <circle cx="167" cy="76" r="7" fill="#263d35"/><circle cx="233" cy="76" r="7" fill="#263d35"/><path d="M169 99q30 15 62 0" fill="none" stroke="#43683f" stroke-width="3"/>`,
};

export function albumIllustration(id: AlbumId) {
  return `<figure class="album-scope">
    <svg viewBox="0 0 400 240" role="img" aria-label="Model ${albumSpecimens[id].label.toLowerCase()} dari jarak dekat">
      <rect width="400" height="240" rx="18" fill="#eef1db"/>
      ${views[id]}
    </svg>
    <figcaption>Pembesaran model simulasi. ${albumSpecimens[id].hint}</figcaption>
  </figure>`;
}
