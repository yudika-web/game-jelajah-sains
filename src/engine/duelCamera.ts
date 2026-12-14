import {Vector3,type PerspectiveCamera} from 'three';
import type {Point} from './navigation';
import type {GardenDuel} from '../game/gardenDuel';

// Keep north fixed so a camera adjustment never reverses the movement controls.
export class DuelCamera {
  focused=false;
  private x=0;
  private z=0;
  private distance=0;
  private projection=new Vector3();
  constructor(private camera:PerspectiveCamera){}
  frame(b:GardenDuel,player:Point,width:number,height:number,header:number,dt:number,still:boolean){
    const camera=this.camera;
    const fading=!still&&b.lastImpact?.retired&&b.time-b.lastImpact.time<.74?b.lastImpact:null;
    const other=this.focused?b.target:b.paired?(b.selected==='A'?b.wing:b.enemy):fading??b.target;
    const low=Math.min(player.x-.72,b.target.x-1.72,other.x-1.72);
    const high=Math.max(player.x+.72,b.target.x+1.72,other.x+1.72);
    const targetX=(low+high)/2,targetZ=(player.z+Math.min(b.target.z,other.z))/2;
    const follow=still||!this.distance?1:1-Math.exp(-dt*9);
    this.x+=(targetX-this.x)*follow;
    this.z+=(targetZ-this.z)*follow;

    // Fit the silhouettes in camera space. Leave room for the header, thumb
    // controls and the two tap targets even when the browser bars resize.
    const top=Math.min(height*.37,header+(b.paired?44:10));
    const bottom=Math.min(height*.24,width>650&&height>500?128:width<=650&&height>500?149:88);
    const offset=Math.round((bottom-top)/2);
    if(!camera.view?.enabled||camera.view.offsetY!==offset||camera.view.fullWidth!==width||camera.view.fullHeight!==height)
      camera.setViewOffset(width,height,0,offset,width,height);
    const slope=Math.tan(camera.fov*Math.PI/360);
    const horizontal=slope*(width-30)/height,vertical=slope*(height-top-bottom)/height;
    let fit=this.focused?9.3:11.6;
    const include=(p:Point,y:number,r:number)=>{
      const dy=y-1.12,dz=p.z-this.z;
      const depth=.6*dy+.8*dz;
      fit=Math.max(fit,depth+(Math.abs(p.x-this.x)+r)/horizontal,depth+Math.abs(.8*dy-.6*dz)/vertical);
    };
    include(player,0,.8);include(player,2,.8);
    include(b.target,3,1.76);
    if(other!==b.target)include(other,3,1.76);
    // Pull back immediately on a dash or rotation. Ease back in after a defeat.
    this.distance=Math.max(fit,this.distance+(fit-this.distance)*follow);
    camera.position.set(this.x,1.12+this.distance*.6,this.z+this.distance*.8);
    camera.lookAt(this.x,1.12,this.z);
    camera.updateMatrixWorld();
  }
  pick(b:GardenDuel,x:number,y:number,width:number,height:number){
    let nearest=Infinity,hit:'A'|'B'|null=null;
    for(const id of ['A','B'] as const){
      const p=id==='A'?b.enemy:b.wing;
      const v=this.projection.set(p.x,2,p.z).project(this.camera);
      const d=Math.hypot(x-(1+v.x)*width/2,y-(1-v.y)*height/2);
      if(d<nearest&&d<=Math.max(24,height/this.distance)){
        nearest=d;hit=id;
      }
    }
    return hit;
  }
  marker(p:Point,width:number,height:number,header:number){
    const v=this.projection.set(p.x,3.06,p.z).project(this.camera);
    const x=Math.round((v.x+1)*width*.5),y=Math.round((1-v.y)*height*.5)-14;
    const edge=x<25?'left':x>width-25?'right':'';
    if(edge)return {x:edge==='left'?36:width-36,y:Math.max(header+32,Math.round(height*.37)),edge};
    return {x:Math.max(24,Math.min(width-24,x)),y:Math.max(header+24,y),edge};
  }
}
