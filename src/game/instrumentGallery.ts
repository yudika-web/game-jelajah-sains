import * as THREE from 'three';
import {addTownInstrument,type TownInstrument} from '../engine/townInstruments';
import {addExperimentBench,isExperimentBench,type ExperimentBench} from '../engine/experimentBenches';
import {disposeRegion} from '../engine/disposeRegion';
import {EnvironmentKit} from '../engine/environmentKit';
import type {World} from '../engine/world';
import './instrumentGallery.css';

type Instrument=TownInstrument|ExperimentBench;
const models:Record<Instrument,[string,string,string]>={
  cellScope:['M08','Mikroskop','Cari roda fokus di sisi lengan. Putar model untuk melihat tiga lensa objektif di atas kaca preparat.'],
  sampleA:['M01','Botol sampel A','Perhatikan label A untuk sampel dari lahan terbuka. Warna hanya ilustrasi. Ukur kekeruhan di lokasi misi.'],
  sampleB:['M01','Botol sampel B','Botol B untuk titik pembanding di tepian hijau. Air yang tampak jernih belum tentu aman diminum.'],
  particleBench:['M12','Model partikel','Dari arah awal, bandingkan empat baki berisi model helium, oksigen, air, dan campuran air dengan oksigen.'],
  separationBench:['M12','Penyaringan','Amati lipatan kertas saring dan posisi corong di atas wadah. Di sisi lain ada cawan penguapan.'],
  reactionBench:['M18','Wadah reaksi','Bandingkan garis skala pada kedua wadah. Gunakan panel misi untuk melihat hasil pengamatan.'],
  corrosionBench:['M18','Uji korosi','Cari kedua penjepit logam. Ukuran kupon besi dibuat sama supaya perbandingan adil.'],
  inheritanceBench:['M19','Pewarisan sifat','Putar pot untuk mengamati kelopak. Gunakan kotak Punnett di misi untuk menghitung peluang warna bunga.'],
  fermentationBench:['M19','Model fermentasi','Lihat bagian dalam kedua wadah dari sisi terbuka. Porsi awal kedua adonan sama.'],
};

export function bindInstrumentGallery(panel:HTMLDialogElement,getWorld:()=>World|null){
  panel.addEventListener('click',event=>{
    const id=(event.target as Element).closest<HTMLElement>('[data-instrument]')?.dataset.instrument;
    const world=getWorld();
    if(world && panel.open && id && Object.hasOwn(models,id) && !world.galleryRender)
      openGallery(world,panel,id as Instrument);
  });
}

