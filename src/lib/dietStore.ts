import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import { BodyProfile, DayType } from './nutrition';

/**
 * Lagring för Kost: dina kroppsuppgifter, vilket kostschema du följer och
 * vilka måltider du har bockat av per dag.
 */

type State = {
  ready: boolean;
  profile: BodyProfile | null;
  activeId: string | null;
  /** Avbockade måltider per datum (YYYY-MM-DD). */
  checks: Record<string, string[]>;
  /** Träningsdag eller vilodag per datum, när du har valt själv. */
  dayTypes: Record<string, DayType>;
};

const KEY = 'traningsapp/kost/v1';

let state: State = { ready: false, profile: null, activeId: null, checks: {}, dayTypes: {} };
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
    set({
      ready: true,
      profile: saved.profile ?? null,
      activeId: saved.activeId ?? null,
      checks: saved.checks ?? {},
      dayTypes: saved.dayTypes ?? {},
    });
  })();
  return loading;
}

async function persist(next: Partial<State>) {
  await ensureLoaded();
  set(next);
  const { profile, activeId, checks, dayTypes } = state;
  // Spara bara de senaste 60 dagarnas bockar.
  const keep = Object.keys(checks).sort().slice(-60);
  const trimmed = Object.fromEntries(keep.map((k) => [k, checks[k]]));
  await AsyncStorage.setItem(KEY, JSON.stringify({ profile, activeId, checks: trimmed, dayTypes }));
}

function subscribe(l: () => void) {
  listeners.add(l);
  ensureLoaded();
  return () => listeners.delete(l);
}

export function useDietStore(): State {
  return useSyncExternalStore(subscribe, () => state, () => state);
}

export function saveProfile(profile: BodyProfile) {
  return persist({ profile });
}

export function setActiveDiet(id: string | null) {
  return persist({ activeId: id });
}

export function toggleMeal(date: string, key: string) {
  const list = state.checks[date] ?? [];
  const next = list.includes(key) ? list.filter((k) => k !== key) : [...list, key];
  return persist({ checks: { ...state.checks, [date]: next } });
}

export function setDayType(date: string, type: DayType) {
  const keep = Object.keys(state.dayTypes).sort().slice(-30);
  const dayTypes = Object.fromEntries(keep.map((k) => [k, state.dayTypes[k]]));
  // Bocka ur måltider när dagtypen byts, eftersom måltiderna blir andra.
  return persist({ dayTypes: { ...dayTypes, [date]: type }, checks: { ...state.checks, [date]: [] } });
}
