/**
 * Gemensam koppling till Supabase (inloggning, forum och profiler).
 * Sätts med EXPO_PUBLIC_SUPABASE_URL och EXPO_PUBLIC_SUPABASE_KEY, se README.
 */

export const SUPABASE_URL = (process.env.EXPO_PUBLIC_SUPABASE_URL ?? '').replace(/\/$/, '');
export const SUPABASE_KEY = process.env.EXPO_PUBLIC_SUPABASE_KEY ?? '';

export const supabaseOnline = Boolean(SUPABASE_URL && SUPABASE_KEY);

/** Den inloggade användaren som resten av appen behöver känna till. */
export type SignedInUser = { id: string; name: string };

type Bridge = {
  /** Giltig access-token för inloggad användare (förnyas vid behov), annars null. */
  accessToken: () => Promise<string | null>;
  user: () => SignedInUser | null;
};

let bridge: Bridge = { accessToken: async () => null, user: () => null };

/** Kopplas in av AuthProvider (src/lib/auth.tsx). */
export function connectAuth(b: Bridge) {
  bridge = b;
}

/** Vem som är inloggad just nu. */
export function currentUser(): SignedInUser | null {
  return bridge.user();
}

/** Standardhuvuden för Supabase. Äldre "anon"-nycklar är JWT och ska även skickas som Bearer. */
export function baseHeaders(): Record<string, string> {
  const headers: Record<string, string> = { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' };
  if (SUPABASE_KEY.startsWith('eyJ')) headers.Authorization = `Bearer ${SUPABASE_KEY}`;
  return headers;
}

export async function rest<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = baseHeaders();
  // Inloggad: skicka användarens token så att databasen vet vem du är (auth.uid()).
  const token = await bridge.accessToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, { ...init, headers: { ...headers, ...(init?.headers as object) } });
  if (!res.ok) throw new Error(`Servern svarade ${res.status}`);
  const text = await res.text();
  return (text ? JSON.parse(text) : null) as T;
}

/** Anropar en databasfunktion (supabase/*.sql). */
export function rpc<T>(fn: string, args: Record<string, unknown>): Promise<T> {
  return rest<T>(`rpc/${fn}`, { method: 'POST', body: JSON.stringify(args) });
}
