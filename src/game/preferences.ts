import type {CombatTempo} from './combatTempo';
import type {ResolutionMode} from '../engine/screenResolution';
import { distances,type CameraDistance } from '../engine/cameraController';
export interface Preferences { combatTempo:CombatTempo; resolution:ResolutionMode; cameraDistance: CameraDistance; reducedMotion: boolean; lowQuality: boolean; batterySaver:boolean; music:boolean; effects:boolean; }
const key = 'jelajah-sains.preferences.v1';
export function loadPreferences(reducedMotion: boolean, lowQuality=false): Preferences {
  const defaults: Preferences = { combatTempo:reducedMotion?'relaxed':'normal', resolution:'auto', cameraDistance: 'normal', reducedMotion, lowQuality, batterySaver:false, music:false, effects:true };
  try {
    const raw = JSON.parse(localStorage.getItem(key) ?? 'null');
    if (!raw || !distances.includes(raw.cameraDistance) || typeof raw.reducedMotion !== 'boolean' || typeof raw.lowQuality !== 'boolean') return defaults;
    const combatTempo=['normal','relaxed','challenge'].includes(raw.combatTempo)?raw.combatTempo:raw.reducedMotion?'relaxed':'normal';
    return {...defaults,...raw,combatTempo,resolution:['hd','economy'].includes(raw.resolution)?raw.resolution:'auto',batterySaver:raw.batterySaver===true,music:raw.music===true,effects:raw.effects!==false};
  } catch { return defaults; }
}
export function savePreferences(p: Preferences): boolean {
  try { localStorage.setItem(key, JSON.stringify(p)); return true; } catch { return false; }
}
