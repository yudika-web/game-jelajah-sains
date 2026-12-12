import * as THREE from 'three';
import type { RegionId } from '../game/gameState';

export function buildDaySky(){
  const map=new THREE.TextureLoader().load('./assets/field-sky.webp');map.colorSpace=THREE.SRGBColorSpace;
  map.wrapS=THREE.RepeatWrapping;
  const material=new THREE.ShaderMaterial({
    uniforms:{dayMap:{value:map},haze:{value:0},
      drift:{value:0}, night:{value:0}, cover:{value:0}, horizon:{value:new THREE.Color()},
      tint:{value:new THREE.Color()}, orb:{value:new THREE.Vector3()}},
    side:THREE.BackSide,depthWrite:false,
    vertexShader:`varying vec2 skyUV; varying vec3 ray;
      void main(){skyUV=uv;ray=position;vec4 clip=projectionMatrix*vec4(mat3(viewMatrix)*position,1.0);gl_Position=clip.xyww;}`,
    fragmentShader:`varying vec2 skyUV; varying vec3 ray;
      uniform sampler2D dayMap;
      uniform float haze,drift,night,cover;
      uniform vec3 tint,horizon,orb;
      float hash(vec2 p) {
        vec3 a=fract(vec3(p.xyx)*.1031);
        a+=dot(a,a.yzx+33.33);
        return fract((a.x+a.y)*a.z);
      }
      void main(){
        vec3 dir=normalize(ray);
        vec3 sky=texture2D(dayMap,skyUV+vec2(drift,0.)).rgb*tint;
        sky=mix(sky,horizon,.54*cover);
        sky=mix(horizon,sky,smoothstep(-.07,.34,dir.y));
        float d=length(dir-orb);
        vec3 disc=mix(vec3(1.,.76,.38),vec3(.72,.88,1.),night);
        float shine=.23*exp(-d*8.)+.82*(1.-smoothstep(.042,.046,d));
        sky+=disc*shine*(1.-cover);
        if(night>.01 && dir.y>0. && cover<1.){
          vec2 cell=skyUV*vec2(380.,190.);
          float seed=hash(floor(cell));
          float point=1.-smoothstep(.01,.18,length(fract(cell)-.5));
          sky+=vec3(.82,.91,1.)*point*step(.91,seed)*night*(1.-cover)*smoothstep(0.,.16,dir.y);
        }
        gl_FragColor=vec4(mix(sky,vec3(.60,.49,.35)*tint,haze),1.);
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
