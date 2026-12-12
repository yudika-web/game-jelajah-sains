import * as THREE from 'three';
import {schoolLamps,gateLamps,streetLamps} from './lanterns';
import type {RegionId} from '../game/gameState';
import type {Climate} from '../game/climate';
import {buildDaySky} from './daylight';
import {environmentStyle as base} from './environmentStyle';

function palette(upper:string,ground:string,sun:string,horizon:string,tint:string,fill:number,key:number,night:number){
  return {upper:new THREE.Color(upper),ground:new THREE.Color(ground),sun:new THREE.Color(sun),
    horizon:new THREE.Color(horizon),tint:new THREE.Color(tint),fill,key,night};
}
const colors={
  day:palette(base.hemisphere.sky,base.hemisphere.ground,base.sun.color,base.sky,'#ffffff',base.hemisphere.intensity,base.sun.intensity,0),
  dawn:palette('#ffdecd','#868ab2','#ffbe87','#ffc1a5','#ffd5d7',1.5,2,.12),
  dusk:palette('#e3c0ea','#846897','#ff9952','#f79c81','#d896bb',1.42,2.1,.28),
  night:palette('#9cbcf1','#8792bd','#abcaff','#384d7b','#394878',1.18,.86,1)
};
const overcast=new THREE.Color('#b3cce3');
const haze=new THREE.Color('#cbb59a'),forest=new THREE.Color('#d3dfce');
const lerp=THREE.MathUtils.lerp;

// Positions wrap in world coordinates so the rain doesn't turn with the camera.
function makeRain(){
  const geometry=new THREE.BufferGeometry(),drops=[];
  let seed=31;
  function random(){seed=(seed*16807)%2147483647;return seed/2147483647;}
  for(let i=0;i<1152;i++){
    const x=random()*24,y=random()*14,z=random()*24;
    drops.push(x,y,z,x,y,z);
  }
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(drops,3));
  const material=new THREE.ShaderMaterial({
    uniforms:{time:{value:0},strength:{value:0},center:{value:new THREE.Vector3()}},
    transparent:true,depthWrite:false,
    vertexShader:`
      uniform vec3 center; uniform float time,strength; varying float alpha;
      void main(){
        float tip=float(gl_VertexID%2);
        float speed=8.4+float((gl_VertexID/2)%4)*.7;
        vec3 p=position;
        p.y=mod(p.y-time*speed,14.);
        p.xz=center.xz+mod(p.xz-center.xz+12.+vec2(-.13,.03)*p.y,24.)-12.;
        p+=vec3(-.038,.29,.008)*tip;
        vec4 view=modelViewMatrix*vec4(p,1.);
        alpha=strength*(.32-.24*tip)*smoothstep(1.4,4.,-view.z);
        gl_Position=projectionMatrix*view;
      }`,
    fragmentShader:`varying float alpha;
      void main(){gl_FragColor=vec4(.78,.89,1.,alpha);}`
  });
  const rain=new THREE.LineSegments(geometry,material);
  rain.name='field-rain';rain.frustumCulled=false;rain.raycast=()=>{};
  return rain;
}

