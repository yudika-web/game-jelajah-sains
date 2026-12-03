import { albumSpecimens, albumTraits } from '../data/albumContent';
import type { AssessmentId } from '../data/assessmentBank';
import { anatomy, bodyControlIds, bodyLessons, nerveParts, nervePath, thermalConditions, thermalIds, type BodyControlId } from '../data/bodyControlContent';
import { cellFeatures, cellSlides, slideIds } from '../data/cellLab';
import { corrosionFactors, factorLabels, referenceCoupon } from '../data/corrosionContent';
import { conditionLabels, sourceLabels, wh } from '../data/energyContent';
import { materials } from '../data/electromagnetContent';
import { motionChoices, plateModels } from '../data/geoparkContent';
import { healthEpisodes, healthIds, type HealthId } from '../data/healthContent';
import { liftDesigns, liftTools } from '../data/liftContent';
import { soundCycles, soundIds, soundWindowMs } from '../data/lighthouseContent';
import { restorationIds, restorationIndicators } from '../data/restorationContent';
import { separationMethods, separationSampleIds, separationSamples } from '../data/separationContent';
import { phaseNames } from '../data/spaceContent';
import { thermalReading } from './bodyControlMission';
import { classChapters } from './classroom';
import { comparisonCoupon, rustRate } from './corrosionMission';
import type { GameState } from './gameState';
import { formatC, sampleHeat } from './greenhouseModel';
import { auditValues, withoutInterventions } from './restorationMission';
import { doughReading, purpleChance, sampleOffspring } from './seedsMission';

export interface AssessmentProgress { complete: boolean; evidence: string[] }

const illumination = { day:'Siang',night:'Malam',boundary:'Batas siang–malam' };
const num = (value:number) => value.toLocaleString('id-ID',{maximumFractionDigits:2});
const captured = <T>(value:T|null|undefined, format:(value:T)=>string) => value==null ? [] : [format(value)];
const state = (complete:boolean,...evidence:string[]): AssessmentProgress => ({ complete,evidence });
const combined = (complete:boolean, entries:readonly { label:string; proof:AssessmentProgress }[]) =>
  state(complete,...entries.flatMap(({label,proof})=>proof.evidence.map(text=>label+' · '+text)));

function healthEvidence(game:GameState,id:HealthId) {
  const { observations,explanation } = game.M09.episodes[id];
  const episode = healthEpisodes[id];
  return state(!!explanation,...observations.map(o=>{
    const task = episode.tasks.find(task=>task.id===o.task);
    return task?.result??'Pengamatan pada meja simulasi tercatat.';
  }));
}
function bodyEvidence(game:GameState,id:BodyControlId) {
  const progress = game.M15;
  const complete = progress.explained.includes(id);
  switch (id) {
    case 'M15-E1': return state(complete,...(progress.nerve.lamp ? [`Lampu model menyala · ${progress.nerve.steps}/${nervePath.length} tahap sinyal sadar dicatat.`,
      ...nervePath.slice(0,progress.nerve.steps).map(part=>nerveParts[part].label+' · '+nerveParts[part].role)] : []));
    case 'M15-E2': return state(complete,...progress.anatomy.map(part=>`${anatomy[part].label} · ${anatomy[part].role}.`));
    case 'M15-E3': return state(complete,...thermalIds.filter(id=>progress.thermal.records[id]!==undefined).map(id=>
      `${thermalConditions[id].label}: suhu inti ${num(thermalReading(id,1).coreTenths/10)} °C sebelum respons → ${num(thermalReading(id,2).coreTenths/10)} °C setelah respons.`));
  }
}

