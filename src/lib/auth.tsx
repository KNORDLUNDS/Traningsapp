import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { ReactNode, createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { AuthError, AuthUser, CodePurpose, Session, authBackend } from './authApi';
import { markGoalsPending } from './goalsStorage';
import { connectAuth } from './supabase';

/**
 * Håller koll på vem som är inloggad.
 *
 * Sessionen sparas så att man förblir inloggad när appen startas om. Förnyelsenyckeln
 * (refresh token) ligger i telefonens säkra lagring (Keychain/Keystore), resten i AsyncStorage.
 */

const KEY_SESSION = 'traningsapp/auth-session/v1';
const KEY_REFRESH = 'traningsapp-auth-refresh';

const secure = {
  get: (k: string) => (Platform.OS === 'web' ? AsyncStorage.getItem(k) : SecureStore.getItemAsync(k)),
  set: (k: string, v: string) => (Platform.OS === 'web' ? AsyncStorage.setItem(k, v) : SecureStore.setItemAsync(k, v)),
  remove: (k: string) => (Platform.OS === 'web' ? AsyncStorage.removeItem(k) : SecureStore.deleteItemAsync(k)),
};

async function persist(s: Session | null) {
  if (!s) {
    await Promise.all([AsyncStorage.removeItem(KEY_SESSION), secure.remove(KEY_REFRESH)]);
    return;
  }
  const { refreshToken, ...rest } = s;
  await Promise.all([AsyncStorage.setItem(KEY_SESSION, JSON.stringify(rest)), secure.set(KEY_REFRESH, refreshToken)]);
}

async function restore(): Promise<Session | null> {
  const [raw, refreshToken] = await Promise.all([AsyncStorage.getItem(KEY_SESSION), secure.get(KEY_REFRESH)]);
  if (!raw || !refreshToken) return null;
  try {
    return { ...(JSON.parse(raw) as Omit<Session, 'refreshToken'>), refreshToken };
  } catch {
    return null;
  }
}

type AuthContextValue = {
  ready: boolean;
  user: AuthUser | null;
  /** Skapar kontot. Returnerar true om en kod har skickats och måste anges. */
  signUp: (email: string, password: string, name: string) => Promise<boolean>;
  signIn: (email: string, password: string) => Promise<void>;
  /** Bekräftar ett nytt konto (loggar in) eller en återställning (sparas tills nytt lösenord är valt). */
  verifyCode: (email: string, code: string, purpose: CodePurpose) => Promise<void>;
  resendCode: (email: string, purpose: CodePurpose) => Promise<void>;
  requestPasswordReset: (email: string) => Promise<void>;
  /** Väljer nytt lösenord efter "Glömt lösenord" och loggar in. */
  finishPasswordReset: (password: string) => Promise<void>;
  hasPendingReset: boolean;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [session, setSessionState] = useState<Session | null>(null);
  const [pendingReset, setPendingReset] = useState<Session | null>(null);
  const sessionRef = useRef<Session | null>(null);
  const refreshing = useRef<Promise<Session | null> | null>(null);

  const setSession = useCallback(async (s: Session | null) => {
    sessionRef.current = s;
    setSessionState(s);
    await persist(s);
  }, []);

  /** Förnyar sessionen om den håller på att gå ut. Utan nät behålls den gamla. */
  const fresh = useCallback(async (): Promise<Session | null> => {
    const s = sessionRef.current;
    if (!s) return null;
    if (s.expiresAt - 60 > Date.now() / 1000) return s;
    if (!refreshing.current) {
      refreshing.current = authBackend
        .refresh(s)
        .then(async (next) => {
          await setSession(next);
          return next;
        })
        .catch(async (e) => {
          if (e instanceof AuthError && e.kind === 'invalid_session') {
            await setSession(null);
            return null;
          }
          return s;
        })
        .finally(() => {
          refreshing.current = null;
        });
    }
    return refreshing.current;
  }, [setSession]);

  useEffect(() => {
    restore().then((s) => {
      sessionRef.current = s;
      setSessionState(s);
      setReady(true);
      if (s) fresh();
    });
  }, [fresh]);

  // Låt forum- och profildelen (src/lib/supabase.ts) använda den inloggades token.
  // Kopplas direkt vid första renderingen så att det är klart innan skärmarna hämtar något.
  const connected = useRef(false);
  if (!connected.current) {
    connected.current = true;
    connectAuth({
      accessToken: async () => {
        const s = await fresh();
        return s && !s.accessToken.startsWith('local-') ? s.accessToken : null;
      },
      user: () => (sessionRef.current ? { id: sessionRef.current.user.id, name: sessionRef.current.user.name } : null),
    });
  }

  const value = useMemo<AuthContextValue>(
    () => ({
      ready,
      user: session?.user ?? null,
      hasPendingReset: pendingReset !== null,
      async signUp(email, password, name) {
        const s = await authBackend.signUp(email, password, name);
        if (s) {
          await markGoalsPending(s.user.id);
          await setSession(s);
        }
        return s === null;
      },
      async signIn(email, password) {
        await setSession(await authBackend.signIn(email, password));
      },
      async verifyCode(email, code, purpose) {
        const s = await authBackend.verify(email, code, purpose);
        if (purpose === 'recovery') setPendingReset(s);
        else {
          // Nytt konto: frågorna om träningsmål visas innan resten av appen.
          await markGoalsPending(s.user.id);
          await setSession(s);
        }
      },
      resendCode: (email, purpose) => authBackend.resend(email, purpose),
      requestPasswordReset: (email) => authBackend.requestReset(email),
      async finishPasswordReset(password) {
        if (!pendingReset) throw new AuthError('Börja om från "Glömt lösenordet?".');
        await authBackend.setPassword(pendingReset, password);
        const s = pendingReset;
        setPendingReset(null);
        await setSession(s);
      },
      async signOut() {
        const s = sessionRef.current;
        await setSession(null);
        if (s) await authBackend.signOut(s);
      },
      async deleteAccount() {
        const s = await fresh();
        if (!s) return;
        await authBackend.deleteAccount(s);
        await setSession(null);
      },
    }),
    [ready, session, pendingReset, setSession, fresh],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth måste användas inuti AuthProvider');
  return ctx;
}
