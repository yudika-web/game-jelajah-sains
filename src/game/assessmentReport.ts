import { assessmentProgress } from './assessmentEvidence';
import { assessmentBank, type AssessmentId } from '../data/assessmentBank';
import { assessmentScore, assessmentStatus, classroomAssessments, type AssessmentAttempt } from './assessment';
import type { ClassroomAssessmentReport } from './classroomStorage';

export function assessmentReportRows(reports: readonly ClassroomAssessmentReport[]) {
  return reports.flatMap(({session,rubric,records})=>classroomAssessments(session.config).map(mission=>{
    const attempts = records[mission]??[];
    const progress = assessmentProgress(session.game,mission);
    const latest = attempts.at(-1);
    return {
      session,mission,rubric,attempts,progress,latest,chapter:mission.split('-')[0],
      status:assessmentStatus(progress,latest),
    };
  }));
}
export type AssessmentReportRow = ReturnType<typeof assessmentReportRows>[number];

const cell = (value:string|number) => '"'+String(value).replace(/"/g,'""')+'"';
// Force code and author-entered text to remain literal in spreadsheet software.
const literal = (value:string) => value ? "'"+value : '';
export const csvText = literal;
export function spreadsheetCSV(headings:readonly string[],rows:readonly (readonly (string|number)[])[]) {
  return '\uFEFF'+[headings,...rows].map(row=>row.map(cell).join(',')).join('\r\n')+'\r\n';
}
export function downloadCSV(filename:string,csv:string) {
  const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
  const link=document.createElement('a');
  link.href=url; link.download=filename; link.click();
  window.setTimeout(()=>URL.revokeObjectURL(url),1000);
}
const scoreLabel = (attempt: AssessmentAttempt | undefined, rubric: AssessmentReportRow['rubric']) =>
  attempt ? `${assessmentScore(attempt,rubric)}${attempt.review?'':' (sementara)'}` : '';
const headings = [
  'Kelas','ID sesi','Sesi dibuat','Target sesi','Kode kelompok','Bab','ID misi','Judul','Status misi saat ini',
  'Nilai percobaan pertama','Nilai percobaan terakhir','Nomor percobaan','ID percobaan','Versi bank','Waktu kirim',
  'Bukti','Bantuan konsep','Perlu penguatan','Alasan','Refleksi','Status telaah','Tingkat telaah','Catatan guru',
  'Bobot konsep','Bobot data','Bobot pemecahan masalah','Bobot refleksi',
];

export function assessmentCSV(rows: readonly AssessmentReportRow[]) {
  const featured = rows.flatMap(row=>{
    const {session,chapter,mission,attempts,progress,rubric,latest} = row;
    const values = (attempt?:AssessmentAttempt) => [
      session.config.grade,session.id,session.createdAt,session.config.target,literal(session.config.code),chapter,mission,assessmentBank[mission].title,
      progress.complete?'Selesai':'Belum selesai',scoreLabel(attempts[0],rubric),scoreLabel(latest,rubric),
      attempt?.number??'',attempt?.id??'',attempt?.bankVersion??'',attempt?.submittedAt??'',
      (attempt?.evidence??progress.evidence).join('\n'),
      attempt?.hintLabels.join('\n')??'',
      attempt?.reinforcement.join('\n')??'',literal(attempt?.response.reason??''),literal(attempt?.response.reflection??''),
      assessmentStatus(progress,attempt),attempt?.review?.level??'',literal(attempt?.review?.note??''),
      rubric.concept,rubric.data,rubric.problem,rubric.reflection,
    ];
    return attempts.length ? attempts.map(values) : [values()];
  });
  return spreadsheetCSV(headings,featured);
}

export const assessmentItemIds = (mission: AssessmentId) => ['K','D','P','R'].map(suffix=>`${mission}-${suffix}`);
