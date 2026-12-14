import {canopyCrossing,rimbaTrails} from '../data/rimbaTrails';
import {walkable,type Point} from '../engine/navigation';
import {sites,type WildRun} from './wildRun';
import {wildIds} from './wildProgress';

// Rotate the north–south trail to fit above the destination buttons on small screens.
export function wildMap(run:WildRun,player:Point){
  const bridge=walkable({x:-40,z:-50},run.area);
  const trails=bridge?[...rimbaTrails,canopyCrossing]:rimbaTrails;
  const wide=player.z>0||player.z< -84||player.x> -59;
  const scale=wide?1:3;
  const x=(z:number)=>wide?110-z:38-z*scale;
  const y=(v:number)=>wide?99+v:9+(v+90)*scale;
  const pins=wildIds.map((id,i)=>{
    const site=sites[id],done=run.clears.includes(id);
    const color=done?'#7bf4c2':run.foes.has(id)?'#ffda89':'#b0c0ba';
    return `<g transform="translate(${x(site.z)} ${y(site.x)})">
      <circle r="${wide?6:11}" fill="${color}" stroke="#143d3e" stroke-width="1.5"/>
      <text y="${wide?3:5}" text-anchor="middle" font-size="${wide?9:14}" font-weight="bold" fill="#15383b">${done?'✓':i===3?'♛':i+1}</text></g>`;
  }).join('');
  return `<svg class="wild-map" role="img" aria-label="Jalur Rimba. Utara di kanan, titik biru menunjukkan posisimu." viewBox="0 0 312 ${wide?126:112}">
    <g fill="#497b66">${trails.map(t=>`<rect x="${x(t.maxZ)}" y="${y(t.minX)}" width="${(t.maxZ-t.minZ)*scale}" height="${(t.maxX-t.minX)*scale}"/>`).join('')}</g>
    ${pins}<circle cx="${x(player.z)}" cy="${y(player.x)}" r="5" fill="#218aff" stroke="white" stroke-width="2"/>
    <g fill="#f8edca" font-size="12"><text x="15" y="100"><tspan fill="#5fafff">●</tspan> Kamu</text><text x="241" y="100">Utara →</text></g></svg>`;
}
