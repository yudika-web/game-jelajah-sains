import * as THREE from 'three';
import { particleIds, particleSamples } from '../data/separationContent';
import { EnvironmentKit } from './environmentKit';

const steel = '#9cb3ae', enamel = '#386e70', ceramic = '#e7e4d1', brass = '#bc9758';
type Profile = [number, number][];

function turned(kit: EnvironmentKit, profile: Profile, color: string, x: number, y: number, z: number) {
  const points = profile.map(([radius, height]) => new THREE.Vector2(radius, height));
  kit.shape(new THREE.LatheGeometry(points, 20), color, x, y, z);
}

function oval(kit: EnvironmentKit, color: string, x: number, y: number, z: number,
              width: number, height: number, depth: number, angle = 0) {
  kit.shape(new THREE.SphereGeometry(1, 10, 8), color, x, y, z, width, height, depth, 0, 0, angle);
}

function beaker(kit: EnvironmentKit, x: number, radius: number, height: number) {
  const lip = radius * 1.07;
  turned(kit, [[0,0],[radius*.85,0],[radius,.02],[radius,height-.018],[lip,height-.012],
    [lip,height],[radius-.012,height],[radius-.014,.028],[0,.028]], '#95bfc0', x, .045, 0);
  for (let i = 1; i <= 4; i++) {
    kit.box(i % 2 ? .047 : .075, .009, .008, '#355f63', x, .045 + height*i/5, radius);
  }
}

function particles(kit: EnvironmentKit) {
  for (const [i, id] of particleIds.entries()) {
    const x = (i - 1.5) * .34;
    kit.box(.32,.035,.51,enamel,x,.0175,0);
    kit.box(.29,.018,.48,ceramic,x,.044,0);
    for (const [j, molecule] of particleSamples[id].molecules.entries()) {
      const z = (j - 1) * .15;
      const oxygen = '#bc664c', hydrogen = '#e4d6ad';
      if (molecule === 'He') {
        oval(kit,'#835c89',x,.114,z,.055,.06,.055);
      } else if (molecule === 'O₂') {
        for (const dx of [-.042,.042]) oval(kit,oxygen,x+dx,.106,z,.054,.054,.054);
      } else {
        oval(kit,oxygen,x,.11,z,.057,.057,.057);
        for (const dx of [-.057,.057]) oval(kit,hydrogen,x+dx,.148,z,.035,.035,.035);
      }
    }
  }
}

function filtration(kit: EnvironmentKit) {
  kit.box(.63,.045,.48,enamel,-.26,.0225,0);
  turned(kit, [[.026,0],[.026,.75]],steel,-.49,.045,-.1);
  kit.box(.33,.038,.048,brass,-.335,.54,-.1);
  kit.box(.045,.04,.12,brass,-.18,.54,-.05);
  beaker(kit,-.18,.135,.23);
  turned(kit, [[.018,0],[.022,.12],[.182,.31],[.184,.325],[.17,.325],[.012,.12],[.012,0]],
    ceramic,-.18,.315,0);
  for (let i=0; i<12; i++) {
    const angle = 2*Math.PI*i/12;
    const pleat = new THREE.ConeGeometry(.013,.14,3);
    pleat.rotateZ(-.67); pleat.rotateY(-angle);
    kit.shape(pleat,'#d3b996',-.18+.126*Math.cos(angle),.591,.126*Math.sin(angle));
  }
  kit.box(.48,.085,.44,'#526868',.40,.043,0);
  turned(kit, [[.18,0],[.18,.018],[.15,.025]],steel,.40,.085,0);
  turned(kit, [[0,0],[.072,.004],[.14,.047],[.183,.102],[.17,.106],[.132,.057],[.06,.018],[0,.018]],
    ceramic,.40,.112,0);
  oval(kit,brass,.40,.05,.222,.036,.031,.014);
}

