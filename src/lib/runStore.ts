import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import { Run, RunSettings } from './runTypes';

/**
 * Lagring för löppass. Egen liten store (ingen Provider behövs) så att
 * löpdelen inte krockar med styrkedelens StoreProvider.
 */

const KEY_RUNS = 'traningsapp/runs/v1';
const KEY_SETTINGS = 'traningsapp/run-settings/v1';

type State = { ready: boolean; runs: Run[]; settings: RunSettings };

let state: State = { ready: false, runs: [], settings: { fiveKPace: 330, voice: true } };
const listeners = new Set<() => void>();

function set(next: Partial<State>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

let loading: Promise<void> | null = null;
function ensureLoaded() {
  if (loading) return loading;
  loading = (async () => {
    const [rawRuns, rawSettings] = await Promise.all([
      AsyncStorage.getItem(KEY_RUNS),
      AsyncStorage.getItem(KEY_SETTINGS),
    ]);
    let runs: Run[] = [];
    let settings = state.settings;
    try {
      if (rawRuns) runs = JSON.parse(rawRuns);
    } catch {}
    try {
      if (rawSettings) settings = { ...settings, ...JSON.parse(rawSettings) };
    } catch {}
    set({ ready: true, runs, settings });
  })();
  return loading;
}

function subscribe(l: () => void) {
  listeners.add(l);
  ensureLoaded();
  return () => listeners.delete(l);
}

export function useRunStore(): State {
  return useSyncExternalStore(subscribe, () => state, () => state);
}

export function getRunState(): State {
  return state;
}

export async function addRun(run: Run) {
  await ensureLoaded();
  const runs = [run, ...state.runs].sort((a, b) => b.startedAt.localeCompare(a.startedAt));
  set({ runs });
  await AsyncStorage.setItem(KEY_RUNS, JSON.stringify(runs));
}

export async function deleteRun(id: string) {
  await ensureLoaded();
  const runs = state.runs.filter((r) => r.id !== id);
  set({ runs });
  await AsyncStorage.setItem(KEY_RUNS, JSON.stringify(runs));
}

export async function updateRunSettings(patch: Partial<RunSettings>) {
  await ensureLoaded();
  const settings = { ...state.settings, ...patch };
  set({ settings });
  await AsyncStorage.setItem(KEY_SETTINGS, JSON.stringify(settings));
}

// ---------- Statistik ----------

export function runsThisWeek(runs: Run[]): Run[] {
  const monday = new Date();
  monday.setHours(0, 0, 0, 0);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  return runs.filter((r) => new Date(r.startedAt) >= monday);
}

/** Kilometer per vecka, de senaste `weeks` veckorna (äldst först). */
export function weeklyKm(runs: Run[], weeks = 8): { label: string; km: number }[] {
  const monday = new Date();
  monday.setHours(0, 0, 0, 0);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  const out: { label: string; km: number }[] = [];
  for (let i = weeks - 1; i >= 0; i--) {
    const start = new Date(monday);
    start.setDate(start.getDate() - i * 7);
    const end = new Date(start);
    end.setDate(end.getDate() + 7);
    const km =
      runs
        .filter((r) => {
          const d = new Date(r.startedAt);
          return d >= start && d < end;
        })
        .reduce((s, r) => s + r.distance, 0) / 1000;
    out.push({ label: `v${isoWeek(start)}`, km });
  }
  return out;
}

function isoWeek(d: Date): number {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return Math.ceil(((t.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

export type Records = {
  fastestKm: { seconds: number; runId: string } | null;
  fastest5k: { seconds: number; runId: string } | null;
  fastest10k: { seconds: number; runId: string } | null;
  longest: { meters: number; runId: string } | null;
};

/** Bästa tider räknas på hela km-splittar (snabbaste N km i följd). */
export function personalRecords(runs: Run[]): Records {
  const rec: Records = { fastestKm: null, fastest5k: null, fastest10k: null, longest: null };
  for (const r of runs) {
    if (!rec.longest || r.distance > rec.longest.meters) rec.longest = { meters: r.distance, runId: r.id };
    const best = (n: number) => bestConsecutive(r.splits, n);
    const b1 = best(1);
    const b5 = best(5);
    const b10 = best(10);
    if (b1 != null && (!rec.fastestKm || b1 < rec.fastestKm.seconds)) rec.fastestKm = { seconds: b1, runId: r.id };
    if (b5 != null && (!rec.fastest5k || b5 < rec.fastest5k.seconds)) rec.fastest5k = { seconds: b5, runId: r.id };
    if (b10 != null && (!rec.fastest10k || b10 < rec.fastest10k.seconds))
      rec.fastest10k = { seconds: b10, runId: r.id };
  }
  return rec;
}

function bestConsecutive(splits: number[], n: number): number | null {
  if (splits.length < n) return null;
  let sum = splits.slice(0, n).reduce((a, b) => a + b, 0);
  let best = sum;
  for (let i = n; i < splits.length; i++) {
    sum += splits[i] - splits[i - n];
    best = Math.min(best, sum);
  }
  return best;
}
