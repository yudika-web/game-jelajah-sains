import type {Obstacle,Point} from '../engine/navigation';

// All intersections return the first fraction of this segment, or Infinity on a miss.
// Use relative motion so a target crossing a shot between rendered frames still counts.
export function contact(from:Point,to:Point,before:Point,after:Point,radius:number){
  const x=from.x-before.x,z=from.z-before.z;
  const dx=to.x-after.x-x,dz=to.z-after.z-z;
  const c=x*x+z*z-radius*radius;
  if(c<=0)return 0;
  const a=dx*dx+dz*dz,b=x*dx+z*dz;
  if(!a||b>=0)return Infinity;
  const disc=b*b-a*c;
  if(disc<0)return Infinity;
  const time=(-b-Math.sqrt(disc))/a;
  return time<=1?time:Infinity;
}

// Slab test in the ground plane. The same rectangles also bound movement.
export function entry(from:Point,to:Point,box:Obstacle,padding:number){
  let start=0,end=1;
  for(const axis of ['x','z'] as const){
    const half=(axis==='x'?box.width:box.depth)*.5+padding;
    const offset=box[axis]-from[axis],delta=to[axis]-from[axis];
    if(!delta){
      if(Math.abs(offset)>half)return Infinity;
      continue;
    }
    const a=(offset-half)/delta,b=(offset+half)/delta;
    start=Math.max(start,Math.min(a,b));
    end=Math.min(end,Math.max(a,b));
    if(start>end)return Infinity;
  }
  return start;
}

export function firstBarrier(from:Point,to:Point,boxes:readonly Obstacle[],padding:number){
  let fraction=Infinity,index=-1;
  for(let i=0;i<boxes.length;i++){
    const hit=entry(from,to,boxes[i],padding);
    if(hit<fraction){fraction=hit;index=i;}
  }
  return {fraction,index};
}

export function along(out:Point,from:Point,to:Point,f:number){
  out.x=from.x+(to.x-from.x)*f;out.z=from.z+(to.z-from.z)*f;
  return out;
}

export const orbRadius=.26;
export const dangerRadius=orbRadius+.4;
export function orbHeight(f:number,lob:boolean){
  return 1.85-1.34*f+Math.sin(Math.PI*f)*(lob?1.85:.24);
}

// The renderer reads this exact position, including early impacts on the route.
// The last ring is an area effect only if the orb reaches the ground unimpeded.
export class Orb {
  readonly position={x:0,z:0};
  private readonly next={x:0,z:0};
  private progress=0;
  height=0;
  barrier={fraction:Infinity,index:-1};
  result:'cover'|'hit'|'miss'|null=null;
  constructor(private readonly from:Point,private readonly to:Point,private radius:number,private lob=false){}
  lock(obstacles:readonly Obstacle[]){
    this.progress=0;this.height=orbHeight(0,this.lob);this.result=null;
    along(this.position,this.from,this.to,0);
    this.barrier=firstBarrier(this.from,this.to,obstacles,orbRadius);
  }
  advance(f:number,before:Point,after:Point){
    if(this.result)return this.result;
    along(this.next,this.from,this.to,f);
    // Lobbed spores can pass above the explorer on the high part of their arc.
    const t=contact(this.position,this.next,before,after,dangerRadius);
    const at=this.progress+(f-this.progress)*t;
    const body=Number.isFinite(at)&&orbHeight(at,this.lob)<=1.7+orbRadius ? at : Infinity;
    const stop=Math.min(body,this.barrier.fraction,f);
    this.progress=stop;this.height=orbHeight(stop,this.lob);
    along(this.position,this.from,this.to,stop);
    if(stop===this.barrier.fraction)this.result='cover';
    else if(stop===body)this.result='hit';
    else if(f>=1)this.result=Math.hypot(after.x-this.to.x,after.z-this.to.z)<=this.radius?'hit':'miss';
    return this.result;
  }
}
