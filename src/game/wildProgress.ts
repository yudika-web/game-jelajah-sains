// A restored tower is the receipt for its XP. Never trust a supplied balance.
export const wildIds=['mist','root','pass','crown'] as const;
export type WildId=typeof wildIds[number];
export const wildReward=(id:WildId)=>id==='crown'?75:25;
export const wildXP=(clears:readonly WildId[]=[])=>[...new Set(clears)].reduce((xp,id)=>xp+wildReward(id),0);
export const gateOpen=(clears:readonly WildId[])=>wildIds.every(id=>id==='crown'||clears.includes(id));
export function parseWild(raw:unknown):WildId[]{
  if(!Array.isArray(raw)||raw.length>4||new Set(raw).size!==raw.length||
      raw.some(id=>!wildIds.includes(id))||raw.includes('crown')&&!gateOpen(raw))
    throw Error('Catatan suar Rimba Liar tidak valid.');
  return [...raw];
}
