export type ResolutionMode='auto'|'hd'|'economy';

// Keep the number of shaded pixels bounded on large screens. A 390 × 844
// phone can use its full 3× density in HD, even after rotating.
export function renderRatio(mode:ResolutionMode,dpr:number,width:number,height:number,phone:boolean,light:boolean,scale=1){
  const density=Number.isFinite(dpr)&&dpr>0?dpr:1;
  const area=Math.max(1,width*height);
  if(mode==='hd')return Math.min(density,3,Math.sqrt(3_000_000/area));
  if(mode==='economy')return Math.min(density,1,Math.sqrt(1_650_000/area))*scale;
  if(phone){
    const base=Math.min(density,2,Math.sqrt(1_650_000/area));
    return Math.min(base,Math.max(Math.min(density,1.5),base*scale));
  }
  return Math.min(density,light?1:1.5,Math.sqrt(3_000_000/area))*scale;
}
