import * as THREE from 'three';

type Part = {geometry: THREE.BufferGeometry; color: THREE.Color};

/**
 * Only for solid, untextured Lambert scenery. Keep source indices and positions,
 * pack normals/linear RGB, and skip UVs. Textured ground and live props stay separate.
 */
function pack(parts: Part[]) {
  let vertices=0, indices=0;
  for(const {geometry} of parts) {
    const count=geometry.getAttribute('position').count;
    vertices+=count;
    indices+=geometry.index?.count??count;
  }
  const positions=new Float32Array(vertices*3);
  const normals=new Int16Array(vertices*3);
  const colors=new Uint16Array(vertices*3);
  const elements=vertices>65535 ? new Uint32Array(indices) : new Uint16Array(indices);
  let offset=0, cursor=0;
  for(const {geometry,color} of parts) {
    const p=geometry.getAttribute('position'), n=geometry.getAttribute('normal');
    const red=Math.round(color.r*65535), green=Math.round(color.g*65535), blue=Math.round(color.b*65535);
    for(let i=0;i<p.count;i++){
      const j=(offset+i)*3;
      positions[j]=p.getX(i);positions[j+1]=p.getY(i);positions[j+2]=p.getZ(i);
      normals[j]=Math.round(n.getX(i)*32767);normals[j+1]=Math.round(n.getY(i)*32767);normals[j+2]=Math.round(n.getZ(i)*32767);
      colors[j]=red;colors[j+1]=green;colors[j+2]=blue;
    }
    const index=geometry.index;
    for(let i=0;i<(index?.count??p.count);i++) elements[cursor++]=offset+(index?index.getX(i):i);
    offset+=p.count;
    geometry.dispose();
  }
  const output=new THREE.BufferGeometry();
  output.setAttribute('position',new THREE.BufferAttribute(positions,3));
  output.setAttribute('normal',new THREE.BufferAttribute(normals,3,true));
  output.setAttribute('color',new THREE.BufferAttribute(colors,3,true));
  output.setIndex(new THREE.BufferAttribute(elements,1));
  return output;
}

// Group larger landscapes by location so Three can skip whole off-camera sections.
// Keep each object intact, including objects crossing a cell boundary.
export function finishScenery(root:THREE.Group,batches:Map<string,THREE.BufferGeometry[]>,name:string) {
  let vertices=0;
  for(const parts of batches.values()) for(const part of parts) vertices+=part.getAttribute('position').count;
  const cells=new Map<string,Part[]>();
  for(const [hex,parts] of batches) {
    const color=new THREE.Color(hex);
    for(const geometry of parts) {
      let cell='local';
      if(vertices>8000) {
        const p=geometry.getAttribute('position');
        cell=Math.floor(p.getX(0)/32)+','+Math.floor(p.getZ(0)/32);
      }
      const group=cells.get(cell)??[];
      group.push({geometry,color});
      cells.set(cell,group);
    }
  }
  batches.clear();
  if(!cells.size) return;
  const material=new THREE.MeshLambertMaterial({vertexColors:true});
  for(const parts of cells.values()) {
    const mesh=new THREE.Mesh(pack(parts),material);
    mesh.name=name;
    root.add(mesh);
  }
}
