// Use the render clock, not the capped simulation step. Samples stay on the
// device. A frame rendered just to update a paused dialog is never counted.
export class SessionFrames {
  private last:number|undefined;
  private firstDraw:number|undefined;
  private readonly gaps=new Float64Array(4096);
  private next=0;
  private count=0;
  private scene='';
  private width=0;
  private height=0;
  pause(){this.last=undefined;}
  reset(){this.pause();this.count=this.next=0;}
  drawn(now:number,scene:string,width:number,height:number,active:boolean){
    this.firstDraw??=now;
    if(!active){this.pause();return;}
    if(this.scene!==scene){
      this.reset();this.scene=scene;
    }
    this.width=width;this.height=height;
    const dt=now-(this.last??now);
    this.last=now;
    if(dt<=0||!Number.isFinite(dt))return;
    this.gaps[this.next]=dt;
    this.next=(this.next+1)%this.gaps.length;
    this.count=Math.min(this.count+1,this.gaps.length);
  }
  snapshot(){
    // Sort only on request. Keep whole intervals covering the last ten
    // active seconds, including stalls, without allocating during play.
    const gaps:number[]=[];
    let ms=0;
    for(let i=1;i<=this.count&&ms<10000;i++){
      const dt=this.gaps[(this.next-i+this.gaps.length)%this.gaps.length];
      gaps.push(dt);ms+=dt;
    }
    const valid=ms>=3000&&gaps.length>=3;
    gaps.sort((a,b)=>a-b);
    return {scene:this.scene,firstDrawMs:this.firstDraw===undefined?null:Math.round(this.firstDraw),
      width:this.width,height:this.height,activeMs:Math.round(ms),intervals:gaps.length,
      fps:valid?Math.round(gaps.length*10000/ms)/10:null,
      p95ms:valid?Math.round(gaps[Math.ceil(.95*gaps.length)-1]):null};
  }
}
