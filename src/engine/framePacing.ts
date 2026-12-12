// Gate renders, not simulation time. Callers read the clock only on accepted frames.
export class FramePacing {
  private deadline=0;
  accept(now:number,limited:boolean) {
    if(!limited) {this.deadline=0;return true;}
    // Allow fractional refresh intervals on 60/90/120 Hz panels.
    if(now+0.5<this.deadline) return false;
    const interval=1000/30;
    if(!this.deadline||now-this.deadline>=interval) this.deadline=now;
    this.deadline+=interval;
    return true;
  }
}

// Only the WebGL buffer is scaled. A slow frame during initial loading cannot
// lower the resolution by itself. Avoid repeated resizes near the target.
export class ResolutionSampler {
  private seconds=0;
  private samples=0;
  reset(){this.seconds=0;this.samples=0;}
  step(seconds:number,scale:number,low:boolean,limited:boolean) {
    if(!Number.isFinite(seconds)||seconds<=0||seconds>1) {this.reset();return scale;}
    this.seconds+=seconds;this.samples++;
    if(this.samples<8||this.seconds<1.25) return scale;
    const mean=this.seconds/this.samples;
    this.reset();
    if(mean>(low ? .038 : .065)) return Math.max(.55,scale-.15);
    if(mean<(limited ? .0345 : low ? .025 : .023)) return Math.min(1,scale+.05);
    return scale;
  }
}
