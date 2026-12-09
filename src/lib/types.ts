export type Exercise = {
  id: string;
  name: string;
  muscle: string;
};

export type PlannedExercise = {
  exerciseId: string;
  sets: number;
  reps: string; // t.ex. "8-10"
  restSeconds: number;
};

export type WorkoutDay = {
  name: string;
  exercises: PlannedExercise[];
};

export type Split = {
  id: string;
  name: string;
  description: string;
  daysPerWeek: string;
  days: WorkoutDay[];
};

export type LoggedSet = {
  weight: number; // kg
  reps: number;
  done: boolean;
};

export type LoggedExercise = {
  exerciseId: string;
  sets: LoggedSet[];
};

export type Session = {
  id: string;
  splitId: string;
  dayIndex: number;
  dayName: string;
  startedAt: string; // ISO
  finishedAt: string; // ISO
  exercises: LoggedExercise[];
};
