import type { CameraDistance } from '../engine/cameraController';
export interface Preferences { cameraDistance: CameraDistance; reducedMotion: boolean; lowQuality: boolean; batterySaver:boolean; music:boolean; effects:boolean; }
const key = 'jelajah-sains.preferences.v1';
export function loadPreferences(reducedMotion: boolean, lowQuality=false): Preferences {
  const defaults: Preferences = { cameraDistance: 'normal', reducedMotion, lowQuality, batterySaver:false, music:false, effects:true };
  try {
    const raw = JSON.parse(localStorage.getItem(key) ?? 'null');
    if (!raw || !['near', 'normal', 'far'].includes(raw.cameraDistance) || typeof raw.reducedMotion !== 'boolean' || typeof raw.lowQuality !== 'boolean') return defaults;
    return {...defaults,...raw,batterySaver:raw.batterySaver===true,music:raw.music===true,effects:raw.effects!==false};
  } catch { return defaults; }
}
export function savePreferences(p: Preferences): boolean {
  try { localStorage.setItem(key, JSON.stringify(p)); return true; } catch { return false; }
}