function samplePlate(kit: EnvironmentKit, x: number, second: boolean) {
  kit.box(.13,.075,.016,ceramic,x,.069,.233);
  const ink = '#394f50', z = .243;
  if (second) {
    kit.box(.009,.045,.005,ink,x-.015,.069,z);
    for (const dy of [-.019,0,.019]) kit.box(.032,.007,.005,ink,x,.069+dy,z);
    for (const dy of [-.01,.01]) kit.box(.008,.015,.005,ink,x+.016,.069+dy,z);
  } else {
    for (const side of [-1,1]) kit.box(.008,.045,.005,ink,x+side*.011,.069,z,0,0,side*.35);
    kit.box(.021,.006,.005,ink,x,.064,z);
  }
}

function pairedVessels(kit: EnvironmentKit, coupons: boolean) {
  kit.box(1.18,.045,.47,enamel,0,.0225,0);
  for (const x of [-.30,.30]) {
    beaker(kit,x,.166,.27);
    samplePlate(kit,x,x>0);
    if (coupons) {
      for (const dx of [-.198,.198]) kit.cylinder(.016,.46,steel,x+dx,.275,-.10);
      kit.box(.44,.034,.033,brass,x,.51,-.10);
      kit.box(.021,.10,.024,steel,x,.451,-.10);
      kit.box(.122,.22,.02,'#859a9c',x,.305,-.10);
    } else {
      turned(kit,[[.067,0],[.068,.07],[.036,.11],[.032,.16],[.037,.16],[.037,.176],[.024,.176],[.024,.15]],
        brass,x+.19,.045,-.08);
    }
  }
}

function inheritance(kit: EnvironmentKit) {
  for (const [x,color] of [[-.47,'#91659f'],[0,'#91659f'],[.47,'#f0e6d2']] as const) {
    turned(kit,[[0,0],[.106,0],[.14,.13],[.15,.14],[.15,.16],[.128,.16],[.126,.14],[0,.14]],
      '#b48059',x,0,0);
    oval(kit,'#625246',x,.146,0,.126,.015,.126);
    kit.cylinder(.018,.28,'#5d8259',x,.286,0);
    for (const side of [-1,1]) oval(kit,'#6b986f',x+side*.052,.268,0,.074,.025,.044,side*.60);
    for (let i=0; i<5; i++) {
      const a=2*Math.PI*i/5;
      oval(kit,color,x+.076*Math.sin(a),.445+.076*Math.cos(a),.015,.050,.073,.031,-a);
    }
    oval(kit,brass,x,.445,.045,.039,.039,.026);
  }
}

function fermentation(kit: EnvironmentKit) {
  kit.box(1.24,.045,.47,enamel,0,.0225,0);
  for (const x of [-.31,.31]) {
    samplePlate(kit,x,x>0);
    // Open cutaway on the player-facing side reveals equal initial portions.
    const section = [[0,0],[.14,0],[.16,.025],[.16,.34],[.17,.35],[.17,.37],
      [.147,.37],[.145,.025],[0,.025]].map(([r,y])=>new THREE.Vector2(r,y));
    kit.shape(new THREE.LatheGeometry(section,22,.72,2*Math.PI-1.44),'#95bfc0',x,.045,0);
    oval(kit,'#d9b680',x,.12,0,.141,.068,.141);
    for (let i=1;i<6;i++) kit.box(.032,.009,.015,'#355f63',x+.118,.077+i*.05,.105);
  }
}

const builders = {
  particleBench: particles, separationBench: filtration,
  reactionBench: (kit: EnvironmentKit) => pairedVessels(kit,false),
  corrosionBench: (kit: EnvironmentKit) => pairedVessels(kit,true),
  inheritanceBench: inheritance, fermentationBench: fermentation,
};
export type ExperimentBench = keyof typeof builders;

export function isExperimentBench(id: string): id is ExperimentBench {
  return Object.hasOwn(builders,id);
}

export function addExperimentBench(parent: THREE.Object3D, id: ExperimentBench, x: number, top: number, z: number) {
  const kit = new EnvironmentKit(parent);
  kit.root.name = id;
  kit.root.position.set(x,top,z);
  builders[id](kit);
  kit.finishTinted();
  kit.root.traverse(node => {node.userData.place = id;});
  return kit.root;
}
