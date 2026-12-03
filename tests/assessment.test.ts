import { assessmentProgress } from '../src/game/assessmentEvidence';
import { expect, test } from 'vitest';
import { assessmentBank, assessmentIds } from '../src/data/assessmentBank';
import { bodyControlIds } from '../src/data/bodyControlContent';
import { forestFoodNodes, forestObservationIds, requiredForestLinks } from '../src/data/forestFood';
import { healthEpisodes, healthIds } from '../src/data/healthContent';
import { assessmentScore, assessmentStatus, defaultRubric, makeAssessmentAttempt, makeAssessmentReview, validateRubric } from '../src/game/assessment';
import { assessmentCSV, assessmentReportRows } from '../src/game/assessmentReport';
import { bodyControlTransition, type BodyControlEvent } from '../src/game/bodyControlMission';
import { classConfig, initialClassRun } from '../src/game/classroom';
import { newEconomy } from '../src/game/coinEconomy';
import { forestFoodTransition } from '../src/game/forestFoodMission';
import { initialGame } from '../src/game/gameState';
import { healthTransition } from '../src/game/healthMission';
import { missionRecords } from '../src/game/missionRecords';
import { restorationTransition, type RestorationEvent } from '../src/game/restorationMission';

const date = '2026-01-02T03:04:05Z';
const response = { concept:1,data:0,problem:[1,2,0],reason:'=2+2, "baris satu"\nbaris dua',reflection:'  +1',hints:['concept'] as const };
const answers = () => ({...response,hints:[...response.hints]});

test('M06 evidence uses the recorded food web and scores an immutable first and revised answer',()=>{
  const game = initialGame();
  let progress = forestFoodTransition(game.M06,{type:'accept'});
  for (const source of ['log','plot'] as const) progress = forestFoodTransition(progress,{type:'read',source});
  for (const id of forestObservationIds) progress = forestFoodTransition(progress,{type:'observe',id,role:forestFoodNodes[id].role});
  for (const link of requiredForestLinks) progress = forestFoodTransition(progress,{type:'link',...link});
  for (const type of ['start','advance','record'] as const) progress = forestFoodTransition(progress,{type});
  game.M06 = progress;
  expect(assessmentProgress(game,'M06').evidence[1]).toContain('Indeks mangsa 20 → 12');
  expect(()=>makeAssessmentAttempt('M06',assessmentProgress(game,'M06'),answers(),1)).toThrow('Selesaikan misi');
  game.M06 = forestFoodTransition(progress,{type:'finish',effect:'index-lower',evidence:'larva-stays',action:'keep-diversity'});
  const submitted = assessmentProgress(game,'M06'), original = {...answers(),concept:0,problem:[2,1,0]};
  const first = makeAssessmentAttempt('M06',submitted,original,1);
  original.problem[0]=1;
  expect(first.response.problem).toEqual([2,1,0]);
  expect(first.reinforcement).toEqual(['Arah perpindahan makanan','Pembanding dan satu variabel']);
  expect(assessmentScore(first,defaultRubric)).toBe(33.3);
  const revised = makeAssessmentAttempt('M06',submitted,answers(),2);
  expect(assessmentScore(revised,defaultRubric)).toBe(80);
  revised.review = makeAssessmentReview(2,'Perjelas batas model.',date);
  expect(assessmentScore(revised,defaultRubric)).toBe(93.3);
  expect(assessmentScore(first,defaultRubric)).toBe(33.3);
});

test('M09-E2 unlocks on the episode explanation and stores three measurements in napas per minute',()=>{
  const game = initialGame(), episode = 'M09-E2';
  game.M09 = healthTransition(game.M09,{type:'read',episode});
  for (const task of healthEpisodes[episode].tasks) game.M09 = healthTransition(game.M09,{type:'observe',episode,task:task.id,choice:task.answer});
  expect(assessmentProgress(game,episode)).toMatchObject({complete:false,evidence:expect.arrayContaining([expect.stringContaining('32 napas/menit')])});
  game.M09 = healthTransition(game.M09,{type:'explain',episode,answer:healthEpisodes[episode].explanation.answer});
  expect(assessmentProgress(game,episode).complete).toBe(true);
  expect(game.M09.completed).toBe(false);
  expect(()=>makeAssessmentAttempt(episode,assessmentProgress(game,episode),{...answers(),problem:[0,0,1]},1)).toThrow('satu kali');
  expect(()=>makeAssessmentAttempt(episode,assessmentProgress(game,episode),{...answers(),reason:'   '},1)).toThrow('alasan');
});

