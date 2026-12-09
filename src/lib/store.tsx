import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { loadActiveSplit, loadSessions, saveActiveSplit, saveSessions } from './storage';
import { LoggedSet, Session } from './types';

type Store = {
  ready: boolean;
  sessions: Session[]; // nyast först
  activeSplitId: string | null;
  setActiveSplit: (id: string) => void;
  addSession: (s: Session) => void;
  deleteSession: (id: string) => void;
};

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [activeSplitId, setActiveSplitId] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([loadSessions(), loadActiveSplit()]).then(([s, a]) => {
      setSessions(s);
      setActiveSplitId(a);
      setReady(true);
    });
  }, []);

  const setActiveSplit = useCallback((id: string) => {
    setActiveSplitId(id);
    saveActiveSplit(id);
  }, []);

  const addSession = useCallback((s: Session) => {
    setSessions((prev) => {
      const next = [s, ...prev];
      saveSessions(next);
      return next;
    });
  }, []);

  const deleteSession = useCallback((id: string) => {
    setSessions((prev) => {
      const next = prev.filter((s) => s.id !== id);
      saveSessions(next);
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({ ready, sessions, activeSplitId, setActiveSplit, addSession, deleteSession }),
    [ready, sessions, activeSplitId, setActiveSplit, addSession, deleteSession],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore måste användas inom StoreProvider');
  return ctx;
}

/** Senast loggade set för en övning (för att förifylla och visa "förra gången"). */
export function lastSetsFor(sessions: Session[], exerciseId: string): LoggedSet[] | null {
  for (const s of sessions) {
    const e = s.exercises.find((x) => x.exerciseId === exerciseId);
    const done = e?.sets.filter((x) => x.done);
    if (done && done.length > 0) return done;
  }
  return null;
}

/** Nästa pass i splitten, baserat på senaste passet med samma split. */
export function nextDayIndex(sessions: Session[], splitId: string, dayCount: number): number {
  const last = sessions.find((s) => s.splitId === splitId);
  if (!last) return 0;
  return (last.dayIndex + 1) % dayCount;
}

/** Uppskattat 1RM (Epley). */
export function estimated1RM(weight: number, reps: number): number {
  if (reps <= 0 || weight <= 0) return 0;
  if (reps === 1) return weight;
  return weight * (1 + reps / 30);
}

export function sessionVolume(s: Session): number {
  return s.exercises.reduce(
    (sum, e) => sum + e.sets.filter((x) => x.done).reduce((a, x) => a + x.weight * x.reps, 0),
    0,
  );
}