const evidenceReaders: Record<AssessmentId,(game:GameState)=>AssessmentProgress> = {
  M01: ({M01:p})=>state(p.completed,
    ...captured(p.samples.A,a=>`Sampel A · ${a.value}/100 indeks model.`),
    ...captured(p.samples.B,b=>`Sampel B · ${b.value}/100 indeks model.`),
    ...captured(p.trial,value=>`Sesudah uji sampel A · ${value}/100 indeks model.`)),
  M02: ({M02:p})=>state(p.completed,
    ...p.containers.map(r=>`Wadah ${r.module} · ${r.iceG} g es padat sesudah ${r.virtualMinutes} menit virtual.`),
    ...p.deliveries.filter(r=>r.accepted).map(r=>`Kiriman diterima dari wadah ${r.module} dengan ${r.iceG} g es.`)),
  M03: ({M03:p})=>state(p.completed,...p.records.map(r=>`Susunan ${r.key} · ${formatC(sampleHeat(r.key).at(-1)!)} pada akhir uji.`)),
  M04: ({M04:p})=>state(p.completed,...p.records.map(r=>`Rute ${r.route} · ${num(r.distanceMm/1000)} m dalam ${num(r.elapsedMs/1000)} s.`),
    ...captured(p.delivered,r=>`Paket ${r.id} diterima dari rute ${r.trip.route}.`)),
  M05: ({M05:p})=>state(p.completed,...Object.entries(p.observations).map(([id,trait])=>
    `${albumSpecimens[id as keyof typeof albumSpecimens].label} · ${trait==='legacy' ? 'Catatan album lama' : albumTraits[trait]}.`)),
  M06: ({M06:p})=>state(p.completed,`${p.observations.length}/5 pengamatan · ${p.links.length}/5 hubungan makanan`,
    ...captured(p.results,({before,after})=>`Indeks mangsa ${before.preyIndex} → ${after.preyIndex}; belalang ${before.hopper} → ${after.hopper}; ulat ${before.larva} → ${after.larva} (model).`)),
  M07: ({M07:p})=>state(p.completed,
    ...p.rotation.map(r=>`Rotasi ${num(r.angleMdeg/1000)}° · ${illumination[r.day]}.`),
    ...captured(p.revolutionProof,r=>`Satu revolusi · ${r.days} hari model.`),
    ...p.phases.flatMap(r=>captured(r.phase,phase=>`${phaseNames[phase]} · ${num(r.illuminatedPermille/10)}% sisi terlihat diterangi.`))),
  M08: ({M08:p})=>state(p.completed,...slideIds.flatMap(id=>captured(p.observations[id],r=>
    `${cellSlides[id].name} · ${cellFeatures[cellSlides[id].feature]} pada pembesaran ${r.magnification}×.`)),
    ...(p.matched.length ? [`${p.matched.length}/4 pasangan struktur dan fungsi tercatat.`] : [])),
  M09: game=>combined(game.M09.completed,healthIds.map(id=>({label:id,proof:healthEvidence(game,id)}))),
  'M09-E1': game=>healthEvidence(game,'M09-E1'),
  'M09-E2': game=>healthEvidence(game,'M09-E2'),
  'M09-E3': game=>healthEvidence(game,'M09-E3'),
  'M09-E4': game=>healthEvidence(game,'M09-E4'),
  M10: ({M10:p})=>state(p.completed,...liftTools.flatMap(tool=>captured(p.records[tool],r=>
    `${liftDesigns[tool].name} · ${r.forceN} N × ${r.distanceM} m = ${r.workJ} J.`))),
  M11: ({M11:p})=>state(p.completed,...captured(p.periodSeconds,value=>`Periode bandul · ${num(value)} s.`),
    ...soundIds.filter(id=>p.sounds[id]).map(id=>`Nada ${id} · ${soundCycles[id]*1000/soundWindowMs} Hz.`),
    ...captured(p.recordedAngle,value=>`Sudut cermin tercatat · ${value}° untuk mencapai penerima.`)),
  M12: ({M12:p})=>state(p.completed,...separationSampleIds.flatMap(id=>captured(p.records[id],({method,reading})=>
    `${separationSamples[id].name} · ${separationMethods[method]} · pasir terkumpul ${reading.collectedSandG} g, garam padat ${reading.solidSaltG} g, garam terlarut ${reading.dissolvedSaltG} g.`))),
  M13: ({M13:p})=>state(p.completed,...p.records.map(r=>`${plateModels[r.id].name} · ${motionChoices[r.motion]}.`),
    ...(p.arrived?['Rute latihan B mencapai titik kumpul.']:[])),
  M14: ({M14:p})=>state(p.completed,...p.measurements.map(r=>`Hari ${r.day}, petak ${r.group} · tinggi ${r.heights.join(', ')} cm.`)),
  M15: game=>combined(game.M15.completed,bodyControlIds.map(id=>({label:bodyLessons[id].title,proof:bodyEvidence(game,id)}))),
  'M15-E1': game=>bodyEvidence(game,'M15-E1'),
  'M15-E2': game=>bodyEvidence(game,'M15-E2'),
  'M15-E3': game=>bodyEvidence(game,'M15-E3'),
  M16: game=>chapterEvidence(game,'M16'),
  'M16-E1': ({M16E1:p})=>state(p.completed,...p.records.map(r=>`${r.point} · ${num(r.depthMm/1000)} m · ${num(r.pressurePa/1000)} kPa tambahan.`)),
  'M16-E2': ({M16E2:p})=>state(p.completed,...p.records.map(r=>`Modul ${r.module} · gaya perlu ${num(r.requiredN)} N · gerak masuk ${num(r.inputMm/10)} cm.`)),
  'M16-E3': ({M16E3:p})=>state(p.completed,...p.records.map(r=>`Penopang ${r.module} · ${r.forceN} N · ${r.areaCm2} cm² · ${num(r.pressurePa/1000)} kPa.`)),
  'M16-E4': ({M16E4:p})=>state(p.completed,
    ...p.springRecords.map(r=>`Kubus ${num(r.submergedL)} L tercelup · neraca ${r.readingN} N.`),
    ...p.pontoonRecords.map(r=>`Ponton ${r.module} · ${r.volumeL} L · lebar ${num(r.widthM)} m · cadangan ${r.reserveL} L.`)),
  M17: game=>chapterEvidence(game,'M17'),
  'M17-E1': ({M17E1:p})=>state(p.completed,...captured(p.tests.before,r=>`Uji awal · ${r.voltage} V · lampu mati.`),
    ...captured(p.tests.after,r=>`Uji sesudah perbaikan · ${r.voltage} V · lampu menyala.`)),
  'M17-E2': ({M17E2:p})=>state(p.completed,...p.observations.map(r=>`${materials[r.id].name} · ${r.lifted?'terangkat':'tidak terangkat'} pada uji bahan.`),
    ...p.coilRecords.map(r=>`${r.module} lilitan · ${r.clips} klip pada arus ${num(r.currentA)} A.`)),
  'M17-E3': ({M17E3:p})=>{
    const trial = p.attempts.filter(a=>a.records.length===3&&a.records.every(r=>r.unmetMWh===0)).at(-1)??p.attempts.at(-1);
    const intervals = trial?.records.map(r=>`Interval ${r.interval} · sumber ${wh(r.sourceMWh)} · baterai ${wh(r.initialMWh)} → ${wh(r.finalMWh)}.`)??[];
    return state(p.completed,...p.records.map(r=>`${sourceLabels[r.source]}, ${conditionLabels[r.condition]} · ${r.watts} W.`),
      ...intervals);
  },
  M18: ({M18:p})=>state(p.completed,...corrosionFactors.filter(factor=>p.comparisons[factor]!==undefined).map(factor=>
    `${factorLabels[factor].name} · kupon A ${num(rustRate(referenceCoupon))}, kupon B ${num(rustRate(comparisonCoupon(factor)))} poin persen tutupan karat per hari virtual.`)),
  M19: ({M19:p})=>{
    const [a,b] = p.seed.parents;
    const rounds = p.seed.trial?.step??0;
    const seeds = a&&b&&rounds ? [`Induk ${a} × ${b} · peluang bunga ungu ${purpleChance([a,b])}% · hasil ungu per putaran ${sampleOffspring([a,b],rounds).map(batch=>batch.filter(seed=>seed!=='pp').length).join(', ')}.`] : [];
    return state(p.completed,...seeds,...captured(p.ferment.trial,trial=>{
      const r = doughReading(trial.step);
      return `Menit ${r.minutes} · adonan dengan ragi ${r.yeast.doughMl} mL, pembanding ${r.control.doughMl} mL.`;
    }));
  },
  M20: ({M20:p})=>{
    const initial = auditValues(p);
    const comparison = initial && withoutInterventions(initial);
    const last = p.trial?.history.at(-1);
    const evidence = restorationIds.flatMap(key=>captured(p.audits[key],audit=>{
      const indicator = restorationIndicators[key];
      const reading = (value:number) => `${num(value/indicator.scale)} ${indicator.unit}`;
      return `${indicator.title}: ${reading(audit.initial)} awal · ${reading(audit.reference)} acuan${last ? ` · ${reading(last.values[key])} pada menit ${last.minutes}` : ''}.`;
    }));
    if (p.completed&&comparison) evidence.push('Akhir tanpa tindakan · '+restorationIds.map(id=>
      `${restorationIndicators[id].title} ${num(comparison[id]/restorationIndicators[id].scale)} ${restorationIndicators[id].unit}`).join(' · ')+'.');
    if (p.selected.length) evidence.push(`Tindakan: ${p.selected.map(key=>restorationIndicators[key].action).join(', ')}.`);
    return state(p.completed,...evidence);
  },
};

function chapterEvidence(game:GameState,chapter:keyof typeof classChapters) {
  const entries = classChapters[chapter].map(id=>({label:id,proof:evidenceReaders[id](game)}));
  return combined(entries.every(({proof})=>proof.complete),entries);
}

export function assessmentProgress(game:GameState,id:AssessmentId): AssessmentProgress {
  return evidenceReaders[id](game);
}
