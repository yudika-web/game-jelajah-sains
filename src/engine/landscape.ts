import * as THREE from 'three';
import type { RegionId } from '../game/gameState';
import { regions } from '../data/regions';
import { EnvironmentKit } from './environmentKit';

const biomes = {
  town: ['#587d68','#799568','#536c74'], garden: ['#557754','#879a58','#668680'],
  river: ['#48796f','#88a67b','#587f86'], rimba: ['#365e50','#65805e','#4c7474'],
  workshop: ['#667c68','#879669','#627989'], geopark: ['#846b59','#b0926d','#736a71'],
  coast: ['#468378','#79a88e','#60898e'],
} as const;

function randomSource(seed: number) {
  return () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
}

/** Distant land begins outside the navigable rectangle. Vertex colours keep the entire relief in one draw. */
export function buildHinterland(root: THREE.Group, region: Exclude<RegionId, 'space'>) {
  const {minX,maxX,minZ,maxZ} = regions[region].navigation.bounds;
  const cx=(minX+maxX)/2, cz=(minZ+maxZ)/2;
  const halfX=(maxX-minX)/2, halfZ=(maxZ-minZ)/2;
  const palette=biomes[region], seed=regions[region].code.charCodeAt(2);
  const random=randomSource(seed), vertices:number[]=[], colors:number[]=[];
  const sections=96;
  const rings: THREE.Vector3[][] = [[],[],[],[],[],[]];
  for(let i=0;i<sections;i++){
    const angle=2*Math.PI*i/sections, x=Math.cos(angle), z=Math.sin(angle);
    const edge=Math.min(halfX/Math.abs(x),halfZ/Math.abs(z));
    const ridge=.5+.22*Math.sin(5*angle+seed)+.18*Math.cos(3*angle)+.1*Math.sin(13*angle);
    const sea=region==='coast' && x>.23;
    const profile=[[-.5,-3],[6,-2],[14,sea?-2:1.2],[24,sea?-2:3+ridge*4],[38,sea?-2:1.5],[57,sea?ridge*5:4+ridge*(region==='geopark'?29:21)]];
    for (const [j,[offset,h]] of profile.entries()) {
      const r=edge+offset;
      rings[j].push(new THREE.Vector3(cx+x*r,h+(j>2?random()*.75:0),cz+z*r));
    }
  }
  const tint=new THREE.Color();
  function triangle(a:THREE.Vector3,b:THREE.Vector3,c:THREE.Vector3,color:string){
    tint.set(color).multiplyScalar(.91+random()*.13);
    for(const p of [a,b,c]){ vertices.push(p.x,p.y,p.z);colors.push(tint.r,tint.g,tint.b); }
  }
  for(let j=1;j<rings.length;j++)for(let i=0;i<sections;i++){
    const n=(i+1)%sections, a=rings[j-1][i],b=rings[j-1][n],c=rings[j][n],d=rings[j][i];
    const sea=region==='coast'&&c.x>maxX && c.y<0;
    const color=sea?'#629e9f':palette[j===5?2:j===3?1:0];
    triangle(a,b,c,color);triangle(a,c,d,color);
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geometry.computeVertexNormals();
  const land=new THREE.Mesh(geometry,new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true,side:THREE.DoubleSide}));
  land.name='regional-horizon';root.add(land);

  // Small groves break up the near ridge and leave a channel open towards the sea.
  // A phone in low quality never allocates the distant grove geometry.
  let grove:THREE.Group|undefined;
  return (visible:boolean)=>{
    if(!grove && visible) {
      const trees=new EnvironmentKit(root);
      for(let i=0;i<sections;i+=2){
        const base=rings[3][i];
        if(region==='coast'&&base.x>maxX || region==='geopark'&&i%6!==0)continue;
        for(let k=0;k<3;k++){
          const x=base.x+(random()-.5)*4,z=base.z+(random()-.5)*4,h=2+random()*4;
          trees.cylinder(.27,h,'#675f4b',x,base.y+h*.39,z);
          for(let l=0;l<3;l++)trees.rock(x+(l-1)*.8,base.y+h+l*.29,z+random()*.7,h*.43,h*.32,h*.45,palette[l%2],i+k+l);
        }
      }
      trees.finishTinted();
      trees.root.traverse(n=>{if(n instanceof THREE.Mesh)n.name='horizon-grove';});
      grove=trees.root;
    }
    if(grove)grove.visible=visible;
  };
}

const surfaces:Record<string,'grass'|'path'|'paving'|'sand'>={};
for(const color of ['7da57c','7d9e64','87a879','81936d','9aab97','738361','647b5c','b4b494','8b9c74','92a494'])surfaces[color]='grass';
for(const color of ['dfd7ba','e8e0c8','e0d3b5','d7c9aa'])surfaces[color]='paving';
for(const color of ['e2cd9d','d9c495','dcc79c','bcaa80','c5b38d','b4a77f','cab995','dfd5b1','d8ccaa','ded1b1','d6c4a3','c4a779','d5c89f'])surfaces[color]='path';
surfaces.e8d29b='sand';
export function terrainSurface(color:number){return surfaces[color.toString(16).padStart(6,'0')];}

/** Neutral, seamless pigment maps. World-space UVs give stones and blades a consistent scale. */
export function terrainPigment(kind:ReturnType<typeof terrainSurface>){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
  const c=canvas.getContext('2d')!,rand=randomSource(991);
  c.fillStyle='#f0f0f0';c.fillRect(0,0,256,256);
  if(kind==='paving'){
    for(let row=0;row<8;row++)for(let col=-1;col<5;col++){
      const x=col*64+(row%2)*32,y=row*32,light=Math.floor(218+rand()*26);
      c.fillStyle='#b2b2b2';c.fillRect(x,y,64,32);
      c.fillStyle='rgb('+light+','+light+','+light+')';c.beginPath();c.roundRect(x+1,y+1,62,30,3);c.fill();
      c.fillStyle='#ffffff65';c.fillRect(x+4,y+2,56,1);
    }
  }
  for(let i=0;i<(kind==='grass'?2300:4200);i++){
    const x=rand()*256,y=rand()*256,v=rand();
    c.fillStyle=v>.45?'rgba(255,255,255,.38)':kind==='grass'?'rgba(61,77,46,.28)':'rgba(77,71,58,.23)';
    c.beginPath();c.ellipse(x,y,kind==='grass'?1+rand()*2:.45+rand(),kind==='grass'?.65:.5,rand()*2,0,Math.PI*2);c.fill();
  }
  // Add relief to the same repeating map, without extra geometry or samplers.
  if(kind==='grass'||kind==='path'||kind==='sand'){
    for(let i=0;i<100;i++){
      const x=6+rand()*244,y=6+rand()*244;
      if(kind==='grass'){
        for(const dx of [-3,0,3]){
          c.beginPath();c.moveTo(x,y);c.lineTo(x+dx,y-2-rand()*4);c.lineTo(x+1.6,y);
          c.fillStyle=dx===0?'#ffffea85':'#47653965';c.fill();
        }
      }else{
        const r=.9+rand()*2.4;
        for(const d of [1,0]){
          c.fillStyle=d?'#795c4845':'#fff8e595';
          c.beginPath();c.ellipse(x,y+d,r,.65*r,x*.011,0,Math.PI*2);c.fill();
        }
      }
    }
  }
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
  texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.anisotropy=4;
  return texture;
}
