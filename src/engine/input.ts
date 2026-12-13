import { analogInput } from './movement';
import type { World } from './world';

export function bindInput(world: World, joystick: HTMLElement, interact: () => void, shortcut: (key: string) => void, tap: (x: number, y: number) => void, zoom:(direction:1|-1)=>void) {
  const keys = new Set<string>();
  const shifts = new Set<string>();
  let stickPointer: number | null = null;
  let cameraPointer: number | null = null;
  let last = { x: 0, y: 0 }, origin = { x: 0, y: 0 }, dragged = false;
  const knob = joystick.querySelector<HTMLElement>('.stick-knob')!;
  const touches=new Map<number,{x:number;y:number}>();
  let pinch=0,wheelTime=-Infinity;
  function span(){
    const [a,b]=touches.values();
    return Math.hypot(a.x-b.x,a.y-b.y);
  }
  let analog = { x: 0, z: 0 };
  const refresh = () => {
    if (world.paused) { world.move = { x: 0, z: 0 }; world.running = false; return; }
    if (world.mode === 'laptop') world.running = !world.dive.controlled&&!(world.region==='space'&&!world.expedition.landControls)&&shifts.size > 0;
    world.setMovementInput({
      x: (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0) + analog.x,
      z: (keys.has('s') || keys.has('arrowdown') ? 1 : 0) - (keys.has('w') || keys.has('arrowup') ? 1 : 0) + analog.z,
    });
  };
  const clear = () => {
    touches.clear();pinch=0;keys.clear(); shifts.clear(); analog = { x: 0, z: 0 }; stickPointer = cameraPointer = null;
    knob.style.transform = ''; world.suspendMotion(); refresh();
  };
  const editable = (target: EventTarget | null) => target instanceof HTMLElement && (target.isContentEditable || !!target.closest('input, select, textarea'));
  addEventListener('keydown', e => {
    if (editable(e.target) && e.key !== 'Escape') return;
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
      if (!world.paused && !e.repeat) { shifts.add(e.code); refresh(); }
      return;
    }
    const key = e.key.toLowerCase();
    // The same keydown that opens the patrol pause dialog must not dismiss it.
    if(world.onPatrolFrame&&key==='escape')e.preventDefault();
    if(world.gardenCombat&&e.code==='Space'&&!world.paused){
      e.preventDefault();if(!e.repeat)shortcut('space');return;
    }
    if(world.cargo.aboard&&e.code==='Space'&&!world.paused){e.preventDefault();world.cargo.brake();return;}
    if(world.dive.active&&(e.code==='Space'||key==='q')){e.preventDefault();if(!e.repeat&&!world.paused)world.dive.changeHeight(e.code==='Space'?1:-1);return;}
    if(world.region==='space'&&world.expedition.outside&&(e.code==='Space'||key==='q')){e.preventDefault();if(!e.repeat&&!world.paused)world.expedition.eva.changeHeight(e.code==='Space'?1:-1);return;}
    if(world.rov.active&&(e.code==='Space'||key==='q')){e.preventDefault();if(!e.repeat&&!world.paused)world.rovDepth(e.code==='Space'?-1:1);return;}
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
      e.preventDefault(); if (!world.paused && (!e.repeat || keys.has(key))) { keys.add(key); refresh(); }
    }
    if (!e.repeat) { if (key === 'e' && !world.paused) interact(); else shortcut(key); }
  });
  addEventListener('keyup', e => { shifts.delete(e.code); keys.delete(e.key.toLowerCase()); refresh(); });
  document.addEventListener('focusin', e => { if (editable(e.target)) clear(); });
  addEventListener('blur', clear);
  document.addEventListener('visibilitychange', () => { if (document.hidden) clear(); });
  joystick.addEventListener('pointerdown', e => {
    if (world.paused || stickPointer !== null) return;
    e.preventDefault(); stickPointer = e.pointerId; joystick.setPointerCapture(e.pointerId);
    updateStick(e);
  });
  function updateStick(e: PointerEvent) {
    if (e.pointerId !== stickPointer) return;
    const rect = joystick.getBoundingClientRect(); const radius = rect.width * 0.32;
    const x = e.clientX - rect.left - rect.width / 2, y = e.clientY - rect.top - rect.height / 2;
    const length = Math.hypot(x, y); const ratio = Math.min(1, radius / Math.max(1, length));
    analog = analogInput(x * ratio / radius, y * ratio / radius);
    knob.style.transform = `translate(${x * ratio}px, ${y * ratio}px)`; refresh();
  }
  joystick.addEventListener('pointermove', updateStick);
  const releaseStick = (e: PointerEvent) => {
    if (e.pointerId === stickPointer) {
      stickPointer = null; analog = { x: 0, z: 0 }; knob.style.transform = ''; refresh();
      if (e.type !== 'pointerup') { if(world.cargo.aboard)world.cargo.brake(); world.stop(false); } // cancellation must halt immediately; retain the selected mode
    }
  };
  joystick.addEventListener('pointerup', releaseStick);
  joystick.addEventListener('pointercancel', releaseStick);
  joystick.addEventListener('lostpointercapture', releaseStick);
  world.canvas.addEventListener('pointerdown', e => {
    if(world.paused)return;
    if(e.pointerType==='touch'&&world.mode==='hp'&&world.canZoom){
      touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(touches.size>1){
        world.canvas.setPointerCapture(e.pointerId);
        // Once a pinch starts neither finger may turn into a tap or an orbit.
        cameraPointer=null;pinch=touches.size===2?span():0;
        return;
      }
    }
    if(cameraPointer!==null)return;
    cameraPointer = e.pointerId; last = origin = { x: e.clientX, y: e.clientY }; dragged = false;
    world.canvas.setPointerCapture(e.pointerId);
  });
  world.canvas.addEventListener('pointermove', e => {
    const finger=touches.get(e.pointerId);
    if(finger){finger.x=e.clientX;finger.y=e.clientY;}
    if(finger&&touches.size===2&&!world.paused){
      const gap=span();
      if(pinch&&Math.abs(gap-pinch)>=Math.max(23,pinch*.2)){
        zoom(gap<pinch?1:-1);
        pinch=gap;
      }
      return;
    }
    if (e.pointerId !== cameraPointer || world.paused) return;
    if (Math.hypot(e.clientX - origin.x, e.clientY - origin.y) > 8) dragged = true;
    if (dragged && !world.gardenCombat && world.mode !== 'ifp') {
      world.yaw -= (e.clientX - last.x) * 0.006;
      world.pitch = Math.max(0.2, Math.min(1.1, world.pitch + (e.clientY - last.y) * 0.004));
    }
    last = { x: e.clientX, y: e.clientY };
  });
  function releaseTouch(e:PointerEvent){
    if(touches.delete(e.pointerId))pinch=touches.size===2?span():0;
  }
  world.canvas.addEventListener('wheel',e=>{
    if(world.paused||!world.canZoom||world.mode!=='laptop'||e.ctrlKey||e.metaKey||!e.deltaY)return;
    e.preventDefault();
    if(e.timeStamp-wheelTime<140)return;
    wheelTime=e.timeStamp;
    zoom(e.deltaY>0?1:-1);
  },{passive:false});
  world.canvas.addEventListener('pointerup', e => {
    releaseTouch(e);
    if (e.pointerId !== cameraPointer) return;
    cameraPointer = null;
    if (!dragged && !world.paused) tap(e.clientX, e.clientY);
  });
  world.canvas.addEventListener('pointercancel', e => { releaseTouch(e);if (e.pointerId === cameraPointer) cameraPointer = null; if(world.boat.aboard||world.rov.active||world.expedition.outside||world.dive.active)clear(); });
  world.canvas.addEventListener('lostpointercapture', e => { releaseTouch(e);if (e.pointerId === cameraPointer) cameraPointer = null; });
  return clear;
}
