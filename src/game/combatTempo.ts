export const tempoLabels={relaxed:'Santai',normal:'Standar',challenge:'Tantangan'};
export type CombatTempo=keyof typeof tempoLabels;

// The local pause override takes precedence. Only warning and counter windows
// change. Keep physical motion, ability durations and earned bonuses intact.
export function combatWindow(base:number,extended:number,relaxed:boolean,challenge:boolean){
  return relaxed?extended:challenge?base*.8:base;
}
