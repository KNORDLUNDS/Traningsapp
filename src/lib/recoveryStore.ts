import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

/**
 * Lagring för Recovery: vilka rehabprogram du kör, vilken fas du är i och
 * loggade pass med smärtskattning (0–10) före och efter.
 */

export type RehabLog = {
  id: string;
  programId: string;
  phase: number;
  date: string;
  /** Smärta 0–10 före passet. */
  painBefore: number | null;
  /** Smärta 0–10 efter passet. */
  painAfter: number | null;
  done: number;
  total: number;
};

export type ActiveRehab = {
  programId: string;
  phase: number;
  startedAt: string;
};

type State = {
  ready: boolean;
  logs: RehabLog[];
  active: Record<string, ActiveRehab>;
};

const KEY_LOGS = 'traningsapp/rehab-logs/v1';
const KEY_ACTIVE = 'traningsapp/rehab-active/v1';

let state: State = { ready: false, logs: [], active: {} };
const listeners = new Set<() => void>();

function set(next: Partial<State>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

let loading: Promise<void> | null = null;
function ensureLoaded() {
  if (loading) return loading;
  loading = (async () => {
    const [rawL, rawA] = await Promise.all([AsyncStorage.getItem(KEY_LOGS), AsyncStorage.getItem(KEY_ACTIVE)]);
    let logs: RehabLog[] = [];
    let active: Record<string, ActiveRehab> = {};
    try {
      if (rawL) logs = JSON.parse(rawL);
    } catch {}
    try {
      if (rawA) active = JSON.parse(rawA);
    } catch {}
    set({ ready: true, logs, active });
  })();
  return loading;
}

function subscribe(l: () => void) {
  listeners.add(l);
  ensureLoaded();
  return () => listeners.delete(l);
}

export function useRecoveryStore(): State {
  return useSyncExternalStore(subscribe, () => state, () => state);
}

async function saveActive(active: Record<string, ActiveRehab>) {
  set({ active });
  await AsyncStorage.setItem(KEY_ACTIVE, JSON.stringify(active));
}

/** Startar ett program (eller byter fas i ett som redan är igång). */
export async function setRehabPhase(programId: string, phase: number) {
  await ensureLoaded();
  const prev = state.active[programId];
  await saveActive({
    ...state.active,
    [programId]: { programId, phase, startedAt: prev?.startedAt ?? new Date().toISOString() },
  });
}

export async function stopRehab(programId: string) {
  await ensureLoaded();
  const active = { ...state.active };
  delete active[programId];
  await saveActive(active);
}

export async function addRehabLog(log: Omit<RehabLog, 'id' | 'date'>) {
  await ensureLoaded();
  const entry: RehabLog = { ...log, id: `${Date.now()}`, date: new Date().toISOString() };
  const logs = [entry, ...state.logs];
  set({ logs });
  await AsyncStorage.setItem(KEY_LOGS, JSON.stringify(logs));
  // Att logga ett pass startar programmet om det inte redan är igång.
  if (!state.active[log.programId]) await setRehabPhase(log.programId, log.phase);
}

export async function deleteRehabLog(id: string) {
  await ensureLoaded();
  const logs = state.logs.filter((l) => l.id !== id);
  set({ logs });
  await AsyncStorage.setItem(KEY_LOGS, JSON.stringify(logs));
}

export function logsFor(logs: RehabLog[], programId: string): RehabLog[] {
  return logs.filter((l) => l.programId === programId);
}

/** Senaste kända smärtnivå (efter passet i första hand). */
export function latestPain(logs: RehabLog[]): number | null {
  for (const l of logs) {
    if (l.painAfter != null) return l.painAfter;
    if (l.painBefore != null) return l.painBefore;
  }
  return null;
}

/** Hur många pass de senaste 7 dagarna. */
export function sessionsLast7Days(logs: RehabLog[]): number {
  const since = Date.now() - 7 * 24 * 3600 * 1000;
  return logs.filter((l) => new Date(l.date).getTime() >= since).length;
}

export function painColor(p: number | null, colors: { success: string; danger: string; muted: string }): string {
  if (p == null) return colors.muted;
  if (p <= 3) return colors.success;
  if (p <= 5) return '#e0b33a';
  return colors.danger;
}
