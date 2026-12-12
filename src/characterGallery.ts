import {CharacterAnimator,type InteractionPose} from './engine/characterAnimator';
import {movementConfig} from './engine/movement';
import {environmentStyle} from './engine/environmentStyle';
import {loadAppearance} from './game/storage';
import {appearanceKey,defaultAppearance} from './game/appearance';
import {disposeRegion} from './engine/disposeRegion';
import * as THREE from 'three';
import { createCharacter, type CharacterKind, type CharacterRig } from './engine/character';
import './characterGallery.css';
import { playerVariant } from './engine/characterConfig';

const actions={
  none:'Pose netral',walk:'Berjalan',run:'Berlari',greet:'Menyapa',read:'Membaca',
  sample:'Cek sampel',measure:'Cek alat',plant:'Menanam',water:'Menyiram',ruler:'Ukur tinggi',
} satisfies Partial<Record<InteractionPose|'walk'|'run',string>>;
type Action=keyof typeof actions;

document.querySelector('#gallery')!.innerHTML = `
  <header><a href="./">← Kembali ke Kota Sains</a><span>JELAJAH <b>SAINS</b></span><small>STUDIO 3D</small></header>
  <main>
    <div class="gallery-title"><div><p>GALERI KARAKTER</p><h1>Gerak penjelajah</h1></div>
    </div>
    <div class="gallery-controls"><label>Karakter<select id="gallery-character"><option value="explorer">Siswa penjelajah</option><option value="explorerGirl">Siswi penjelajah</option><option value="nara">Bu Nara</option><option value="wira">Pak Wira</option><option value="sari">Bu Sari</option><option value="damar">Pak Damar</option><option value="lestari">Kak Lestari</option><option value="bima">Kak Bima</option><option value="raka">Kak Raka</option><option value="mira">Kak Mira · butik</option><option value="ratri">Bu Ratri</option></select></label>
      <label>Gerakan<select id="gallery-action">${Object.entries(actions).map(([id,title])=>`<option value="${id}">${title}</option>`).join('')}</select></label>
      <button id="gallery-play" disabled>Putar</button>
      <button id="gallery-slow" aria-pressed="false" disabled>0,5×</button>
      <button id="gallery-detail" aria-pressed="false">Lihat wajah & rambut</button>
    </div>
    <section id="model-stage" aria-label="Model karakter dari depan, samping, dan belakang"><canvas id="model-canvas"></canvas>
      <div class="view-switch" role="group" aria-label="Sudut pandang"><button aria-pressed="true">Depan</button><button aria-pressed="false">Samping</button><button aria-pressed="false">Belakang</button></div>
      <div class="view-labels"><span>DEPAN</span><span>SAMPING</span><span>BELAKANG</span></div>
    </section>
    <div class="gallery-footer"><span></span></div>
    <p class="gallery-note">Pilih gerakan untuk memutarnya. Tekan Jeda untuk mengamati pose, atau 0,5× untuk memperlambat. Progres misi tetap tersimpan.</p>
  </main>`;

document.querySelector<HTMLAnchorElement>('header a')!.href='./'+location.search;
const canvas = document.querySelector<HTMLCanvasElement>('#model-canvas')!;
const stage = document.querySelector<HTMLElement>('#model-stage')!;
const detailButton = document.querySelector<HTMLButtonElement>('#gallery-detail')!;
const selector = document.querySelector<HTMLSelectElement>('#gallery-character')!;
const actionSelect=document.querySelector<HTMLSelectElement>('#gallery-action')!;
const play=document.querySelector<HTMLButtonElement>('#gallery-play')!;
const slow=document.querySelector<HTMLButtonElement>('#gallery-slow')!;
const angles=document.querySelectorAll<HTMLButtonElement>('.view-switch button');
let activeView=0;
const scene = new THREE.Scene();

scene.add(new THREE.HemisphereLight(environmentStyle.hemisphere.sky,environmentStyle.hemisphere.ground,environmentStyle.hemisphere.intensity));
const key = new THREE.DirectionalLight(environmentStyle.sun.color,environmentStyle.sun.intensity); key.position.set(...environmentStyle.sun.position); scene.add(key);

