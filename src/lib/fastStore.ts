import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState, useSyncExternalStore } from 'react';

/** Lagring för fasta: pågående fasta och historik. */

export type ActiveFast = { protocolId: string; targetHours: number; startedAt: string };
export type FastLog = ActiveFast & { id: string; endedAt: string };

type State = { ready: boolean; active: ActiveFast | null; history: FastLog[] };

const KEY = 'traningsapp/fasta/v1';

let state: State = { ready: false, active: null, history: [] };
const listeners = new Set<() => void>();

function set(next: Partial<State>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

let loading: Promise<void> | null = null;
function ensureLoaded() {
  if (loading) return loading;
  loading = (async () => {
    const raw = await AsyncStorage.getItem(KEY);
    let saved: Partial<State> = {};
    try {
      if (raw) saved = JSON.parse(raw);
    } catch {}
    set({ ready: true, active: saved.active ?? null, history: saved.history ?? [] });
  })();
  return loading;
}

async function persist(next: Partial<State>) {
  await ensureLoaded();
  set(next);
  await AsyncStorage.setItem(KEY, JSON.stringify({ active: state.active, history: state.history.slice(0, 200) }));
}

function subscribe(l: () => void) {
  listeners.add(l);
  ensureLoaded();
  return () => listeners.delete(l);
}

export function useFastStore(): State {
  return useSyncExternalStore(subscribe, () => state, () => state);
}

/** Startar en fasta. `hoursAgo` om du började fasta tidigare (t.ex. efter middagen). */
export function startFast(protocolId: string, targetHours: number, hoursAgo = 0) {
  const startedAt = new Date(Date.now() - hoursAgo * 3600 * 1000).toISOString();
  return persist({ active: { protocolId, targetHours, startedAt } });
}

/** Avslutar fastan och sparar den i historiken (om den varade minst 30 min). */
export function endFast() {
  const a = state.active;
  if (!a) return;
  const endedAt = new Date().toISOString();
  const long = Date.now() - new Date(a.startedAt).getTime() >= 30 * 60 * 1000;
  const history = long ? [{ ...a, id: `${Date.now()}`, endedAt }, ...state.history] : state.history;
  return persist({ active: null, history });
}

export function deleteFast(id: string) {
  return persist({ history: state.history.filter((h) => h.id !== id) });
}

export function fastHours(f: { startedAt: string; endedAt?: string }, now = Date.now()): number {
  const end = f.endedAt ? new Date(f.endedAt).getTime() : now;
  return Math.max(0, (end - new Date(f.startedAt).getTime()) / 3600000);
}

export function reachedGoal(f: FastLog): boolean {
  return fastHours(f) >= f.targetHours;
}

/** Klockan som tickar en gång i sekunden, för timern. */
export function useNow(intervalMs = 1000): number {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(t);
  }, [intervalMs]);
  return now;
}

export function formatHms(hours: number): string {
  const total = Math.max(0, Math.floor(hours * 3600));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function formatHours(hours: number): string {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  if (m === 60) return `${h + 1} h`;
  return m ? `${h} h ${m} min` : `${h} h`;
}
