import type {NavigationArea,Point} from '../engine/navigation';

export const routes=['azur','amethyst','sun'] as const;
export type Route=typeof routes[number];
export type Room=Route|'hall';
const point=(x:number,z:number)=>({x,z});
export const doors={azur:point(-4.6,-2.4),amethyst:point(4.6,-2.4),sun:point(0,-4)};
export const chambers={
  azur:{name:'Galeri Azur',color:'#54eeff',source:point(-6,2),mirrors:[point(-2,2),point(-2,-2)],target:point(6,-2),start:3},
  amethyst:{name:'Lorong Kecubung',color:'#e995ff',source:point(-6,-2),mirrors:[point(-3,-2),point(-3,2),point(3,2)],target:point(3,-5),start:4},
  sun:{name:'Jantung Surya',color:'#ffce68',source:point(-6,2),mirrors:[point(-3,2),point(-3,-2),point(2,-2),point(2,1)],target:point(6,1),start:7},
};
export const spawn=()=>point(0,4);
export const approach=(p:Point)=>point(p.x,p.z+1.45);
export function caveArea(room:Room):NavigationArea{
  const items=room==='hall'?Object.values(doors):[...chambers[room].mirrors,chambers[room].source,chambers[room].target];
  return {bounds:{minX:-6.5,maxX:6.5,minZ:-5,maxZ:5},radius:.36,
    obstacles:items.map(p=>({...p,width:room==='hall'?2.6:1.05,depth:1}))};
}

// Rays travel between lattice points. A diagonal exchanges the axes,
// reversing both signs for a slash. Stop at a wall or a repeated ray.
export function traceBeam(room:Route,mask:number){
  const {source,target,mirrors}=chambers[room];
  const points=[source],hits:number[]=[],seen=new Set<string>();
  let {x,z}=source,dx=1,dz=0;
  while(true){
    x+=dx;z+=dz;
    if(x===target.x&&z===target.z)return {points:[...points,target],hits,lit:true};
    if(Math.abs(x)>=7||Math.abs(z)>=6)return {points:[...points,point(x,z)],hits,lit:false};
    const i=mirrors.findIndex(p=>p.x===x&&p.z===z);
    if(i<0)continue;
    const key=i+','+dx+','+dz;
    points.push(mirrors[i]);
    if(seen.has(key))return {points,hits,lit:false};
    seen.add(key);hits.push(i);
    const sign=mask&(1<<i)?1:-1;
    [dx,dz]=[dz*sign,dx*sign];
  }
}
export type CaveProgress={room:Room;angles:Record<Route,number>};
export const newCave=():CaveProgress=>({room:'hall',angles:{
  azur:chambers.azur.start,amethyst:chambers.amethyst.start,sun:chambers.sun.start,
}});
export const solved=(p:CaveProgress,r:Route)=>traceBeam(r,p.angles[r]).lit;
export const openSun=(p:CaveProgress)=>solved(p,'azur')||solved(p,'amethyst');
export function caveXP(p?:CaveProgress){
  return p?routes.reduce((sum,id)=>sum+(solved(p,id)?id==='sun'?100:50:0),0):0;
}
export function parseCave(raw:unknown){
  const p=raw as CaveProgress,result=newCave();
  if(!p||!(p.room==='hall'||routes.includes(p.room)))throw Error('Ruang gua tidak valid.');
  result.room=p.room;
  for(const id of routes){
    const value=p.angles?.[id];
    if(!Number.isInteger(value)||value<0||value>=2**chambers[id].mirrors.length)throw Error('Posisi cermin tidak valid.');
    result.angles[id]=value;
  }
  if(!openSun(result)&&(result.room==='sun'||result.angles.sun!==chambers.sun.start))throw Error('Jantung Surya masih tertutup.');
  return result;
}
// Keep each finished route when importing older or complementary backups.
export function mergeCave(current:CaveProgress|undefined,incoming:CaveProgress){
  const p=parseCave(incoming);
  if(current)for(const r of routes)if(solved(current,r))p.angles[r]=current.angles[r];
  return p;
}
export function rotate(p:CaveProgress,index:number):CaveProgress{
  const room=p.room;
  if(room==='hall'||solved(p,room)||!Number.isInteger(index)||!chambers[room].mirrors[index])return p;
  return {...p,angles:{...p.angles,[room]:p.angles[room]^(1<<index)}};
}