const cameras = [0, Math.PI / 2, Math.PI].map(yaw => {
  const c = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 30);
  c.position.set(Math.sin(yaw) * 9, 1.5, Math.cos(yaw) * 9);
  return c;
});
const personal=await loadAppearance().catch(()=>null);
let rig: CharacterRig, animator:CharacterAnimator, detail = false;
let action:Action='none',playing=false,slowMotion=false,cycle=0;
function startPose(){
  animator=new CharacterAnimator(rig);
  if(action!=='walk' && action!=='run')animator.setPose(action);
  cycle=0;
}
function selectCharacter(kind: CharacterKind) {
  if (rig) {
    scene.remove(rig.root);
    disposeRegion(rig.root);
  }
  const a=kind==='explorer'||kind==='explorerGirl'?(personal?{...personal,base:kind==='explorerGirl'?'student-girl' as const:'student-boy' as const}:defaultAppearance(kind==='explorerGirl'?'student-girl':'student-boy')):undefined;
  rig = createCharacter(kind,undefined,a);canvas.dataset.appearance=rig.appearance?appearanceKey(rig.appearance):'npc';
  // The same neutral factory pose and uniform scale as gameplay.
  scene.add(rig.root); startPose(); selector.value=kind; canvas.dataset.character = kind;
}
try {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha:true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = environmentStyle.exposure;
  selectCharacter(personal?(personal.base==='student-girl'?'explorerGirl':'explorer'):playerVariant(new URLSearchParams(location.search).get('avatar')));
  function draw() {
    const width = stage.clientWidth, height = stage.clientHeight;
    renderer.setScissorTest(true);
    const single=width<=650;
    const column = single ? width : width/3;
    const viewHeight=single?height-54:height;
    const compare = new URLSearchParams(location.search).get('framing')==='compare';
    const moving=action!=='none';
    const halfHeight = moving && !detail ? Math.max(1.12,1.06/(column/viewHeight)) : compare&&!detail ? Math.max(1.72,.88/(column/viewHeight)) : Math.max(detail?rig.dimensions.headHeight*.85:rig.dimensions.height*.58,(detail?.30:.56)/(column/viewHeight));
    const center = compare&&!detail ? 1.48 : detail ? rig.dimensions.headCenter : rig.dimensions.groundY+rig.dimensions.height/2;
    for (let i = 0; i < 3; i++) {
      if(single && i!==activeView)continue;
      const camera = cameras[i]; const yaw = i * Math.PI / 2;
      const aspect = column / viewHeight;
      camera.left = -halfHeight * aspect; camera.right = halfHeight * aspect;
      camera.top = halfHeight; camera.bottom = -halfHeight;
      camera.position.set(Math.sin(yaw) * 9, center + .14, Math.cos(yaw) * 9);
      camera.lookAt(0, center, 0); camera.updateProjectionMatrix();
      const left=single?0:i*column;
      renderer.setViewport(left,height-viewHeight,column,viewHeight);
      renderer.setScissor(left,height-viewHeight,column,viewHeight);
      renderer.render(scene, camera);
    }
  }
  function controls(){
    play.disabled=slow.disabled=action==='none';
    play.textContent=playing?'Jeda':'Putar';
    canvas.dataset.action=action;
    canvas.dataset.playing=String(playing);
    document.querySelector('.gallery-footer > span')!.textContent=`${actions[action]} · tinggi ${rig.dimensions.height.toFixed(2)} unit`;
    canvas.dataset.height=rig.dimensions.height.toFixed(3);canvas.dataset.scale=rig.visual.scale.y.toFixed(6);
    canvas.dataset.ready = 'true'; canvas.dataset.detail = String(detail);
  }
  let request=0,last=0;
  function schedule(){
    cancelAnimationFrame(request);
    last=0;
    if(playing && !document.hidden)request=requestAnimationFrame(frame);
  }
  function frame(now:number){
    request=requestAnimationFrame(frame);
    if(last && now-last<32)return;
    const dt=Math.min(.1,last?(now-last)/1000:1/30)*(slowMotion?.5:1);
    last=now;
    cycle+=dt;
    const speed=action==='walk'?movementConfig.walkSpeed:action==='run'?movementConfig.runSpeed:0;
    if(!speed && cycle>=2.8){
      animator.setPose('none');
      if(cycle>=3.55)startPose();
    }
    animator.update(dt,dt*speed);
    draw();
  }
  function reset(){
    selectCharacter(selector.value as CharacterKind);
    playing=action!=='none';
    controls();draw();schedule();
  }
  angles.forEach((button,index)=>button.onclick=()=>{
    activeView=index;
    angles.forEach((item,i)=>item.setAttribute('aria-pressed',String(i===index)));
    draw();
  });
  selector.onchange=reset;
  actionSelect.onchange=()=>{action=actionSelect.value as Action;reset();};
  play.onclick=()=>{playing=!playing;controls();schedule();};
  slow.onclick=()=>{
    slowMotion=!slowMotion;
    slow.setAttribute('aria-pressed',String(slowMotion));
  };
  detailButton.onclick = () => {
    detail = !detail; detailButton.setAttribute('aria-pressed', String(detail));
    detailButton.textContent = detail ? 'Lihat seluruh tubuh' : 'Lihat wajah & rambut'; controls();draw();
  };
  function resize(){
    stage.classList.toggle('single-view',stage.clientWidth<=650);
    renderer.setSize(stage.clientWidth,stage.clientHeight,false);
    draw();
  }
  document.addEventListener('visibilitychange',schedule);
  new ResizeObserver(resize).observe(stage);
  resize();controls();
} catch {
  stage.innerHTML = '<p class="gallery-error">Galeri 3D memerlukan WebGL 2. Aktifkan akselerasi grafis atau coba browser lain. Progres permainan tetap tersimpan.</p>';
}
