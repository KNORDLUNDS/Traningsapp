import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import { SUPABASE_URL, baseHeaders, supabaseOnline } from './supabase';

/**
 * Inloggning med mejl eller telefonnummer och lösenord.
 *
 * Med Supabase kopplat används Supabase Auth (se README): vid registrering skickas
 * en kod med mejl eller sms som bekräftar att adressen/numret är ditt.
 *
 * Utan Supabase körs ett testläge där kontona bara finns i den här telefonen
 * och koden visas direkt på skärmen i stället för att skickas.
 */

export type ContactKind = 'email' | 'phone';
export type Contact = { kind: ContactKind; value: string };
/** signup = bekräfta nytt konto, recovery = glömt lösenord. */
export type CodePurpose = 'signup' | 'recovery';

export type AuthUser = { id: string; email: string | null; phone: string | null; name: string };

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

/** Svenska nummer (070-123 45 67) blir +46701234567. Andra länder skrivs med +. */
export function normalizePhone(raw: string): string | null {
  let p = raw.replace(/[\s\-().]/g, '');
  if (p.startsWith('00')) p = `+${p.slice(2)}`;
  else if (p.startsWith('0')) p = `+46${p.slice(1)}`;
  else if (/^46\d{8,}$/.test(p)) p = `+${p}`;
  return /^\+[1-9]\d{7,14}$/.test(p) ? p : null;
}

export function normalizeContact(kind: ContactKind, raw: string): Contact | null {
  const value = kind === 'email' ? normalizeEmail(raw) : normalizePhone(raw);
  return value ? { kind, value } : null;
}

/** +46701234567 visas som 070-123 45 67. */
export function formatContact(c: { kind: ContactKind; value: string } | null): string {
  if (!c) return '';
  if (c.kind === 'email') return c.value;
  const m = c.value.match(/^\+46(7\d)(\d{3})(\d{2})(\d{2})$/);
  return m ? `0${m[1]}-${m[2]} ${m[3]} ${m[4]}` : c.value;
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
  phone?: string | null;
  user_metadata?: { name?: string };
  identities?: unknown[];
};

