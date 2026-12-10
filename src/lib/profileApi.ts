import AsyncStorage from '@react-native-async-storage/async-storage';
import { PROFILE_LIMITS, Profile, ProfileCard, ProfileSummary } from './profileTypes';
import { currentUser, rest, rpc, supabaseOnline } from './supabase';

/**
 * Datalager för "Min träning".
 *
 * Din profil sparas alltid i telefonen. Med Supabase kopplat (samma databas som
 * forumet, se supabase/profiles.sql) skickas den även till servern:
 * - Offentlig: namn, om mig, mål, träningsformer och sammanfattningen syns för alla och andra kan följa dig.
 * - Privat: bara ditt namn och ett id finns på servern (för att du ska kunna följa andra).
 *   Servern visar inte privata profiler för någon, och sammanfattningen lämnar aldrig telefonen.
 *
 * Profilen hör till ditt konto (src/lib/auth.tsx). Profilens id är kontots id, och servern
 * kontrollerar med inloggningen (auth.uid()) att bara du kan ändra den eller följa någon i ditt namn.
 */

export const profileOnline = supabaseOnline;

// Profilen sparas per konto, så att flera konton i samma telefon inte blandas ihop.
const KEY_ME_PREFIX = 'traningsapp/profile/v2/';
// Från tiden innan inloggning: profilen hörde till telefonen.
const KEY_ME_OLD = 'traningsapp/profile/v1';
const KEY_IDENTITY_OLD = 'traningsapp/profile-identity/v1';

type Identity = { id: string };

function clean(s: string, max: number): string {
  return s.trim().slice(0, max);
}

function identity(): Identity {
  const user = currentUser();
  if (!user) throw new Error('Du måste vara inloggad');
  return { id: user.id };
}

// ---------- Supabase ----------

type Row = {
  id: string;
  name: string;
  bio: string;
  goal: string;
  sports: string[];
  is_public: boolean;
  summary: ProfileSummary | null;
  updated_at: string;
};

const fromRow = (r: Row): Profile => ({
  id: r.id,
  name: r.name,
  bio: r.bio,
  goal: r.goal,
  sports: r.sports ?? [],
  isPublic: r.is_public,
  summary: r.summary,
  updatedAt: r.updated_at,
});

const COLS = 'id,name,bio,goal,sports,is_public,summary,updated_at';
const inList = (ids: string[]) => `in.(${ids.map(encodeURIComponent).join(',')})`;

async function followerCounts(ids: string[]): Promise<Record<string, number>> {
  if (ids.length === 0) return {};
  const rows = await rest<{ followee_id: string }[]>(`follows?select=followee_id&followee_id=${inList(ids)}&limit=10000`);
  const out: Record<string, number> = {};
  for (const r of rows) out[r.followee_id] = (out[r.followee_id] ?? 0) + 1;
  return out;
}

async function cardsFor(rows: Row[]): Promise<ProfileCard[]> {
  const counts = await followerCounts(rows.map((r) => r.id));
  return rows.map((r) => ({ id: r.id, name: r.name, bio: r.bio, sports: r.sports ?? [], isPublic: r.is_public, followers: counts[r.id] ?? 0 }));
}

