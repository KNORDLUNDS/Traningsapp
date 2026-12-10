import AsyncStorage from '@react-native-async-storage/async-storage';
import { ReactNode, createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './auth';
import { rest, supabaseOnline } from './supabase';

/**
 * Premium (99 kr/månad): vem som har tillgång till utmaningar, kost och recovery.
 *
 * Sanningen ligger i tabellen public.subscriptions (supabase/premium.sql). Den kan bara skrivas av
 * servern, när App Store/Google Play meddelar att någon har betalt (se README, "Premium").
 *
 * Så länge riktig betalning inte är påkopplad (billingTestMode) kan man starta och avsluta Premium
 * gratis i appen för att testa. Testprenumerationen sparas bara i telefonen, per konto.
 */

/** Slås av när köp via App Store/Google Play är inkopplade. */
export const billingTestMode = true;

export type PremiumStatus = {
  active: boolean;
  /** Var prenumerationen kommer ifrån. */
  source: 'test' | 'store' | null;
  /** När nuvarande betalda period tar slut (ISO). */
  periodEnd: string | null;
  /** false om den är uppsagd och slutar vid periodEnd. */
  willRenew: boolean;
};

const FREE: PremiumStatus = { active: false, source: null, periodEnd: null, willRenew: false };

type SubscriptionRow = { status: string; current_period_end: string; will_renew: boolean };

async function loadServerStatus(): Promise<PremiumStatus | null> {
  if (!supabaseOnline) return null;
  // Raden syns bara för den som äger den (row level security).
  const rows = await rest<SubscriptionRow[]>('subscriptions?select=status,current_period_end,will_renew&limit=1');
  const row = rows?.[0];
  if (!row) return null;
  const active = row.status !== 'expired' && new Date(row.current_period_end).getTime() > Date.now();
  return active ? { active, source: 'store', periodEnd: row.current_period_end, willRenew: row.will_renew } : null;
}

const testKey = (userId: string) => `traningsapp/premium-test/v1/${userId}`;

async function loadTestStatus(userId: string): Promise<PremiumStatus | null> {
  if (!billingTestMode) return null;
  const raw = await AsyncStorage.getItem(testKey(userId));
  if (!raw) return null;
  try {
    const s = JSON.parse(raw) as PremiumStatus;
    if (!s.periodEnd) return null;
    let end = new Date(s.periodEnd);
    // Testprenumerationen "förnyas" automatiskt varje månad tills den sägs upp.
    while (s.willRenew && end.getTime() <= Date.now()) end = addMonth(end);
    if (end.getTime() <= Date.now()) return null;
    return { ...s, active: true, source: 'test', periodEnd: end.toISOString() };
  } catch {
    return null;
  }
}

function addMonth(d: Date): Date {
  const next = new Date(d);
  next.setMonth(next.getMonth() + 1);
  return next;
}

type PremiumContextValue = PremiumStatus & {
  ready: boolean;
  /** Startar Premium. I testläge direkt och gratis. */
  subscribe: () => Promise<void>;
  /** Säger upp (testläge). Premium gäller perioden ut. */
  cancel: () => Promise<void>;
  /** Startar en uppsagd testprenumeration igen. */
  resume: () => Promise<void>;
  /** Hämtar status igen, t.ex. efter ett köp. */
  refresh: () => Promise<void>;
};

const PremiumContext = createContext<PremiumContextValue | null>(null);

export function PremiumProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState<PremiumStatus>(FREE);

  const refresh = useCallback(async () => {
    if (!userId) {
      setStatus(FREE);
      setReady(true);
      return;
    }
    let next: PremiumStatus | null = null;
    try {
      next = await loadServerStatus();
    } catch {
      // Utan nät (eller innan premium.sql är körd): behåll det vi visste senast,
      // så att den som har betalt inte låses ute. Testprenumerationen kollas ändå nedan.
      const test = await loadTestStatus(userId);
      setStatus((prev) => test ?? (prev.source === 'store' ? prev : FREE));
      setReady(true);
      return;
    }
    next = next ?? (await loadTestStatus(userId));
    setStatus(next ?? FREE);
    setReady(true);
  }, [userId]);

  useEffect(() => {
    setReady(false);
    setStatus(FREE);
    refresh();
  }, [refresh]);

  const saveTest = useCallback(
    async (s: PremiumStatus) => {
      if (!userId) return;
      await AsyncStorage.setItem(testKey(userId), JSON.stringify(s));
      await refresh();
    },
    [userId, refresh],
  );

  const value = useMemo<PremiumContextValue>(
    () => ({
      ...status,
      ready,
      refresh,
      async subscribe() {
        if (!billingTestMode) throw new Error('Köp via App Store/Google Play är inte inkopplat än.');
        await saveTest({ active: true, source: 'test', periodEnd: addMonth(new Date()).toISOString(), willRenew: true });
      },
      async cancel() {
        if (status.source !== 'test') return;
        await saveTest({ ...status, willRenew: false });
      },
      async resume() {
        if (status.source !== 'test') return;
        await saveTest({ ...status, willRenew: true });
      },
    }),
    [status, ready, refresh, saveTest],
  );

  return <PremiumContext.Provider value={value}>{children}</PremiumContext.Provider>;
}

export function usePremium(): PremiumContextValue {
  const ctx = useContext(PremiumContext);
  if (!ctx) throw new Error('usePremium måste användas inuti PremiumProvider');
  return ctx;
}
