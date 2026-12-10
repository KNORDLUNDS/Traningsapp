import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import { Challenge, TestEvent, WorkoutItem } from '../data/challenges';

/**
 * Lagring för utmaningar: gjorda test och avbockade pass i programmet.
 * Egen liten store, på samma sätt som löpdelen.
 */

export type TestAttempt = {
  id: string;
  challengeId: string;
  date: string;
  /** Resultat per moment (sekunder eller antal). null = inte gjort. */
  results: Record<string, number | null>;
};

export type ChallengeProgress = {
  challengeId: string;
  startedAt: string;
  /** Avbockade pass: workoutId -> datum. */
  done: Record<string, string>;
};

type State = {
  ready: boolean;
  attempts: TestAttempt[];
  progress: Record<string, ChallengeProgress>;
};

const KEY_ATTEMPTS = 'traningsapp/challenge-attempts/v1';
const KEY_PROGRESS = 'traningsapp/challenge-progress/v1';

let state: State = { ready: false, attempts: [], progress: {} };
const listeners = new Set<() => void>();

function set(next: Partial<State>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

let loading: Promise<void> | null = null;
function ensureLoaded() {
  if (loading) return loading;
  loading = (async () => {
    const [rawA, rawP] = await Promise.all([AsyncStorage.getItem(KEY_ATTEMPTS), AsyncStorage.getItem(KEY_PROGRESS)]);
    let attempts: TestAttempt[] = [];
    let progress: Record<string, ChallengeProgress> = {};
    try {
      if (rawA) attempts = JSON.parse(rawA);
    } catch {}
    try {
      if (rawP) progress = JSON.parse(rawP);
    } catch {}
    set({ ready: true, attempts, progress });
  })();
  return loading;
}

function subscribe(l: () => void) {
  listeners.add(l);
  ensureLoaded();
  return () => listeners.delete(l);
}

export function useChallengeStore(): State {
  return useSyncExternalStore(subscribe, () => state, () => state);
}

export function getChallengeState(): State {
  return state;
}

async function saveProgress(progress: Record<string, ChallengeProgress>) {
  set({ progress });
  await AsyncStorage.setItem(KEY_PROGRESS, JSON.stringify(progress));
}

export async function startChallenge(challengeId: string) {
  await ensureLoaded();
  if (state.progress[challengeId]) return;
  await saveProgress({
    ...state.progress,
    [challengeId]: { challengeId, startedAt: new Date().toISOString(), done: {} },
  });
}

export async function setWorkoutDone(challengeId: string, workoutId: string, done: boolean) {
  await ensureLoaded();
  const p = state.progress[challengeId] ?? { challengeId, startedAt: new Date().toISOString(), done: {} };
  const nextDone = { ...p.done };
  if (done) nextDone[workoutId] = new Date().toISOString();
  else delete nextDone[workoutId];
  await saveProgress({ ...state.progress, [challengeId]: { ...p, done: nextDone } });
}

export async function resetChallenge(challengeId: string) {
  await ensureLoaded();
  const progress = { ...state.progress };
  delete progress[challengeId];
  await saveProgress(progress);
}

export async function addAttempt(attempt: TestAttempt) {
  await ensureLoaded();
  const attempts = [attempt, ...state.attempts].sort((a, b) => b.date.localeCompare(a.date));
  set({ attempts });
  await AsyncStorage.setItem(KEY_ATTEMPTS, JSON.stringify(attempts));
}

export async function deleteAttempt(id: string) {
  await ensureLoaded();
  const attempts = state.attempts.filter((a) => a.id !== id);
  set({ attempts });
  await AsyncStorage.setItem(KEY_ATTEMPTS, JSON.stringify(attempts));
}

// ---------- Bedömning ----------

export type Grade = 'elite' | 'pass' | 'fail' | 'none';

export function gradeEvent(e: TestEvent, value: number | null | undefined): Grade {
  if (value == null) return 'none';
  if (e.kind === 'time') return value <= e.elite ? 'elite' : value <= e.min ? 'pass' : 'fail';
  return value >= e.elite ? 'elite' : value >= e.min ? 'pass' : 'fail';
}

/** Hela testet: Elit om alla moment når elitnivå, Godkänd om alla når minimikravet. */
export function gradeAttempt(c: Challenge, a: TestAttempt): Grade {
  const grades = c.events.map((e) => gradeEvent(e, a.results[e.id]));
  if (grades.some((g) => g === 'none')) return 'none';
  if (grades.every((g) => g === 'elite')) return 'elite';
  if (grades.every((g) => g !== 'fail')) return 'pass';
  return 'fail';
}

export const gradeLabel: Record<Grade, string> = {
  elite: 'Elit',
  pass: 'Godkänd',
  fail: 'Inte godkänd',
  none: 'Ofullständigt',
};

export function attemptsFor(attempts: TestAttempt[], challengeId: string): TestAttempt[] {
  return attempts.filter((a) => a.challengeId === challengeId);
}

/** Bästa resultat per moment över alla test. */
export function bestResults(c: Challenge, attempts: TestAttempt[]): Record<string, number | null> {
  const out: Record<string, number | null> = {};
  for (const e of c.events) {
    let best: number | null = null;
    for (const a of attempts) {
      const v = a.results[e.id];
      if (v == null) continue;
      if (best == null || (e.kind === 'time' ? v < best : v > best)) best = v;
    }
    out[e.id] = best;
  }
  return out;
}

/** Senaste resultat per moment (för att räkna träningsmål). */
export function latestResults(c: Challenge, attempts: TestAttempt[]): Record<string, number | null> {
  const out: Record<string, number | null> = {};
  for (const e of c.events) {
    const a = attempts.find((x) => x.results[e.id] != null);
    out[e.id] = a ? (a.results[e.id] as number) : null;
  }
  return out;
}

/** Hur långt mot elitnivå (0–1), räknat från noll för reps och från dubbla minimitiden för tid. */
export function progressToward(e: TestEvent, value: number | null | undefined, target: number): number {
  if (value == null) return 0;
  if (e.kind === 'reps') return Math.max(0, Math.min(1, value / target));
  const worst = e.min * 2;
  return Math.max(0, Math.min(1, (worst - value) / (worst - target)));
}

// ---------- Träningsmål ----------

/** Antal reps per set: andel av ditt senaste max, eller av minimikravet om du inte testat. */
export function repsTarget(e: TestEvent, latest: number | null | undefined, pct: number): number {
  const base = latest && latest > 0 ? latest : e.min * 0.6;
  return Math.max(1, Math.round(base * pct));
}

/** Måltempo i sekunder per km (löpning) eller per 100 m (simning). */
export function paceTarget(e: TestEvent, latest: number | null | undefined, factor: number): number | null {
  if (!e.distance) return null;
  const time = latest && latest > 0 ? latest : e.min;
  const perMeter = (time / e.distance) * factor;
  return e.id === 'swim' ? perMeter * 100 : perMeter * 1000;
}

export function describeItem(
  c: Challenge,
  item: WorkoutItem,
  latest: Record<string, number | null>,
): { title: string; detail: string } {
  if (item.kind === 'text') return { title: item.title, detail: item.detail };
  const e = c.events.find((x) => x.id === item.event)!;
  if (item.kind === 'reps') {
    const reps = repsTarget(e, latest[e.id], item.pct);
    return { title: `${e.name}: ${item.sets} × ${reps}`, detail: item.note ?? '' };
  }
  const pace = paceTarget(e, latest[e.id], item.factor);
  const unit = e.id === 'swim' ? '/100 m' : '/km';
  return { title: item.title, detail: `${item.detail} Måltempo ${formatTime(pace ?? 0)} ${unit}.` };
}

export function formatTime(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function formatResult(e: TestEvent, v: number | null | undefined): string {
  if (v == null) return '–';
  return e.kind === 'time' ? formatTime(v) : String(v);
}

/** "12:30", "12.30" eller "750" (sekunder) -> sekunder. */
export function parseTime(t: string): number | null {
  const s = t.trim().replace('.', ':').replace(',', ':');
  if (!s) return null;
  if (s.includes(':')) {
    const [m, sec] = s.split(':');
    const mm = parseInt(m, 10);
    const ss = parseInt(sec || '0', 10);
    if (!Number.isFinite(mm) || !Number.isFinite(ss) || ss >= 60) return null;
    return mm * 60 + ss;
  }
  const n = parseInt(s, 10);
  return Number.isFinite(n) ? n : null;
}
