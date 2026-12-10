import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import { SUPABASE_URL, baseHeaders, supabaseOnline } from './supabase';

/**
 * Inloggning med mejl och lösenord.
 *
 * Med Supabase kopplat används Supabase Auth (se README): vid registrering skickas
 * en kod med mejl som bekräftar att adressen är din.
 *
 * Utan Supabase körs ett testläge där kontona bara finns i den här telefonen
 * och koden visas direkt på skärmen i stället för att skickas.
 */

/** signup = bekräfta nytt konto, recovery = glömt lösenord. */
export type CodePurpose = 'signup' | 'recovery';

export type AuthUser = { id: string; email: string; name: string };

export type Session = {
  accessToken: string;
  refreshToken: string;
  /** Sekunder sedan 1970. */
  expiresAt: number;
  user: AuthUser;
};

export const PASSWORD_MIN = 8;
export const authTestMode = !supabaseOnline;

export class AuthError extends Error {
  constructor(
    message: string,
    /** not_confirmed: kontot finns men är inte bekräftat. network: servern gick inte att nå. invalid_session: logga in igen. */
    public kind: 'not_confirmed' | 'network' | 'invalid_session' | 'other' = 'other',
  ) {
    super(message);
  }
}

// ---------- Kontroll av det användaren skriver ----------

export function normalizeEmail(raw: string): string | null {
  const email = raw.trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? email : null;
}

export function passwordProblem(password: string): string | null {
  if (password.length < PASSWORD_MIN) return `Lösenordet måste ha minst ${PASSWORD_MIN} tecken.`;
  if (!/[A-Za-zÅÄÖåäö]/.test(password) || !/\d/.test(password)) return 'Använd både bokstäver och siffror i lösenordet.';
  return null;
}

// ---------- Supabase Auth ----------

type ApiSession = {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  expires_at?: number;
  user: ApiUser;
};
type ApiUser = {
  id: string;
  email?: string | null;
  user_metadata?: { name?: string };
  identities?: unknown[];
};

const MESSAGES: Record<string, string> = {
  invalid_credentials: 'Fel mejladress eller lösenord. Kontrollera och försök igen.',
  user_already_exists: 'Det finns redan ett konto. Logga in i stället.',
  email_exists: 'Det finns redan ett konto med den mejladressen. Logga in i stället.',
  weak_password: 'Lösenordet är för lätt att gissa. Välj ett längre.',
  same_password: 'Det nya lösenordet måste skilja sig från det gamla.',
  otp_expired: 'Koden är fel eller har gått ut. Be om en ny kod.',
  over_request_rate_limit: 'För många försök. Vänta en stund och försök igen.',
  over_email_send_rate_limit: 'Vi har skickat för många mejl till den adressen. Vänta en stund.',
  email_address_invalid: 'Mejladressen går inte att använda.',
  email_provider_disabled: 'Inloggning med mejl är inte påslagen på servern än.',
  signup_disabled: 'Det går inte att skapa nya konton just nu.',
  user_banned: 'Kontot är spärrat.',
  user_not_found: 'Det finns inget konto med de uppgifterna.',
  validation_failed: 'Uppgifterna är inte giltiga. Kontrollera och försök igen.',
};

