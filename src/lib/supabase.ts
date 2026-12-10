/**
 * Gemensam koppling till Supabase (forum och profiler).
 * Sätts med EXPO_PUBLIC_SUPABASE_URL och EXPO_PUBLIC_SUPABASE_KEY, se README.
 */

export const SUPABASE_URL = (process.env.EXPO_PUBLIC_SUPABASE_URL ?? '').replace(/\/$/, '');
export const SUPABASE_KEY = process.env.EXPO_PUBLIC_SUPABASE_KEY ?? '';

export const supabaseOnline = Boolean(SUPABASE_URL && SUPABASE_KEY);

export async function rest<T>(path: string, init?: RequestInit): Promise<T> {
  const headers: Record<string, string> = { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' };
  // Äldre "anon"-nycklar är JWT och ska även skickas som Bearer. Nya publishable-nycklar ska inte det.
  if (SUPABASE_KEY.startsWith('eyJ')) headers.Authorization = `Bearer ${SUPABASE_KEY}`;
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, { ...init, headers: { ...headers, ...(init?.headers as object) } });
  if (!res.ok) throw new Error(`Servern svarade ${res.status}`);
  const text = await res.text();
  return (text ? JSON.parse(text) : null) as T;
}

/** Anropar en databasfunktion (supabase/profiles.sql). */
export function rpc<T>(fn: string, args: Record<string, unknown>): Promise<T> {
  return rest<T>(`rpc/${fn}`, { method: 'POST', body: JSON.stringify(args) });
}