test('M20 assessment captures audit, chosen interventions and consistent Wh units',()=>{
  type Action = RestorationEvent extends infer E ? E extends { revision:number } ? Omit<E,'revision'> : never : never;
  const game = initialGame();
  function send(action:Action) { game.M20 = restorationTransition(game.M20,{...action,revision:game.M20.revision}).progress; }
  send({type:'classPack'}); send({type:'select',id:'water'}); send({type:'select',id:'energy'}); send({type:'start'});
  const id = game.M20.trial!.id;
  for (const index of [0,1]) send({type:'step',id,index});
  send({type:'finish',id,priority:'energy',reason:'energy',limit:'short'});
  const state = assessmentProgress(game,'M20');
  expect(state).toMatchObject({ complete:true, evidence:expect.arrayContaining([
    expect.stringContaining('Energi tersimpan: 2 Wh awal · 4 Wh acuan · 4 Wh pada menit 120'),
    expect.stringContaining('Jadwalkan ulang beban tambahan'),
  ]) });
  const attempt = makeAssessmentAttempt('M20',state,{...answers(),concept:0,data:2},1);
  expect(assessmentStatus(state,attempt)).toBe('Menunggu telaah');
  expect(assessmentScore(attempt,defaultRubric)).toBe(80);
  expect(()=>validateRubric({...defaultRubric,concept:29})).toThrow('100%');
  expect(()=>makeAssessmentReview(4,'')).toThrow('0–3');
  expect(assessmentScore(attempt,validateRubric({concept:20,data:20,problem:20,reflection:40}))).toBe(60);
});

test('M15 thermal evidence reconstructs the recorded reading from the model and not the trial serial',()=>{
  const game = initialGame();
  const send = (event:BodyControlEvent)=>{ game.M15 = bodyControlTransition(game.M15,event).progress; };
  send({type:'accept'});
  send({type:'read',episode:'M15-E3'});
  send({type:'thermalStart',condition:'warm',serial:0});
  send({type:'thermalStep',id:1,phase:0});
  send({type:'thermalStep',id:1,phase:1});
  send({type:'thermalRecord',id:1});
  expect(game.M15.thermal.records.warm).toBe(1);
  expect(assessmentProgress(game,'M15-E3').evidence).toEqual(['Hangat: suhu inti 37,6 °C sebelum respons → 37,2 °C setelah respons.']);
});

test('CSV includes unfinished sessions, first and latest scores, UTF-8 BOM and literal multiline text',()=>{
  const game = initialGame(), economy = newEconomy();
  const session = { id:economy.profileId,createdAt:date,revision:1,game,economy,run:initialClassRun(),
    config:classConfig({ grade:'VII',code:'-001',target:'M06',start:'first',help:'guided',minutes:null,sideMissions:false }) };
  const first = makeAssessmentAttempt('M06',{complete:true,evidence:['Bukti, angka 12']},answers(),1);
  const last = makeAssessmentAttempt('M06',{complete:true,evidence:['Bukti, angka 12']},answers(),2);
  last.review = makeAssessmentReview(3,'@jaga satuan');
  const reports = assessmentReportRows([
    {session,rubric:defaultRubric,records:{M06:[first,last]}},
    {session:{...session,config:{...session.config,code:'0002',target:'M20'}},rubric:defaultRubric,records:{}},
  ]);
  expect(reports.map(row=>row.status)).toEqual(['Ditelaah','Misi belum selesai']);
  const csv = assessmentCSV(reports);
  expect(csv.startsWith('\uFEFF"Kelas"')).toBe(true);
  expect(csv).toContain('"80 (sementara)","100","2"');
  expect(csv).toContain('"\'=2+2, ""baris satu""\nbaris dua"');
  expect(csv).toContain('"\'  +1"');
  expect(csv).toContain('"\'@jaga satuan"');
  expect(csv).toContain('"\'-001"');
  expect(csv).toContain('"\'0002"');
  expect(csv).toContain('"Misi belum selesai"');
});

test('each bank entry has three supported controls and solvable structured responses',()=>{
  const expected = [...Object.keys(missionRecords).filter(id=>/^M\d\d(?:-E\d)?$/.test(id)), 'M16','M17',...healthIds,...bodyControlIds];
  expect([...assessmentIds].sort()).toEqual(expected.sort());
  for (const id of assessmentIds) {
    const { concept,data,problem } = assessmentBank[id];
    expect(problem.options.length,id).toBe(3);
    if (problem.kind==='match') expect(problem.labels.length,id).toBe(3);
    const valid = makeAssessmentAttempt(id,{complete:true,evidence:[]},{...answers(),concept:concept.answer,data:data.answer,problem:[...problem.answer]},1);
    expect(valid.levels,id).toEqual({concept:3,data:3,problem:3});
    expect(assessmentProgress(initialGame(),id).complete,id).toBe(false);
  }
});
