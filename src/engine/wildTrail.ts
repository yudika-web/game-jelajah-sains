import * as T from 'three';

// A single map blends the gravel junction with the earth track. Its height is
// between the trail and the first raised plank. No picking or collision proxy.
export function wildTrail(parent:T.Group){
  if(typeof document==='undefined')return;
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=1536;
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  let seed=18;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  ctx.scale(512/10,1536/37);
  const grad=ctx.createLinearGradient(0,0,10,0);
  for(const [i,color] of ['#7e844c','#bdae70','#d6b582','#e7c48b','#d5b984','#ad9d62','#818653'].entries())
    grad.addColorStop([0,.13,.33,.5,.68,.88,1][i],color);
  ctx.fillStyle=grad;ctx.fillRect(0,0,10,37);
  const patch=(x:number,z:number,w:number,h:number,color:string)=>{
    ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,z,w,h,rand()*Math.PI,0,Math.PI*2);ctx.fill();
  };
  for(let i=0;i<6600;i++){
    const x=rand()*10,z=rand()*37;
    patch(x,z,rand()*.082+.025,.026,i%2?'#785a3d39':'#fff0b550');
  }
  for(const side of [-1,1]){
    for(let j=0;j<21;j++){
      const x=5+side*(4.9-rand()*1.4),z=rand()*37;
      for(let i=0;i<42;i++)
        patch(x+rand()*2.4-1.2,z+rand()*2.7-1.35,.2+rand()*.6,.14+rand()*.19,'#19382c19');
      for(let i=0;i<22;i++){
        const xx=x+rand()*3-1.5,zz=z+rand()*3-1.5;
        patch(xx,zz,.16,.07,i%2?'#adb246aa':'#ebbd63c9');
      }
    }
    for(let i=0;i<23;i++){
      const z=i*1.55+.42+(side===1?.68:0);
      const x=5+.63*Math.sin(z*.55)+side*.31;
      patch(x,z,.135,.082,'#7e57374f');
      for(const dx of [-1,0,1])patch(x+dx*.119,z-.155+.06*Math.abs(dx),.057,.035,'#7e57375c');
    }
  }
  const mask=ctx.createLinearGradient(0,0,0,37);
  for(const [i,alpha] of [0,1,1,0].entries())mask.addColorStop([0,.05,.96,1][i],'rgba(0,0,0,'+alpha+')');
  ctx.globalCompositeOperation='destination-in';ctx.fillStyle=mask;ctx.fillRect(0,0,10,37);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;
  const path=new T.Mesh(new T.PlaneGeometry(10,37),new T.MeshLambertMaterial({map,transparent:true,depthWrite:false}));
  path.rotation.x=-Math.PI/2;path.position.set(-82,.039,-20.5);path.name='jejak-rimba';
  path.raycast=()=>{};parent.add(path);
}
