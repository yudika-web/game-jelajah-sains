import * as THREE from 'three';
import type { RegionId } from '../game/gameState';

export function buildDaySky(){
  const map=new THREE.TextureLoader().load('./assets/field-sky.webp');map.colorSpace=THREE.SRGBColorSpace;
  const material=new THREE.ShaderMaterial({
    uniforms:{dayMap:{value:map},haze:{value:0}},
    side:THREE.BackSide,depthWrite:false,
    vertexShader:`varying vec2 skyUV;
      void main(){skyUV=uv;vec4 clip=projectionMatrix*vec4(mat3(viewMatrix)*position,1.0);gl_Position=clip.xyww;}`,
    fragmentShader:`varying vec2 skyUV;uniform sampler2D dayMap;uniform float haze;
      void main(){vec3 sky=texture2D(dayMap,skyUV).rgb;
        gl_FragColor=vec4(mix(sky,vec3(.60,.49,.35),haze),1.);
        #include <colorspace_fragment>
      }`,
  });
  const sky=new THREE.Mesh(new THREE.SphereGeometry(1,24,12),material);
  sky.frustumCulled=false;sky.renderOrder=20;sky.name='day-sky';return sky;
}

/** Cache static architecture and foliage once per region. Moving learning instruments never cast a frozen shadow. */
export function configureFieldShadows(renderer:THREE.WebGLRenderer,scene:THREE.Scene,root:THREE.Group,region:RegionId,low:boolean){
  const sun=scene.children.find(n=>n instanceof THREE.DirectionalLight) as THREE.DirectionalLight;
  const enabled=!low&&region!=='space';
  renderer.shadowMap.type=THREE.BasicShadowMap;renderer.shadowMap.enabled=enabled;renderer.shadowMap.autoUpdate=false;
  sun.castShadow=enabled;
  if(!enabled){
    sun.shadow.dispose();
    sun.shadow.map=null;
    sun.shadow.mapPass=null;
    return;
  }
  const range=region==='rimba'?88:region==='workshop'?47:35;
  const x=region==='rimba'?-38:0,z=region==='rimba'?-51:0;
  sun.target.position.set(x,0,z);sun.target.updateMatrixWorld();
  sun.position.set(x-38,66,z+29);sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera,{left:-range,right:range,top:range,bottom:-range,near:.5,far:210});
  sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00045;sun.shadow.normalBias=.045;
  root.traverse(n=>{
    if(!(n instanceof THREE.Mesh)||!(n.material instanceof THREE.MeshLambertMaterial)||n.material.transparent)return;
    n.receiveShadow=true;
    if(n.userData.movableDisplay)return;
    n.castShadow=n.name==='town-static-batch'||n.name==='land-static-batch'||n.name==='environment-batch'||n.parent?.name.startsWith('town-prop-')===true;
  });
  renderer.shadowMap.needsUpdate=true;
}