// One depth-tested pass for the warm light around the existing lanterns.
function makeLights(region:RegionId){
  const points=region==='town'?
    [...streetLamps,...schoolLamps].flat():region==='rimba'?gateLamps.flat():[];
  if(!points.length)return null;
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  const material=new THREE.ShaderMaterial({
    uniforms:{strength:{value:0},height:{value:1}},blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,
    vertexShader:`uniform float height;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        p.z+=.23;
        gl_PointSize=clamp(height*1.6/max(1.,-p.z),1.,240.);
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`uniform float strength;
      void main(){
        float d=length(gl_PointCoord-.5);
        float light=.64*exp(-d*8.)+1.-smoothstep(.065,.12,d);
        gl_FragColor=vec4(1.,.72,.32,light*strength);
      }`
  });
  const lights=new THREE.Points(geometry,material);
  lights.name='lantern-glow';lights.raycast=()=>{};
  // Soft pools on the paving. A single instanced plane needs no extra point lights or shadows.
  if(region==='town'){
    const pool=new THREE.InstancedMesh(new THREE.PlaneGeometry(4.7,4.7),new THREE.ShaderMaterial({
      uniforms:{strength:material.uniforms.strength},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
      vertexShader:`varying vec2 coord;
        void main(){
          coord=uv-.5;
          gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
        }`,
      fragmentShader:`uniform float strength; varying vec2 coord;
        void main(){
          float glow=1.-smoothstep(0.,.5,length(coord));
          gl_FragColor=vec4(1.,.57,.19,.32*glow*strength);
        }`
    }),points.length/3);
    const plane=new THREE.Matrix4().makeRotationX(-Math.PI/2);
    for(let i=0;i<pool.count;i++)pool.setMatrixAt(i,plane.setPosition(points[3*i],.11,points[3*i+2]));
    pool.raycast=()=>{};lights.add(pool);
  }
  return lights;
}

export class FieldAtmosphere {
  readonly sky=buildDaySky();
  private rain=makeRain();
  private lights:ReturnType<typeof makeLights>;
  private forest:boolean;
  private hemisphere:THREE.HemisphereLight;
  private sun:THREE.DirectionalLight;
  private fog:THREE.Fog;
  constructor(private scene:THREE.Scene,root:THREE.Group,region:RegionId){
    this.forest=region==='rimba';
    this.fog=scene.fog as THREE.Fog;
    this.hemisphere=scene.children.find(n=>n instanceof THREE.HemisphereLight)!;
    this.sun=scene.children.find(n=>n instanceof THREE.DirectionalLight)!;
    this.lights=makeLights(region);
    root.add(this.sky,this.rain);
    if(this.lights)root.add(this.lights);
  }
  resetLight(){
    this.sun.color.copy(colors.day.sun);this.sun.intensity=colors.day.key;
    this.hemisphere.color.copy(colors.day.upper);this.hemisphere.groundColor.copy(colors.day.ground);
    this.hemisphere.intensity=colors.day.fill;
  }
  frame(c:Climate, camera:THREE.Camera,height:number,low:boolean,reduced:boolean,submerged:boolean,inspection:boolean){
    const u=this.sky.material.uniforms;
    this.sky.visible=!submerged;
    const active=!submerged&&!inspection;
    this.rain.visible=active&&!reduced&&c.rain>.01;
    if(submerged){
      if(this.lights)this.lights.visible=false;
      this.resetLight();return false;
    }
    const a=active?colors[c.from]:colors.day,b=active?colors[c.to]:colors.day,t=c.blend;
    const clouds=active?c.clouds:0,rain=active?c.rain:0,mist=active?c.mist:0;
    const night=lerp(a.night,b.night,t);
    this.hemisphere.color.lerpColors(a.upper,b.upper,t).lerp(overcast,.34*clouds*(1-night));
    this.hemisphere.groundColor.lerpColors(a.ground,b.ground,t);
    this.hemisphere.intensity=lerp(a.fill,b.fill,t);
    this.sun.color.lerpColors(a.sun,b.sun,t).lerp(overcast,.55*clouds);
    this.sun.intensity=lerp(a.key,b.key,t)*(1-.49*clouds-.26*rain);
    const fog=this.fog;
    fog.color.lerpColors(a.horizon,b.horizon,t);
    if(this.forest)fog.color.lerp(u.haze.value?haze:forest,lerp(a===colors.day?1:0,b===colors.day?1:0,t));
    fog.color.lerp(overcast,(.55*clouds+.3*rain)*(1-night));
    const density=.18*clouds+.22*rain+.53*mist;
    fog.near=lerp(this.forest?62:base.fog.near,4,Math.min(1,density*1.4));
    fog.far=lerp(this.forest?109:base.fog.far,29,density);
    (this.scene.background as THREE.Color).copy(fog.color);
    u.horizon.value.copy(fog.color);
    u.tint.value.lerpColors(a.tint,b.tint,t).multiplyScalar(1-.34*clouds-.22*rain);
    u.cover.value=clouds;u.night.value=night;u.drift.value=c.motion/1200;
    const angle=((active?c.hour:12)-6)*Math.PI/12;
    u.orb.value.set(Math.cos(angle)*.58,.105+Math.abs(Math.sin(angle))*.065,-1).normalize();
    if(this.lights){
      this.lights.visible=active&&night>.01;
      this.lights.material.uniforms.height.value=height;
      this.lights.material.uniforms.strength.value=Math.min(1,night*2.6);
    }
    if(this.rain.visible){
      this.rain.geometry.setDrawRange(0,low?960:2304);
      const r=this.rain.material.uniforms;
      r.strength.value=rain;r.time.value=c.motion;r.center.value.copy(camera.position);
    }
    return this.rain.visible;
  }
}