function openGallery(world:World,panel:HTMLDialogElement,initial:Instrument){
  const dialog=document.createElement('dialog');
  dialog.id='instrument-gallery';
  dialog.setAttribute('aria-label','Galeri alat 3D');
  dialog.innerHTML=`<div class="gallery-head"><label><span>GALERI ALAT 3D</span>
    <select aria-label="Pilih model">${Object.entries(models).map(([key,[mission,name]])=>`<option value="${key}">${mission} · ${name}</option>`).join('')}</select></label>
    <button type="button" aria-label="Tutup galeri">×</button></div>
    <div class="gallery-stage" tabindex="0" role="group" aria-label="Model 3D. Seret atau gunakan tombol panah untuk memutar."></div>
    <div class="gallery-info"><span>SERET UNTUK MEMUTAR</span><p aria-live="polite"></p>
    <div class="gallery-tools">
    <button aria-label="Putar kiri">↶</button><button aria-label="Putar kanan">↷</button>
    <button aria-label="Perkecil">−</button><button aria-label="Perbesar">+</button>
    <button aria-label="Atur ulang tampilan">Awal</button></div></div>`;
  const select=dialog.querySelector('select')!,stage=dialog.querySelector<HTMLElement>('.gallery-stage')!;
  const [close,left,right,out,inside,reset]=dialog.querySelectorAll('button');
  document.body.append(dialog);
  const renderer=world.renderer,scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-1,1,1,-1,.01,20);
  const previous=renderer.getClearColor(new THREE.Color()),alpha=renderer.getClearAlpha();
  const ratio=renderer.getPixelRatio();
  if(ratio<1)renderer.setPixelRatio(1);
  const light=new THREE.DirectionalLight('#fff1cf',2.6),rim=new THREE.DirectionalLight('#a8eaff',2.1);
  light.position.set(-2,4,3);rim.position.set(3,2,-4);
  scene.add(light,rim,new THREE.HemisphereLight('#fffdf4','#9ebacb',1.75));
  const base=new EnvironmentKit(scene);
  for(const [radius,height,y,color] of [[1,.10,-.095,'#0e2938'],[.989,.018,-.055,'#dda749'],[.978,.045,-.023,'#27515c']] as const)
    base.shape(new THREE.CylinderGeometry(radius,radius,height,80),color,0,y,0);
  for(let i=0;i<60;i++){
    const a=i*Math.PI/30;
    base.box(.008,.004,i%5?.028:.067,i%5?'#608a89':'#ffc75f',.9*Math.sin(a),0,.9*Math.cos(a),0,a);
  }
  base.finish();
  let model:THREE.Group|undefined,angle=0,pitch=0,zoom=1,dirty=true;
  let initialPitch=0,initialAngle=0,height=1;
  function update(){
    dirty=true;
    out.disabled=zoom<=.8;inside.disabled=zoom>=2;
    stage.dataset.angle=angle.toFixed(2);stage.dataset.zoom=zoom.toFixed(2);
  }
  function restore(){angle=initialAngle;pitch=initialPitch;zoom=1;update();}
  function choose(id:Instrument){
    if(model){scene.remove(model);disposeRegion(model);}
    select.value=id;
    model=isExperimentBench(id)?addExperimentBench(scene,id,0,0,0):addTownInstrument(scene,id);
    const size=new THREE.Box3().setFromObject(model).getSize(new THREE.Vector3());
    model.scale.setScalar(Math.min(1.42/size.x,1.24/size.y));
    height=size.y*model.scale.x;
    initialAngle=id==='cellScope'?-.48:0;
    initialPitch=id==='particleBench'?1.02:id==='cellScope'?.27:.42;
    dialog.querySelector('p')!.textContent=models[id][2];
    restore();
  }
  function changeZoom(delta:number){zoom=Math.max(.8,Math.min(2,Math.round((zoom+delta)*10)/10));update();}
  function turn(dx:number,dy:number){angle+=dx;pitch=Math.max(.08,Math.min(1.48,pitch+dy));update();}
  left.onclick=()=>turn(-Math.PI/6,0);right.onclick=()=>turn(Math.PI/6,0);
  inside.onclick=()=>changeZoom(.2);out.onclick=()=>changeZoom(-.2);
  reset.onclick=restore;
  select.onchange=()=>choose(select.value as Instrument);
  stage.onkeydown=e=>{
    if(e.key==='ArrowLeft')left.click();
    else if(e.key==='ArrowRight')right.click();
    else if(e.key==='ArrowUp')turn(0,.16);
    else if(e.key==='ArrowDown')turn(0,-.16);
    else if(e.key==='+')inside.click();
    else if(e.key==='-')out.click();
    else return;
    e.preventDefault();
  };
  dialog.onkeydown=e=>e.stopPropagation();
  let pointer=-1,x=0,y=0;
  stage.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    pointer=e.pointerId;x=e.clientX;y=e.clientY;stage.setPointerCapture(pointer);
  };
  stage.onpointermove=e=>{
    if(e.pointerId!==pointer)return;
    turn((e.clientX-x)*.013,(e.clientY-y)*.009);x=e.clientX;y=e.clientY;
  };
  stage.onlostpointercapture=()=>{pointer=-1;};
  const observer=new ResizeObserver(()=>{dirty=true;});
  observer.observe(stage);
  world.galleryRender=()=>{
    if(!dirty||!model)return;
    const rect=stage.getBoundingClientRect();
    if(rect.width<=0||rect.height<=0)return;
    dirty=false;
    const aspect=rect.width/rect.height;
    const half=Math.max(1.1/aspect,.58+height*.40)/zoom;
    camera.left=-half*aspect;camera.right=half*aspect;camera.bottom=-half;camera.top=half;
    const focus=height*.45;
    camera.position.set(0,focus+5*Math.sin(pitch),5*Math.cos(pitch));
    camera.lookAt(0,focus,0);camera.updateProjectionMatrix();
    model.rotation.y=angle;
    renderer.setClearColor('#102b36',1);
    renderer.setViewport(rect.left,world.canvas.clientHeight-rect.bottom,rect.width,rect.height);
    renderer.render(scene,camera);
    renderer.setViewport(0,0,world.canvas.clientWidth,world.canvas.clientHeight);
    renderer.setClearColor(previous,alpha);
  };
  function finish(){
    if(!dialog.isConnected)return;
    observer.disconnect();
    panel.removeEventListener('close',finish);
    dialog.close();dialog.remove();
    world.galleryRender=undefined;
    if(ratio<1)renderer.setPixelRatio(ratio);
    disposeRegion(scene);
    world.refreshView();
  }
  close.onclick=finish;
  // A browser can swallow the click immediately after a fast flick. Consume only
  // a single tap ending inside the button so it cannot activate the panel below.
  close.addEventListener('touchend',event=>{
    if(event.touches.length || event.changedTouches.length!==1 || !event.cancelable)return;
    const point=event.changedTouches[0];
    if(document.elementFromPoint(point.clientX,point.clientY)!==close)return;
    event.preventDefault();
    finish();
  },{passive:false});
  dialog.oncancel=e=>{e.preventDefault();finish();};
  panel.addEventListener('close',finish);
  choose(initial);dialog.showModal();close.focus();
}
