import type { PlaceId } from './content';

export type Choices = readonly (readonly [id: string, label: string])[];
type CareTarget = 'chicken' | 'rabbit';
type CareCategory = 'food' | 'water' | 'space' | 'habitat';
interface Task {
  place: PlaceId;
  title: string;
  prompt: string;
}

export interface Decision extends Task {
  kind: 'choice';
  evidence: string;
  choices: Choices;
  answer: string;
  hint: string;
  care?: { target: CareTarget; category: CareCategory };
}

interface Observation extends Task {
  kind: 'observe';
  evidence: string;
  action: string;
}

export interface SideInstrument extends Task {
  kind: 'instrument';
  instrument: 'rotation' | 'phase' | 'power';
  action: string;
  hint: string;
  record(choice: string, prior: readonly (string | null)[]): string | null;
}

export type SideTask = Decision | Observation | SideInstrument;
export interface SideLesson {
  title: string;
  objective: string;
  start: PlaceId;
  intro: string;
  reference: string;
  tasks: readonly SideTask[];
}

export const decide = (place: PlaceId, title: string, prompt: string, choices: Choices, answer: string,
  evidence: string, hint: string): Decision => ({ kind: 'choice', place, title, prompt, choices, answer, evidence, hint });
export const observe = (place: PlaceId, title: string, prompt: string, action: string, evidence: string): Observation =>
  ({ kind: 'observe', place, title, prompt, action, evidence });
