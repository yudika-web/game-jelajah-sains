import {schoolLamps,gateLamps} from './lanterns';
import * as THREE from 'three';
import type {RegionId} from '../game/gameState';
import type {EnvironmentKit} from './environmentKit';
import {rimbaGatePosts} from '../data/rimbaRegion';

const bronze='#c58942',cream='#f6e1aa',timber='#70442f',jade='#23645e',navy='#28445a';

// Flush inlay. A split face on each arm gives the rose a hammered-metal appearance.
function compass(k:EnvironmentKit,x:number,y:number,z:number,r:number){
  const flat=-Math.PI/2;
  for(const [a,b,color] of [[0,.97,jade],[.96,1,bronze],[.84,.87,cream]] as const)
    k.shape(new THREE.RingGeometry(a*r,b*r,40),color,x,y+(1-b)*.01,z,1,1,1,flat);
  for(let i=0;i<8;i++)for(const side of [-1,1]){
    const points=[new THREE.Vector2(),new THREE.Vector2(side*.14,.27),new THREE.Vector2(0,i%2?.59:.92)];
    const g=new THREE.ShapeGeometry(new THREE.Shape(points)).rotateZ(i*Math.PI/4);
    k.shape(g,side===1?cream:i===0?'#db5b30':bronze,x,y+.005,z,r,r,r,flat);
  }
}

function canopy(k:EnvironmentKit,x:number,y:number,z:number,width:number,color:string){
  const pitch=.29,w=width/9;
  for(let i=-4;i<=4;i++){
    const tint=i%2?cream:color;
    k.box(w,.065,.91,tint,x+i*w,y,z+.43,pitch);
    k.shape(new THREE.CircleGeometry(w*.5,8,Math.PI,Math.PI),tint,x+i*w,y-.115,z+.877,1,.7,1);
  }
  for(const s of [-1,1])k.box(.065,.075,.94,timber,x+s*width*.43,y-.24,z+.38,-.48);
}

function lantern(k:EnvironmentKit,x:number,y:number,z:number){
  k.cylinder(.02,.32,timber,x,y+.32,z);
  k.shape(new THREE.CylinderGeometry(.12,.09,.27,6),cream,x,y,z);
  for(const s of [-1,1])k.cylinder(.155,.075,bronze,x,y+s*.15,z);
  for(const s of [-1,1])k.box(.025,.3,.032,timber,x+s*.09,y,z+.05);
}

function buoy(k:EnvironmentKit,x:number,y:number,z:number,rotation:number){
  for(let i=0;i<8;i++){
    const arc=new THREE.TorusGeometry(.29,.075,6,4,Math.PI/4).rotateZ(Math.PI/4*i);
    k.shape(arc,i%2?'#faf4d4':'#e85624',x,y,z,1,1,1,0,rotation);
  }
  k.shape(new THREE.TorusGeometry(.39,.016,4,20),bronze,x,y,z,1,1,1,0,rotation);
}