async function api<T>(path: string, body?: object, opts: { method?: string; token?: string } = {}): Promise<T> {
  const headers = baseHeaders();
  if (opts.token) headers.Authorization = `Bearer ${opts.token}`;
  let res: Response;
  try {
    res = await fetch(`${SUPABASE_URL}/auth/v1/${path}`, {
      method: opts.method ?? 'POST',
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new AuthError('Kunde inte nå servern. Kontrollera nätet och försök igen.', 'network');
  }
  const text = await res.text();
  let json: Record<string, unknown> = {};
  try {
    json = text ? JSON.parse(text) : {};
  } catch {}
  if (res.ok) return json as T;

  const code = String(json.error_code ?? json.error ?? '');
  if (code === 'email_not_confirmed') {
    throw new AuthError('Kontot är inte bekräftat än.', 'not_confirmed');
  }
  if (code === 'refresh_token_not_found' || code === 'refresh_token_already_used' || code === 'session_not_found' || code === 'bad_jwt') {
    throw new AuthError('Du har loggats ut. Logga in igen.', 'invalid_session');
  }
  if (MESSAGES[code]) throw new AuthError(MESSAGES[code]);
  // Äldre servrar skickar bara ett meddelande.
  if (code === 'invalid_grant' || (res.status === 400 && path.startsWith('token?grant_type=password'))) {
    throw new AuthError(MESSAGES.invalid_credentials);
  }
  if (res.status === 429) throw new AuthError(MESSAGES.over_request_rate_limit);
  if (res.status >= 500) throw new AuthError('Något gick fel på servern. Försök igen om en stund.', 'network');
  throw new AuthError('Något gick fel. Försök igen.');
}

function toUser(u: ApiUser): AuthUser {
  return {
    id: u.id,
    email: u.email ?? '',
    name: u.user_metadata?.name ?? '',
  };
}

function toSession(s: ApiSession): Session {
  return {
    accessToken: s.access_token,
    refreshToken: s.refresh_token,
    expiresAt: s.expires_at ?? Math.floor(Date.now() / 1000) + s.expires_in,
    user: toUser(s.user),
  };
}

const remote = {
  async signUp(email: string, password: string, name: string): Promise<Session | null> {
    const res = await api<Partial<ApiSession> & ApiUser>('signup', { email, password, data: { name } });
    if (res.access_token) return toSession(res as ApiSession);
    // Finns adressen redan och är bekräftad svarar servern med en tom användare (för att inte avslöja vem som har konto).
    if (Array.isArray(res.identities) && res.identities.length === 0) throw new AuthError(MESSAGES.email_exists);
    return null;
  },
  async verify(email: string, code: string, purpose: CodePurpose): Promise<Session> {
    return toSession(await api<ApiSession>('verify', { email, token: code, type: purpose === 'signup' ? 'email' : 'recovery' }));
  },
  async resend(email: string, purpose: CodePurpose) {
    if (purpose === 'recovery') return remote.requestReset(email);
    await api('resend', { email, type: 'signup' });
  },
  async signIn(email: string, password: string): Promise<Session> {
    return toSession(await api<ApiSession>('token?grant_type=password', { email, password }));
  },
  async requestReset(email: string) {
    await api('recover', { email });
  },
  async setPassword(s: Session, password: string) {
    await api('user', { password }, { method: 'PUT', token: s.accessToken });
  },
  async refresh(s: Session): Promise<Session> {
    return toSession(await api<ApiSession>('token?grant_type=refresh_token', { refresh_token: s.refreshToken }));
  },
  async signOut(s: Session) {
    await api('logout', undefined, { token: s.accessToken }).catch(() => {});
  },
  async deleteAccount(s: Session) {
    // Funktionen finns i supabase/profiles.sql och tar bort kontot, profilen och följningar.
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/delete_my_account`, {
      method: 'POST',
      headers: { ...baseHeaders(), Authorization: `Bearer ${s.accessToken}` },
      body: '{}',
    }).catch(() => null);
    if (!res?.ok) throw new AuthError('Kunde inte ta bort kontot. Försök igen.', 'network');
  },
};

// ---------- Testläge (konton bara i den här telefonen) ----------

const KEY_LOCAL_ACCOUNTS = 'traningsapp/auth-local-accounts/v1';
type LocalAccount = { id: string; email: string; name: string; salt: string; hash: string; confirmed: boolean };

/** Koder som "skickats" i testläget. Visas på skärmen eftersom inget mejl går iväg. */
const testCodes = new Map<string, string>();
const codeKey = (email: string, purpose: CodePurpose) => `${purpose}:${email}`;

export function testModeCode(email: string, purpose: CodePurpose): string | null {
  return testCodes.get(codeKey(email, purpose)) ?? null;
}

async function localAccounts(): Promise<LocalAccount[]> {
  try {
    return JSON.parse((await AsyncStorage.getItem(KEY_LOCAL_ACCOUNTS)) ?? '[]') as LocalAccount[];
  } catch {
    return [];
  }
}

async function saveLocalAccounts(list: LocalAccount[]) {
  await AsyncStorage.setItem(KEY_LOCAL_ACCOUNTS, JSON.stringify(list));
}

const hashPassword = (salt: string, password: string) => Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${password}`);
const findLocal = (list: LocalAccount[], email: string) => list.find((a) => a.email === email);

function newCode(email: string, purpose: CodePurpose) {
  const code = String(Math.floor(100000 + Math.random() * 900000));
  testCodes.set(codeKey(email, purpose), code);
}

function localSession(a: LocalAccount): Session {
  return {
    accessToken: `local-${a.id}`,
    refreshToken: `local-${a.id}`,
    expiresAt: Math.floor(Date.now() / 1000) + 365 * 86400,
    user: { id: a.id, email: a.email, name: a.name },
  };
}

const local = {
  async signUp(email: string, password: string, name: string): Promise<Session | null> {
    const list = await localAccounts();
    const existing = findLocal(list, email);
    if (existing?.confirmed) throw new AuthError(MESSAGES.email_exists);
    const salt = Crypto.randomUUID();
    const account: LocalAccount = {
      id: existing?.id ?? Crypto.randomUUID(),
      email,
      name,
      salt,
      hash: await hashPassword(salt, password),
      confirmed: false,
    };
    await saveLocalAccounts([...list.filter((a) => a.id !== account.id), account]);
    newCode(email, 'signup');
    return null;
  },
  async verify(email: string, code: string, purpose: CodePurpose): Promise<Session> {
    const list = await localAccounts();
    const account = findLocal(list, email);
    if (!account || testCodes.get(codeKey(email, purpose)) !== code.trim()) throw new AuthError(MESSAGES.otp_expired);
    testCodes.delete(codeKey(email, purpose));
    account.confirmed = true;
    await saveLocalAccounts(list);
    return localSession(account);
  },
  async resend(email: string, purpose: CodePurpose) {
    if (!findLocal(await localAccounts(), email)) throw new AuthError(MESSAGES.user_not_found);
    newCode(email, purpose);
  },
  async signIn(email: string, password: string): Promise<Session> {
    const account = findLocal(await localAccounts(), email);
    if (!account || (await hashPassword(account.salt, password)) !== account.hash) throw new AuthError(MESSAGES.invalid_credentials);
    if (!account.confirmed) {
      newCode(email, 'signup');
      throw new AuthError('Kontot är inte bekräftat än.', 'not_confirmed');
    }
    return localSession(account);
  },
  async requestReset(email: string) {
    // Precis som servern avslöjar vi inte om kontot finns.
    if (findLocal(await localAccounts(), email)) newCode(email, 'recovery');
  },
  async setPassword(s: Session, password: string) {
    const list = await localAccounts();
    const account = list.find((a) => a.id === s.user.id);
    if (!account) throw new AuthError(MESSAGES.user_not_found);
    account.salt = Crypto.randomUUID();
    account.hash = await hashPassword(account.salt, password);
    await saveLocalAccounts(list);
  },
  async refresh(s: Session): Promise<Session> {
    return s;
  },
  async signOut() {},
  async deleteAccount(s: Session) {
    await saveLocalAccounts((await localAccounts()).filter((a) => a.id !== s.user.id));
  },
};

export const authBackend = supabaseOnline ? remote : local;
