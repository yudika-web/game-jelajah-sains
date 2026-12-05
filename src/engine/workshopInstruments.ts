import * as THREE from 'three';
import { liftBench } from '../data/liftContent';
import { EnvironmentKit } from './environmentKit';

const brass = '#bf9b61', iron = '#50696b', teal = '#628b83';
function tube(kit: EnvironmentKit, points: THREE.Vector3[], color: string, radius: number) {
  const path = new THREE.CatmullRomCurve3(points);
  kit.shape(new THREE.TubeGeometry(path,24,radius,6,false),color,0,0,0);
}

export function addLiftDisplay(root: THREE.Group) {
  const kit = new EnvironmentKit(root);
  kit.root.name = 'liftBench';
  kit.root.position.set(liftBench.x,.91,liftBench.z);
  const v = (x:number,y:number,z=0) => new THREE.Vector3(x,y,z);
  kit.box(1.38,.07,.50,'#bf9f6b',-.96,.21,0,0,0,.245);
  for (const dx of [-1.44,-.53]) {
    const h=.169+(dx+.96)*.25;
    kit.box(.08,h,.41,iron,dx,h/2,0);
  }
  for (const side of [-.21,.21]) kit.box(1.38,.047,.035,teal,-.96,.253,side,0,0,.245);
  for (const x of [.14,1.51]) {
    kit.box(.29,.05,.40,iron,x,.025,0);
    kit.box(.065,.91,.075,teal,x,.505,-.03);
  }
  kit.box(1.48,.077,.12,teal,.825,.97,-.03);
  for (const [x,y] of [[.62,.44],[.88,.79]]) {
    for (const z of [-.049,.049]) kit.shape(new THREE.CylinderGeometry(.143,.143,.027,22),
      iron,x,y,z,1,1,1,Math.PI/2);
    kit.shape(new THREE.CylinderGeometry(.116,.116,.077,22),brass,x,y,0,1,1,1,Math.PI/2);
    kit.shape(new THREE.CylinderGeometry(.039,.039,.15,12),teal,x,y,0,1,1,1,Math.PI/2);
  }
  // Two strands support the moving sheave. The upper sheave redirects the free end.
  const cable = [v(.49,.94),v(.49,.46),v(.528,.352),v(.62,.313),v(.711,.352),v(.75,.44),
    v(.75,.79),v(.79,.88),v(.88,.92),v(.97,.88),v(1.01,.79),v(1.01,.46)];
  tube(kit,cable,'#ad874d',.012);
  kit.box(.029,.15,.045,iron,.88,.90,-.074);
  kit.box(.035,.17,.039,iron,.62,.356,.085);
  kit.cylinder(.145,.19,'#75a29e',.62,.18,0);
  for (const y of [.104,.228]) kit.cylinder(.149,.021,iron,.62,y,0);
  kit.box(.12,.039,.045,brass,1.01,.447,0);
  kit.finishTinted();kit.root.traverse(n=>{n.userData.place='liftBench';});
}

export function addCircuitDisplay(root:THREE.Group, id:'circuitSource'|'circuitSwitch'|'inspectionBench'|'circuitWire',
                                 x:number,z:number) {
  const kit = new EnvironmentKit(root);
  kit.root.name = id;
  kit.root.position.set(x,.905,z);
  const base = (w:number,d:number) => kit.box(w,.059,d,teal,0,.03,0);
  if (id === 'circuitSource') {
    base(.83,.49);
    kit.box(.73,.32,.39,'#dbcba0',0,.22,-.01);
    kit.box(.68,.24,.015,iron,0,.22,.194);
    for (const [post,color] of [[-.20,'#ae6551'],[.20,'#34494a']] as const) {
      kit.shape(new THREE.CylinderGeometry(.067,.067,.074,16),color,post,.22,.228,1,1,1,Math.PI/2);
      kit.shape(new THREE.CylinderGeometry(.032,.032,.012,14),brass,post,.22,.27,1,1,1,Math.PI/2);
      kit.box(.047,.009,.006,'#f3eed8',post,.31,.205);
      if(post<0) kit.box(.009,.042,.006,'#f3eed8',post,.31,.205);
    }
    for(let i=0;i<6;i++) kit.box(.021,.006,.15,iron,-.136+i*.054,.382,-.038);
  } else if (id === 'inspectionBench') {
    base(.97,.49);
    kit.box(.49,.14,.34,'#676379',-.17,.129,0);
    for (const dx of [-.31,-.035]) kit.cylinder(.058,.045,brass,dx,.224,.06);
    kit.cylinder(.095,.13,iron,.29,.125,0);
    for (const y of [.154,.18,.206]) kit.cylinder(.083,.014,brass,.29,y,0);
    kit.shape(new THREE.SphereGeometry(1,16,12),'#e9dbb0',.29,.318,0,.11,.14,.11);
  } else if (id === 'circuitSwitch') {
    base(.74,.37);
    for(const dx of [-.21,.21]) {
      kit.box(.09,.105,.14,brass,dx,.11,0);
      for(const side of [-.055,.055]) kit.box(.073,.073,.018,iron,dx,.17,side);
    }
  } else {
    for(const side of [-1,1]) {
      const v=(dx:number,y:number,dz:number)=>new THREE.Vector3(side*dx,y,dz);
      tube(kit,[v(.65,.065,-.10),v(.55,.067,-.08),v(.40,.094,.012),v(.16,.115,0)],'#695646',.045);
      kit.box(.07,.08,.15,brass,side*.19,.115,0);
      kit.box(.11,.1,.19,teal,side*.59,.051,-.10);
    }
  }
  kit.finishTinted();kit.root.traverse(n=>{n.userData.place=id;});
}