/** Decorations share the existing regional batches and stay on existing structures or flush with the ground. */
export function addRegionalDetails(k:EnvironmentKit,region:RegionId){
  switch(region){
    case 'town':
      compass(k,-1,.09,2.3,.94);
      canopy(k,-9,2.94,-5.89,3.18,jade);
      for(const [x,y,z] of schoolLamps)lantern(k,x,y,z);
      break;
    case 'rimba':
      compass(k,-81,.018,8.6,1.65);
      canopy(k,-86,2.46,4.15,2.05,'#b55332');
      for(const [x,y,z] of gateLamps)lantern(k,x,y,z);
      for(const post of rimbaGatePosts){
        const {x,z}=post;
        for(const y of [.24,.55,2.75,3.11])k.box(.39,.12,.39,bronze,x,y,z);
        k.box(.09,.09,1.04,timber,x,3.12,z);
        for(let i=0;i<9;i++){
          const a=i*1.32;
          k.shape(new THREE.OctahedronGeometry(.24),i%2?'#50884f':'#8eae52',x+Math.cos(a)*.23,.47+i*.22,z+Math.sin(a)*.23,.53,1,.39,.44,a,.62);
        }
      }
      for(let i=0;i<8;i++)k.box(1.8,.014,.39,i%2?'#ae8653':'#997149',-86,.023,4.55+i*.52,0,Math.sin(i)*.08);
      break;
    case 'garden':
      for(const x of [-5,5]){
        const color=x<0?'#387d8b':'#ad783b';
        for(const side of [-1,1]){
          k.box(4.5,.09,.13,'#c29358',x,.22,-3+side*1.33);
          for(const dx of [-2.16,2.16]){
            k.box(.21,.32,.21,timber,x+dx,.16,-3+side*1.32);
            k.box(.23,.06,.23,color,x+dx,.345,-3+side*1.32);
          }
        }
        for(let i=-1;i<=1;i++){
          const px=x+i*1.25;
          k.shape(new THREE.CylinderGeometry(.327,.316,.065,12),'#d79863',px,.487,-3);
          k.box(.035,.34,.035,timber,px,.38,-2.41);
          k.box(.33,.16,.043,color,px,.55,-2.41);
          for(let j=0;j<i+2;j++)k.box(.033,.095,.01,cream,px+(j-(i+1)/2)*.075,.55,-2.385);
        }
      }
      for(const y of [.25,1.48,2.72])k.shape(new THREE.CylinderGeometry(1.176,1.176,.086,12,1,true),jade,9,y,1);
      k.shape(new THREE.TorusGeometry(.16,.026,5,14),'#b74d36',9,1.13,2.24,1,1,1,Math.PI/2);
      break;
    case 'river':
      for(const z of [-3,4.5,10.5])buoy(k,2.74,.53,z,-Math.PI/2);
      canopy(k,-11,2.46,12.57,3.4,'#387984');
      break;
    case 'coast':
      canopy(k,-11,2.61,12.07,4.48,'#317486');
      buoy(k,-13,1.27,12.14,0);
      for(const x of [-13.51,-8.49]){
        for(let i=0;i<4;i++)k.box(.085,.18,4.01,i===1?cream:jade,x,.16+.18*i,10);
        for(const z of [9,11]) {
          k.shape(new THREE.TorusGeometry(.38,.07,6,16),bronze,x,1.69,z,1,1,1,0,Math.PI/2);
          k.cylinder(.35,.045,navy,x,1.69,z,0,Math.PI/2);
        }
      }
      break;
    case 'workshop':
      for(const [x,z] of [[-11,-8.5],[10,-9.5]]){
        k.box(3.8,.19,.86,navy,x,2.9,z+.44);
        for(let i=-5;i<=5;i++)k.shape(new THREE.PlaneGeometry(.17,.19),'#edaf36',x+i*.329,2.9,z+.88,1,1,1,0,0,.45);
        for(const dx of [-1.6,1.6]){
          k.cylinder(.078,2.76,bronze,x+dx,1.42,z+.22);
          for(const y of [.32,1.8,2.68])k.shape(new THREE.CylinderGeometry(.105,.112,.088,6),navy,x+dx,y,z+.22);
        }
        k.shape(new THREE.TorusGeometry(.49,.104,6,20),bronze,x,3.57,z+.27);
        k.cylinder(.19,.16,navy,x,3.57,z+.27,Math.PI/2);
        for(let i=0;i<12;i++){
          const a=i*Math.PI/6;
          k.box(.15,.16,.13,bronze,x+.626*Math.sin(a),3.57+.626*Math.cos(a),z+.27,0,0,-a);
          if(i<3)k.box(.065,.9,.09,bronze,x,3.57,z+.27,0,0,a*2);
        }
      }
      break;
    case 'geopark':
      compass(k,0,.066,11,1.12);
      for(const x of [8,14]){
        for(let j=0;j<5;j++)k.cylinder(.34-j*.032,.16,[timber,'#b5704b','#cf9b68','#e7c696',timber][j],x,.08+.16*j,12);
        for(const s of [-1,1])k.box(.11,.12,1.54,timber,x,2.22,12+s*.68,-s*.48);
      }
      for(let i=0;i<13;i++){
        const h=1.6+.9*Math.sin(i*.47)+.6*(i%3);
        k.shape(new THREE.CylinderGeometry(.51,.57,h,6),['#846455','#9f7560','#725854'][i%3],11.42+i%4*.92,h/2,-12.6-Math.floor(i/4)*.82);
      }
      break;
    case 'space':
      for(const x of [-2.06,2.06,12.56,15.44]){
        const start=x>5?12:0;
        for(let z=start;z<18;z+=2){
          k.shape(new THREE.PlaneGeometry(.24,1.72),navy,x,.09,z+.6,1,1,1,-Math.PI/2);
          for(let j=-1;j<=1;j++)k.shape(new THREE.PlaneGeometry(.12,.28),j?'#76dbdc':'#fcc16c',x,.1,z+.60+j*.42,1,1,1,-Math.PI/2);
        }
      }
      for(const x of [-19,-5.5,5.5,19])for(const y of [1.18,4]){
        k.box(.45,.25,.53,navy,x,y,-5.32);
        k.box(.29,.075,.036,'#86f3ef',x,y,-5.04);
      }
      break;
  }
}