const MESSAGES: Record<string, string> = {
  invalid_credentials: 'Fel inloggningsuppgifter. Kontrollera och försök igen.',
  user_already_exists: 'Det finns redan ett konto. Logga in i stället.',
  email_exists: 'Det finns redan ett konto med den mejladressen. Logga in i stället.',
  phone_exists: 'Det finns redan ett konto med det numret. Logga in i stället.',
  weak_password: 'Lösenordet är för lätt att gissa. Välj ett längre.',
  same_password: 'Det nya lösenordet måste skilja sig från det gamla.',
  otp_expired: 'Koden är fel eller har gått ut. Be om en ny kod.',
  over_request_rate_limit: 'För många försök. Vänta en stund och försök igen.',
  over_email_send_rate_limit: 'Vi har skickat för många mejl till den adressen. Vänta en stund.',
  over_sms_send_rate_limit: 'Vi har skickat för många sms till numret. Vänta en stund.',
  sms_send_failed: 'Kunde inte skicka sms. Kontrollera numret och försök igen.',
  email_address_invalid: 'Mejladressen går inte att använda.',
  phone_provider_disabled: 'Inloggning med telefonnummer är inte påslagen på servern än.',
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
  if (code === 'email_not_confirmed' || code === 'phone_not_confirmed') {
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

const contactBody = (c: Contact) => (c.kind === 'email' ? { email: c.value } : { phone: c.value });

function toUser(u: ApiUser): AuthUser {
  return {
    id: u.id,
    email: u.email || null,
    phone: u.phone ? (u.phone.startsWith('+') ? u.phone : `+${u.phone}`) : null,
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
  async signUp(c: Contact, password: string, name: string): Promise<Session | null> {
    const res = await api<Partial<ApiSession> & ApiUser>('signup', { ...contactBody(c), password, data: { name } });
    if (res.access_token) return toSession(res as ApiSession);
    // Finns adressen redan och är bekräftad svarar servern med en tom användare (för att inte avslöja vem som har konto).
    if (Array.isArray(res.identities) && res.identities.length === 0) {
      throw new AuthError(c.kind === 'email' ? MESSAGES.email_exists : MESSAGES.phone_exists);
    }
    return null;
  },
  async verify(c: Contact, code: string, purpose: CodePurpose): Promise<Session> {
    const type = c.kind === 'phone' ? 'sms' : purpose === 'signup' ? 'email' : 'recovery';
    return toSession(await api<ApiSession>('verify', { ...contactBody(c), token: code, type }));
  },
  async resend(c: Contact, purpose: CodePurpose) {
    if (purpose === 'recovery') return remote.requestReset(c);
    await api('resend', { ...contactBody(c), type: c.kind === 'phone' ? 'sms' : 'signup' });
  },
  async signIn(c: Contact, password: string): Promise<Session> {
    return toSession(await api<ApiSession>('token?grant_type=password', { ...contactBody(c), password }));
  },
  async requestReset(c: Contact) {
    if (c.kind === 'email') await api('recover', { email: c.value });
    else await api('otp', { phone: c.value, create_user: false });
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
type LocalAccount = { id: string; email: string | null; phone: string | null; name: string; salt: string; hash: string; confirmed: boolean };

/** Koder som "skickats" i testläget. Visas på skärmen eftersom inget mejl eller sms går iväg. */
const testCodes = new Map<string, string>();
const codeKey = (c: Contact, purpose: CodePurpose) => `${purpose}:${c.kind}:${c.value}`;

export function testModeCode(c: Contact, purpose: CodePurpose): string | null {
  return testCodes.get(codeKey(c, purpose)) ?? null;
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
const findLocal = (list: LocalAccount[], c: Contact) => list.find((a) => (c.kind === 'email' ? a.email : a.phone) === c.value);

function newCode(c: Contact, purpose: CodePurpose) {
  const code = String(Math.floor(100000 + Math.random() * 900000));
  testCodes.set(codeKey(c, purpose), code);
}

function localSession(a: LocalAccount): Session {
  return {
    accessToken: `local-${a.id}`,
    refreshToken: `local-${a.id}`,
    expiresAt: Math.floor(Date.now() / 1000) + 365 * 86400,
    user: { id: a.id, email: a.email, phone: a.phone, name: a.name },
  };
}

const local = {
  async signUp(c: Contact, password: string, name: string): Promise<Session | null> {
    const list = await localAccounts();
    const existing = findLocal(list, c);
    if (existing?.confirmed) throw new AuthError(c.kind === 'email' ? MESSAGES.email_exists : MESSAGES.phone_exists);
    const salt = Crypto.randomUUID();
    const account: LocalAccount = {
      id: existing?.id ?? Crypto.randomUUID(),
      email: c.kind === 'email' ? c.value : null,
      phone: c.kind === 'phone' ? c.value : null,
      name,
      salt,
      hash: await hashPassword(salt, password),
      confirmed: false,
    };
    await saveLocalAccounts([...list.filter((a) => a.id !== account.id), account]);
    newCode(c, 'signup');
    return null;
  },
  async verify(c: Contact, code: string, purpose: CodePurpose): Promise<Session> {
    const list = await localAccounts();
    const account = findLocal(list, c);
    if (!account || testCodes.get(codeKey(c, purpose)) !== code.trim()) throw new AuthError(MESSAGES.otp_expired);
    testCodes.delete(codeKey(c, purpose));
    account.confirmed = true;
    await saveLocalAccounts(list);
    return localSession(account);
  },
  async resend(c: Contact, purpose: CodePurpose) {
    if (!findLocal(await localAccounts(), c)) throw new AuthError(MESSAGES.user_not_found);
    newCode(c, purpose);
  },
  async signIn(c: Contact, password: string): Promise<Session> {
    const account = findLocal(await localAccounts(), c);
    if (!account || (await hashPassword(account.salt, password)) !== account.hash) throw new AuthError(MESSAGES.invalid_credentials);
    if (!account.confirmed) {
      newCode(c, 'signup');
      throw new AuthError('Kontot är inte bekräftat än.', 'not_confirmed');
    }
    return localSession(account);
  },
  async requestReset(c: Contact) {
    // Precis som servern avslöjar vi inte om kontot finns.
    if (findLocal(await localAccounts(), c)) newCode(c, 'recovery');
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
