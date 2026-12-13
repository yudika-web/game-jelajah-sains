/** A short original pentatonic phrase, synthesised locally only after opting in. */
export function createFieldAudio(){
  let audio:AudioContext|undefined, music:AudioBufferSourceNode|undefined, phrase:AudioBuffer|undefined;
  function context(){
    audio??=new AudioContext();
    void audio.resume().catch(()=>{});return audio;
  }
  function stop(){if(music){music.stop();music.disconnect();music=undefined;}}
  function play(enabled:boolean){
    if(!enabled||document.hidden){stop();return;}
    if(music)return;
    try{
      const ctx=context();
      if(!phrase){
        const rate=16000;phrase=ctx.createBuffer(1,12*rate,rate);
        const data=phrase.getChannelData(0);
        const melody=[293.66,440,392,329.63,0,293.66,261.63,0,220,293.66,0,0];
        melody.forEach((hz,beat)=>{
          if(!hz)return;
          for(let i=0;i<2*rate&&beat*rate+i<data.length;i++){
            const t=i/rate,w=2*Math.PI*hz*t;
            data[beat*rate+i]+=.072*Math.min(t*40,1)*Math.exp(-2.8*t)*(Math.sin(w)+.19*Math.sin(2*w)+.08*Math.sin(3*w));
          }
        });
      }
      music=ctx.createBufferSource();music.buffer=phrase;music.loop=true;music.connect(ctx.destination);music.start();
    }catch{stop();}
  }
  function cue(enabled:boolean,low=false,note?:number){
    if(!enabled||document.hidden)return;
    try{
      const ctx=context(),tone=ctx.createOscillator(),gain=ctx.createGain(),now=ctx.currentTime;
      if(note!==undefined){
        const scale=[293.66,369.99,440,493.88,440,554.37,587.33];
        tone.frequency.setValueAtTime(scale[note],now);
      }else{
        tone.frequency.setValueAtTime(low?329.63:523.25,now);tone.frequency.setValueAtTime(low?220:659.25,now+.08);
      }
      gain.gain.setValueAtTime(.001,now);gain.gain.linearRampToValueAtTime(.055,now+.012);gain.gain.exponentialRampToValueAtTime(.001,now+.23);
      tone.connect(gain).connect(ctx.destination);tone.onended=()=>{tone.disconnect();gain.disconnect();};tone.start();tone.stop(now+.24);
    }catch{/* The status text carries the same information. */}
  }
  return {play,stop,cue};
}
