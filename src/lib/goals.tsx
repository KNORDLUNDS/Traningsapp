import AsyncStorage from '@react-native-async-storage/async-storage';
import { ReactNode, createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Goals, goalHeadline } from '../data/goals';
import { useAuth } from './auth';
import { KEY_GOALS, KEY_GOALS_PENDING as KEY_PENDING } from './goalsStorage';
import { loadMyProfile, saveMyProfile } from './profileApi';

/**
 * Träningsmålen från frågorna efter att man skapat ett konto.
 *
 * Sparas i telefonen per konto. Ett nytt konto markeras med "frågor kvar" (markGoalsPending)
 * innan det loggas in, och då visas frågorna innan resten av appen. Konton som fanns innan
 * frågorna kom får inga frågor, men kan fylla i dem under "Mina mål" på startsidan.
 */


type State = { userId: string | null; goals: Goals | null; pending: boolean };

type GoalsContextValue = {
  /** false medan målen för den inloggade läses in. */
  ready: boolean;
  goals: Goals | null;
  /** Nytt konto som inte svarat på frågorna än. */
  needsGoals: boolean;
  saveGoals: (g: Goals) => Promise<void>;
  /** Hoppa över frågorna. De går att fylla i senare. */
  skip: () => Promise<void>;
};

const GoalsContext = createContext<GoalsContextValue | null>(null);

export function GoalsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const [state, setState] = useState<State>({ userId: null, goals: null, pending: false });

  useEffect(() => {
    if (!userId) {
      setState({ userId: null, goals: null, pending: false });
      return;
    }
    let alive = true;
    Promise.all([AsyncStorage.getItem(KEY_GOALS + userId), AsyncStorage.getItem(KEY_PENDING + userId)]).then(([raw, pending]) => {
      if (!alive) return;
      let goals: Goals | null = null;
      try {
        goals = raw ? (JSON.parse(raw) as Goals) : null;
      } catch {}
      setState({ userId, goals, pending: pending === '1' && !goals });
    });
    return () => {
      alive = false;
    };
  }, [userId]);

  const saveGoals = useCallback(
    async (g: Goals) => {
      if (!userId) return;
      await AsyncStorage.setItem(KEY_GOALS + userId, JSON.stringify(g));
      await AsyncStorage.removeItem(KEY_PENDING + userId);
      setState({ userId, goals: g, pending: false });
      // Finns en profil i Min träning uppdateras "Mitt mål just nu" och träningsformerna där också.
      try {
        const p = await loadMyProfile();
        if (p) await saveMyProfile({ ...p, goal: goalHeadline(g), sports: g.sports });
      } catch {
        // Servern nåddes inte. Målen är sparade i telefonen ändå.
      }
    },
    [userId],
  );

  const skip = useCallback(async () => {
    if (!userId) return;
    await AsyncStorage.removeItem(KEY_PENDING + userId);
    setState((s) => ({ ...s, pending: false }));
  }, [userId]);

  const value = useMemo<GoalsContextValue>(
    () => ({
      ready: userId === null || state.userId === userId,
      goals: state.userId === userId ? state.goals : null,
      needsGoals: state.userId === userId && state.pending,
      saveGoals,
      skip,
    }),
    [state, userId, saveGoals, skip],
  );

  return <GoalsContext.Provider value={value}>{children}</GoalsContext.Provider>;
}

export function useGoals(): GoalsContextValue {
  const ctx = useContext(GoalsContext);
  if (!ctx) throw new Error('useGoals måste användas inuti GoalsProvider');
  return ctx;
}
