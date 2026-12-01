import type { PlaceId } from './content';

export type Choices = readonly (readonly [id: string, label: string])[];
type CareTarget = 'chicken' | 'rabbit';
type CareCategory = 'food' | 'water' | 'space' | 'habitat';
interface Task {
  place: PlaceId;
  title: string;
  prompt: string;
  evidence: string;
}

export interface Decision extends Task {
  kind: 'choice';
  choices: Choices;
  answer: string;
  hint: string;
  care?: { target: CareTarget; category: CareCategory };
}

interface Observation extends Task {
  kind: 'observe';
  action: string;
}

export type SideTask = Decision | Observation;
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
