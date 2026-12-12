import * as THREE from 'three';
import {EnvironmentKit} from './environmentKit';

const ink='#182f3c', teal='#166469', ivory='#f4e8c9', brass='#d99841', silver='#91afba';
export type TownInstrument='cellScope'|'sampleA'|'sampleB';

// Coordinates are relative to the tabletop. The gallery and the town use the same model.
export function addTownInstrument(parent:THREE.Object3D,id:TownInstrument,top=0) {
  const k=new EnvironmentKit(parent);
  const drum=(r:number,h:number,color:string,x:number,y:number,z:number,angle=0,tilt=0)=>{
    k.shape(new THREE.CylinderGeometry(r,r,h,r<.04?8:12),color,x,y,z,1,1,1,angle,0,tilt);
  };
  if(id==='cellScope'){
    // Cast foot, curved support and coaxial focus wheels.
    const arm=new THREE.CatmullRomCurve3([[.22,.035,0],[.28,.19,0],[.24,.45,0],[.12,.57,0],[0,.58,0]].map(p=>new THREE.Vector3(...p)));
    k.shape(new THREE.TubeGeometry(arm,10,.058,8,false),teal,0,0,0);
    for(const side of [-1,1]){
      k.box(.57,.045,.09,ink,.02,.0225,side*.143);
      k.box(.57,.036,.09,teal,.02,.057,side*.143);
      drum(.044,.036,teal,-.265,.057,side*.143);
      drum(.074,.052,ink,.256,.286,side*.074,Math.PI/2);
      drum(.049,.018,brass,.256,.286,side*.109,Math.PI/2);
      drum(.027,.027,teal,.256,.286,side*.13,Math.PI/2);
    }
    k.box(.42,.063,.28,teal,.09,.04,0);
    drum(.078,.047,brass,0,.093,0);
    drum(.06,.012,'#bff3ec',0,.122,0);
    drum(.056,.044,ink,0,.196,0);
    k.box(.42,.032,.275,ink,.018,.235,0);
    k.box(.24,.009,.082,'#9fd2d9',0,.257,0);
    drum(.023,.005,'#995779',0,.264,0);
    for(const dx of [-.1,.1]) k.box(.015,.009,.128,silver,dx,.265,-.03);
    // Three objectives on the revolving nosepiece, with separate colour bands.
    for(const i of [-1,0,1]){
      const a=i*.49;
      for(const [d,r,h,c] of [[.055,.037,.10,silver],[.091,.038,.018,[brass,'#b64431','#2581ab'][i+1]],[.115,.025,.029,ink]] as const)
        drum(r,h,c,i*.072+d*Math.sin(a),.425-d*Math.cos(a),0,0,a);
    }
    drum(.119,.038,ink,0,.443,0);
    drum(.092,.028,brass,0,.476,0);
    drum(.084,.15,ivory,0,.55,0);
    const tilt=.42;
    for(const [d,r,h,c] of [[.052,.068,.15,teal],[.145,.05,.083,silver],[.195,.06,.061,ink],[.23,.041,.011,'#49a4b3']] as const)
      drum(r,h,c,0,.61+d*Math.cos(tilt),d*Math.sin(tilt),tilt);
    // Spare slides and specimen case.
    k.box(.183,.057,.29,teal,-.485,.0285,.02);
    for(let i=0;i<3;i++){
      k.box(.16,.012,.072,'#a0cfdb',-.485,.063,i*.087-.07);
      k.box(.043,.006,.072,ivory,-.54,.072,i*.087-.07);
    }
  }else{
    const water=id==='sampleA'?'#b3834e':'#4b9eae';
    k.box(.85,.033,.47,teal,0,.0165,0);
    k.box(.815,.014,.435,ivory,0,.04,0);
    const points=[[0,0],[.159,0],[.177,.023],[.177,.356],[.164,.388],[.105,.432],[.105,.49],[0,.49]];
    k.shape(new THREE.LatheGeometry(points.map(([r,y])=>new THREE.Vector2(r,y)),20),water,-.115,.047,0);
    drum(.18,.018,ink,-.115,.073,0);
    drum(.115,.023,brass,-.115,.504,0);
    drum(.122,.069,teal,-.115,.548,0);
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8;
      k.box(.013,.052,.01,'#609a93',-.115+.122*Math.sin(a),.548,.122*Math.cos(a),0,a);
    }
    k.box(.163,.131,.014,ivory,-.115,.276,.181);
    if(id==='sampleA'){
      for(const side of [-1,1]) k.box(.013,.098,.006,ink,-.115+side*.019,.276,.191,0,0,side*.37);
      k.box(.045,.012,.006,ink,-.115,.266,.191);
    }else{
      k.box(.013,.1,.006,ink,-.144,.276,.191);
      for(const y of [.233,.276,.319]) k.box(.056,.012,.006,ink,-.114,y,.191);
      for(const y of [.254,.298]) k.box(.013,.036,.006,ink,-.085,y,.191);
    }
    // Graduated reference tube in its own stand.
    drum(.079,.03,ink,.22,.062,0);
    drum(.052,.365,'#84b4bc',.22,.26,0);
    drum(.062,.038,brass,.22,.45,0);
    for(let i=0;i<7;i++) k.box(i%2?.026:.049,.008,.007,ink,.217,.125+i*.041,.052);
  }
  k.finish();
  k.root.name=id;
  k.root.position.y=top;
  k.root.traverse(node=>node.userData.place=id);
  return k.root;
}
