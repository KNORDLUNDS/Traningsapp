/** Typer för löpdelen. */

export type PaceZone = 'easy' | 'steady' | 'tempo' | 'interval' | 'recovery';

export type StepKind = 'warmup' | 'work' | 'recovery' | 'cooldown' | 'steady';

export type StepLength = { type: 'time'; seconds: number } | { type: 'distance'; meters: number };

export type RunStep = {
  kind: StepKind;
  label: string; // t.ex. "Intervall", "Vila (jogg)"
  length: StepLength;
  zone: PaceZone;
};

export type RunWorkout = {
  id: string;
  name: string;
  category: 'fri' | 'lugnt' | 'tempo' | 'intervall' | 'fartlek';
  description: string;
  steps: RunStep[]; // tom lista = fri löpning
};

export type LatLon = { latitude: number; longitude: number };

export type StepResult = {
  label: string;
  kind: StepKind;
  zone: PaceZone;
  meters: number;
  seconds: number;
  targetPace: [number, number] | null; // sek/km [snabbast, långsammast]
};

export type Run = {
  id: string;
  startedAt: string; // ISO
  finishedAt: string; // ISO
  workoutId: string;
  workoutName: string;
  distance: number; // meter
  movingTime: number; // sekunder (pauser borträknade)
  /** Rutt uppdelad i segment (ny del efter varje paus). */
  route: LatLon[][];
  /** Tid i sekunder för varje hel kilometer. */
  splits: number[];
  steps: StepResult[];
  elevationGain: number; // meter
};

export type RunSettings = {
  /** Ditt nuvarande 5 km-tempo i sekunder per km, styr tempozonerna. */
  fiveKPace: number;
  voice: boolean;
};