const remote = {
  async push(me: Profile) {
    // En privat profil skickar bara namnet. Resten stannar i telefonen.
    await rpc('save_profile', {
      p_name: me.name,
      p_bio: me.isPublic ? me.bio : '',
      p_goal: me.isPublic ? me.goal : '',
      p_sports: me.isPublic ? me.sports : [],
      p_is_public: me.isPublic,
      p_summary: me.isPublic ? me.summary : null,
    });
  },
  async remove(_id: Identity) {
    await rpc('delete_profile', {});
  },
  async get(profileId: string): Promise<Profile | null> {
    const rows = await rest<Row[]>(`profiles?select=${COLS}&id=eq.${encodeURIComponent(profileId)}`);
    return rows[0] ? fromRow(rows[0]) : null;
  },
  async search(query: string): Promise<ProfileCard[]> {
    const q = query.replace(/[*%,().:"\\]/g, ' ').trim();
    const filter = q ? `&name=ilike.${encodeURIComponent(`*${q}*`)}` : '';
    const rows = await rest<Row[]>(`profiles?select=${COLS}&is_public=is.true${filter}&order=updated_at.desc&limit=50`);
    return cardsFor(rows);
  },
  async counts(profileId: string) {
    const p = encodeURIComponent(profileId);
    const [followers, following] = await Promise.all([
      rest<unknown[]>(`follows?select=follower_id&followee_id=eq.${p}&limit=10000`),
      rest<unknown[]>(`follows?select=followee_id&follower_id=eq.${p}&limit=10000`),
    ]);
    return { followers: followers.length, following: following.length };
  },
  async following(profileId: string): Promise<ProfileCard[]> {
    const rows = await rest<{ followee_id: string }[]>(`follows?select=followee_id&follower_id=eq.${encodeURIComponent(profileId)}&limit=1000`);
    if (rows.length === 0) return [];
    return cardsFor(await rest<Row[]>(`profiles?select=${COLS}&id=${inList(rows.map((r) => r.followee_id))}`));
  },
  async followers(profileId: string): Promise<ProfileCard[]> {
    const rows = await rest<{ follower_id: string }[]>(`follows?select=follower_id&followee_id=eq.${encodeURIComponent(profileId)}&limit=1000`);
    if (rows.length === 0) return [];
    // Privata profiler visas inte av servern, de räknas men listas inte.
    return cardsFor(await rest<Row[]>(`profiles?select=${COLS}&id=${inList(rows.map((r) => r.follower_id))}`));
  },
  async isFollowing(me: string, other: string): Promise<boolean> {
    const rows = await rest<unknown[]>(`follows?select=followee_id&follower_id=eq.${encodeURIComponent(me)}&followee_id=eq.${encodeURIComponent(other)}`);
    return rows.length > 0;
  },
  async setFollow(id: Identity, other: string, follow: boolean) {
    await rpc('set_follow', { p_followee: other, p_follow: follow });
  },
};

// ---------- Lokalt testläge (bara den här telefonen) ----------

const KEY_LOCAL_FOLLOWS = 'traningsapp/profile-follows/v1';
type Follow = { follower: string; followee: string };

async function localFollows(): Promise<Follow[]> {
  const raw = await AsyncStorage.getItem(KEY_LOCAL_FOLLOWS);
  try {
    return raw ? (JSON.parse(raw) as Follow[]) : exampleFollows();
  } catch {
    return exampleFollows();
  }
}

async function allLocalProfiles(): Promise<Profile[]> {
  const me = await loadMyProfile();
  return [...exampleProfiles(), ...(me ? [me] : [])];
}

function localCards(profiles: Profile[], follows: Follow[]): ProfileCard[] {
  return profiles.map((p) => ({
    id: p.id,
    name: p.name,
    bio: p.bio,
    sports: p.sports,
    isPublic: p.isPublic,
    followers: follows.filter((f) => f.followee === p.id).length,
  }));
}

const local = {
  async push() {},
  async remove(id: Identity) {
    const follows = (await localFollows()).filter((f) => f.follower !== id.id && f.followee !== id.id);
    await AsyncStorage.setItem(KEY_LOCAL_FOLLOWS, JSON.stringify(follows));
  },
  async get(profileId: string) {
    return (await allLocalProfiles()).find((p) => p.id === profileId && p.isPublic) ?? null;
  },
  async search(query: string) {
    const q = query.trim().toLowerCase();
    const list = (await allLocalProfiles()).filter((p) => p.isPublic && (!q || p.name.toLowerCase().includes(q)));
    return localCards(list, await localFollows());
  },
  async counts(profileId: string) {
    const f = await localFollows();
    return { followers: f.filter((x) => x.followee === profileId).length, following: f.filter((x) => x.follower === profileId).length };
  },
  async following(profileId: string) {
    const f = await localFollows();
    const ids = new Set(f.filter((x) => x.follower === profileId).map((x) => x.followee));
    return localCards((await allLocalProfiles()).filter((p) => p.isPublic && ids.has(p.id)), f);
  },
  async followers(profileId: string) {
    const f = await localFollows();
    const ids = new Set(f.filter((x) => x.followee === profileId).map((x) => x.follower));
    return localCards((await allLocalProfiles()).filter((p) => p.isPublic && ids.has(p.id)), f);
  },
  async isFollowing(me: string, other: string) {
    return (await localFollows()).some((f) => f.follower === me && f.followee === other);
  },
  async setFollow(id: Identity, other: string, follow: boolean) {
    const target = await local.get(other);
    if (follow && !target) throw new Error('Profilen är privat');
    let f = (await localFollows()).filter((x) => !(x.follower === id.id && x.followee === other));
    if (follow) f = [...f, { follower: id.id, followee: other }];
    await AsyncStorage.setItem(KEY_LOCAL_FOLLOWS, JSON.stringify(f));
  },
};

const backend = profileOnline ? remote : local;

// ---------- Publikt API ----------

export async function loadMyProfile(): Promise<Profile | null> {
  const user = currentUser();
  if (!user) return null;
  const key = KEY_ME_PREFIX + user.id;
  let raw = await AsyncStorage.getItem(key);
  if (!raw) raw = await adoptOldProfile(user.id, key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Profile;
  } catch {
    return null;
  }
}

/**
 * Fanns en profil i telefonen från innan inloggningen kom tar första kontot som loggar in över den.
 * Den gamla serverprofilen (med telefonens id) kan inte flyttas och skapas på nytt med kontots id nästa gång den sparas.
 */
async function adoptOldProfile(userId: string, key: string): Promise<string | null> {
  const old = await AsyncStorage.getItem(KEY_ME_OLD);
  if (!old) return null;
  try {
    const p = JSON.parse(old) as Profile;
    const raw = JSON.stringify({ ...p, id: userId });
    await AsyncStorage.setItem(key, raw);
    await AsyncStorage.multiRemove([KEY_ME_OLD, KEY_IDENTITY_OLD]);
    return raw;
  } catch {
    return null;
  }
}

/** Sparar din profil i telefonen och, om servern är kopplad, på servern. */
export async function saveMyProfile(input: Omit<Profile, 'id' | 'updatedAt'>): Promise<Profile> {
  const id = identity();
  const me: Profile = {
    id: id.id,
    name: clean(input.name, PROFILE_LIMITS.name),
    bio: clean(input.bio, PROFILE_LIMITS.bio),
    goal: clean(input.goal, PROFILE_LIMITS.goal),
    sports: input.sports,
    isPublic: input.isPublic,
    summary: input.summary,
    updatedAt: new Date().toISOString(),
  };
  await AsyncStorage.setItem(KEY_ME_PREFIX + id.id, JSON.stringify(me));
  await backend.push(me);
  return me;
}

/** Tar bort profilen från servern och telefonen. Dina pass finns kvar. */
export async function deleteMyProfile(): Promise<void> {
  const id = identity();
  await backend.remove(id);
  await AsyncStorage.removeItem(KEY_ME_PREFIX + id.id);
}

export const getProfile = (id: string) => backend.get(id);
export const searchProfiles = (query: string) => backend.search(query);
export const getFollowCounts = (id: string) => backend.counts(id);
export const getFollowing = (id: string) => backend.following(id);
export const getFollowers = (id: string) => backend.followers(id);

export async function isFollowing(other: string): Promise<boolean> {
  const me = await loadMyProfile();
  return me ? backend.isFollowing(me.id, other) : false;
}

export async function setFollow(other: string, follow: boolean): Promise<void> {
  const me = await loadMyProfile();
  if (!me) throw new Error('Skapa din profil först');
  await backend.setFollow(identity(), other, follow);
}

// ---------- Exempelprofiler i testläget ----------

function exampleFollows(): Follow[] {
  return [
    { follower: 'ex-sara', followee: 'ex-johan' },
    { follower: 'ex-erik', followee: 'ex-johan' },
    { follower: 'ex-johan', followee: 'ex-sara' },
  ];
}

function exampleProfiles(): Profile[] {
  const ago = (d: number) => new Date(Date.now() - d * 86400_000).toISOString();
  const base = { isPublic: true, updatedAt: ago(0) };
  return [
    {
      ...base,
      id: 'ex-sara',
      name: 'Exempel: Sara',
      bio: 'Springer mest, styrka två gånger i veckan för att hålla knäna glada.',
      goal: 'Under 45 min på 10 km i vår',
      sports: ['lopning', 'styrka'],
      summary: {
        strengthSessions: 34,
        runs: 112,
        runKm: 864.2,
        last30Days: 16,
        weekStreak: 11,
        activeSplit: 'Helkropp 3 dagar',
        topLifts: [
          { name: 'Marklyft', value: '102 kg' },
          { name: 'Knäböj', value: '84 kg' },
          { name: 'Bänkpress', value: '48 kg' },
        ],
        runRecords: [
          { label: '5 km', value: '22:41' },
          { label: '10 km', value: '47:12' },
          { label: 'Längsta', value: '21,3 km' },
        ],
        recent: [
          { kind: 'lopning', title: 'Intervaller 5 × 1000 m', date: ago(1), detail: '8,40 km · 5:15 /km' },
          { kind: 'styrka', title: 'Helkropp A', date: ago(2), detail: '5 övningar · 6 420 kg' },
          { kind: 'lopning', title: 'Lugn distans', date: ago(3), detail: '10,12 km · 5:58 /km' },
        ],
        computedAt: ago(0),
      },
    },
    {
      ...base,
      id: 'ex-johan',
      name: 'Exempel: Johan',
      bio: 'Tillbaka efter ryggskott. Kör push/pull/ben och tränar inför Navy SEAL-testet.',
      goal: 'Klara PST-testet med marginal',
      sports: ['styrka', 'utmaningar', 'rehab'],
      summary: {
        strengthSessions: 210,
        runs: 41,
        runKm: 196.5,
        last30Days: 19,
        weekStreak: 24,
        activeSplit: 'Push/Pull/Ben',
        topLifts: [
          { name: 'Marklyft', value: '185 kg' },
          { name: 'Knäböj', value: '150 kg' },
          { name: 'Bänkpress', value: '112 kg' },
        ],
        runRecords: [
          { label: '5 km', value: '24:05' },
          { label: 'Längsta', value: '12,0 km' },
        ],
        recent: [
          { kind: 'styrka', title: 'Pull', date: ago(0), detail: '6 övningar · 9 870 kg' },
          { kind: 'styrka', title: 'Push', date: ago(1), detail: '6 övningar · 8 140 kg' },
        ],
        computedAt: ago(0),
      },
    },
    {
      ...base,
      id: 'ex-erik',
      name: 'Exempel: Erik',
      bio: 'Nybörjare. Tre pass i veckan och en löprunda på helgen.',
      goal: 'Träna regelbundet hela vintern',
      sports: ['styrka', 'kondition'],
      summary: {
        strengthSessions: 9,
        runs: 3,
        runKm: 14.8,
        last30Days: 10,
        weekStreak: 3,
        activeSplit: 'Helkropp 3 dagar',
        topLifts: [{ name: 'Knäböj', value: '60 kg' }],
        runRecords: [{ label: '5 km', value: '31:20' }],
        recent: [{ kind: 'styrka', title: 'Helkropp B', date: ago(1), detail: '5 övningar · 3 210 kg' }],
        computedAt: ago(0),
      },
    },
  ];
}
