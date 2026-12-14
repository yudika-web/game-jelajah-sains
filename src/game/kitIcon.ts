import type {ModuleId,SkillId,TechniqueId} from './explorerKit';
const art:Record<ModuleId|SkillId|TechniqueId,string>={
  dash:'<path d="M-25-10H-9M-25 0H-13M-25 10H-9" stroke="#e7fff8" stroke-width="3"/><path d="M-10-19 8 0-10 19 0 19 18 0 0-19Z" fill="#73eddc"/><path d="M5-17 21 0 5 17" fill="none" stroke="#ffc668" stroke-width="4"/>',
  focus:'<circle r="20" fill="#6ee9ea"/><circle r="15" fill="#16465e"/><path d="M0-11V1L8 6" stroke="#ffce7c" fill="none" stroke-width="4"/><path d="M0-24V-17M-24 0H-17M0 24V17M24 0H17" stroke="#fff5de" stroke-width="3"/>',
  gust:'<path d="M-22-8H9Q22-8 19-17Q15-25 6-17M-17 1H15Q26 1 20 10Q14 15 10 9M-23 10H0Q9 11 5 19Q0 25-6 18" stroke="#86fadc" fill="none" stroke-width="4"/><path d="M-19-16Q-11-27-3-20Q-7-12-19-16Z" fill="#ffd184"/>',
  lens:'<circle r="17" fill="#fac468"/><circle r="13" fill="#31aec9"/><path d="M-11 2 2-11 11-4 4 10Z" fill="#73f0f4"/><circle cx="-4" cy="-6" r="4" fill="#fff"/><ellipse rx="23" ry="8" fill="none" stroke="#fff0bc" transform="rotate(-30)"/>',
  bloom:Array.from({length:8},(_,n)=>`<ellipse cy="-12" rx="6" ry="11" fill="${n%2?'#82d882':'#d1e975'}" transform="rotate(${n*45})"/>`).join('')+'<circle r="10" fill="#ffd071"/><path d="M-3-6H3L-3 6H3Z" fill="#284446"/>',
  crystal:'<path d="M-20-5-9-15 0-6 11-16 21-4 13 13 0 20-14 13Z" fill="#977ce7"/><path d="M-9-6 0-23 10-6 0 16Z" fill="#dcd2ff"/><path d="M0-23 10-6 0 16Z" fill="#b196f0"/><path d="M0-17V6" stroke="white"/>',
  aurora:'<path d="M-23-11Q0-8 23-11L15 7 0 13-15 7Z" fill="#62e7cc"/><path d="M-22-4H22M-18 2H18"/><path d="M0-19 14-10 12 6 0 20-12 6-14-10Z" fill="#ffc260"/><path d="M0-12 8-6 6 4 0 11-6 4-8-6Z" fill="#2e9f9b"/>',
  alert:'<path d="M-22 0Q0-28 22 0Q0 28-22 0Z" fill="#ffc66c"/><circle r="10" fill="#285760"/><circle r="5" fill="#a3f8e9"/><path d="M0-22V-17M14-18 11-14M-14-18-11-14" stroke="#ffc66c"/>',
  mend:'<path d="M0 19C-38-8-10-25 0-11C10-25 38-8 0 19Z" fill="#ff967f"/><path d="M0-8V7M-7 0H7" stroke="white" stroke-width="4"/>',
  echo:'<circle r="6" fill="#f6c75f"/><path d="M-9-10Q-19 0-9 10M9-10Q19 0 9 10M-15-16Q-30 0-15 16M15-16Q30 0 15 16" stroke="#85f6df" stroke-width="3" fill="none"/>',
};
export function icon(id:keyof typeof art){
  return `<svg aria-hidden="true" viewBox="-30 -30 60 60" stroke="#193d43" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">${art[id]}</svg>`;
}
