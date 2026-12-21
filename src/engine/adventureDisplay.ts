import type {WebGLRenderer} from 'three';
import {renderRatio,type ResolutionMode} from './screenResolution';
import {FramePacing,ResolutionSampler} from './framePacing';

export interface DisplayOptions{
  resolution:ResolutionMode;
  batterySaver:boolean;
  lowQuality:boolean;
}

// All sizes here are CSS pixels. Keep the camera, touch targets and DOM pins
// independent of the internal buffer, even if adaptive quality changes mid-turn.
export class AdventureDisplay{
  private readonly gate=new FramePacing();
  private readonly sampler=new ResolutionSampler();
  private scale=1;
  private width=0;
  private height=0;
  private phone=false;
  private density=1;
  private previous?:number;
  constructor(private renderer:WebGLRenderer,private options:DisplayOptions){}
  resize(width:number,height:number,density:number,phone:boolean){
    if(width===this.width&&height===this.height&&this.density===density&&this.phone===phone)return;
    this.width=width;this.height=height;this.density=density;this.phone=phone;
    this.pause();
    this.sync();
  }
  private sync(){
    const {resolution,lowQuality}=this.options;
    const r=renderRatio(resolution,this.density,this.width,this.height,this.phone,lowQuality,this.scale);
    const canvas=this.renderer.domElement;
    if(canvas.width!==Math.floor(this.width*r)||canvas.height!==Math.floor(this.height*r)||this.renderer.getPixelRatio()!==r){
      this.renderer.setDrawingBufferSize(this.width,this.height,r);
    }
    canvas.dataset.resolution=resolution;
    canvas.dataset.pixelRatio=String(r);
  }
  pause(){this.previous=undefined;this.sampler.reset();}
  // A skipped refresh does not advance the caller's clock. Never adapt from
  // an idle, hidden or paused interval, or lower an explicit HD preference.
  tick(now:number,idle=false){
    const limited=this.options.batterySaver||idle;
    if(!this.gate.accept(now,limited))return false;
    const seconds=(now-(this.previous??now))/1000;
    this.previous=now;
    if(this.options.resolution!=='hd'&&seconds>0){
      const next=this.sampler.step(seconds,this.scale,this.options.lowQuality,limited);
      if(this.scale!==next){this.scale=next;this.sync();}
    }
    return true;
  }
}
