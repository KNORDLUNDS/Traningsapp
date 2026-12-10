import AsyncStorage from '@react-native-async-storage/async-storage';
import { ForumPost, ForumStats, SharedWorkout, ThreadSummary } from './forumTypes';
import { currentUser, rest, supabaseOnline } from './supabase';

/**
 * Forumets datalager.
 *
 * Med EXPO_PUBLIC_SUPABASE_URL och EXPO_PUBLIC_SUPABASE_KEY satta (se README och
 * supabase/forum.sql) delas inläggen mellan alla som använder appen.
 * Utan dem sparas forumet bara i den här telefonen, så att det går att prova.
 */

const TABLE = 'forum_posts';

export const forumOnline = supabaseOnline;

export const LIMITS = { title: 120, body: 4000, author: 40 };

// ---------- Gemensam beräkning ----------

type Meta = Pick<ForumPost, 'id' | 'forumId' | 'parentId' | 'createdAt'>;

function computeStats(meta: Meta[]): ForumStats {
  const stats: ForumStats = {};
  for (const p of meta) {
    const s = (stats[p.forumId] ??= { threads: 0, posts: 0, lastActivity: null });
    s.posts++;
    if (!p.parentId) s.threads++;
    if (!s.lastActivity || p.createdAt > s.lastActivity) s.lastActivity = p.createdAt;
  }
  return stats;
}

function summarize(threads: ForumPost[], replies: Meta[]): ThreadSummary[] {
  return threads
    .map((t) => {
      const mine = replies.filter((r) => r.parentId === t.id);
      const last = mine.reduce((acc, r) => (r.createdAt > acc ? r.createdAt : acc), t.createdAt);
      return { ...t, replyCount: mine.length, lastActivity: last };
    })
    .sort((a, b) => b.lastActivity.localeCompare(a.lastActivity));
}

function clean(s: string, max: number): string {
  return s.trim().slice(0, max);
}

// ---------- Supabase (delat forum) ----------

type Row = {
  id: string;
  forum_id: string;
  parent_id: string | null;
  user_id?: string | null;
  author: string;
  title: string | null;
  body: string;
  workout: SharedWorkout | null;
  created_at: string;
};

const fromRow = (r: Row): ForumPost => ({
  id: r.id,
  forumId: r.forum_id,
  parentId: r.parent_id,
  userId: r.user_id ?? null,
  author: r.author,
  title: r.title,
  body: r.body,
  workout: r.workout,
  createdAt: r.created_at,
});

const remote = {
  async stats(): Promise<ForumStats> {
    const rows = await rest<Row[]>(`${TABLE}?select=id,forum_id,parent_id,created_at&order=created_at.desc&limit=5000`);
    return computeStats(rows.map(fromRow));
  },
  async threads(forumId: string): Promise<ThreadSummary[]> {
    const f = encodeURIComponent(forumId);
    const [threads, replies] = await Promise.all([
      rest<Row[]>(`${TABLE}?select=*&forum_id=eq.${f}&parent_id=is.null&order=created_at.desc&limit=200`),
      rest<Row[]>(`${TABLE}?select=id,forum_id,parent_id,created_at&forum_id=eq.${f}&parent_id=not.is.null&limit=5000`),
    ]);
    return summarize(threads.map(fromRow), replies.map(fromRow));
  },
  async thread(id: string): Promise<{ thread: ForumPost | null; replies: ForumPost[] }> {
    const i = encodeURIComponent(id);
    const [t, r] = await Promise.all([
      rest<Row[]>(`${TABLE}?select=*&id=eq.${i}`),
      rest<Row[]>(`${TABLE}?select=*&parent_id=eq.${i}&order=created_at.asc`),
    ]);
    return { thread: t[0] ? fromRow(t[0]) : null, replies: r.map(fromRow) };
  },
  async create(p: Omit<ForumPost, 'id' | 'createdAt'>): Promise<ForumPost> {
    const rows = await rest<Row[]>(TABLE, {
      method: 'POST',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify({
        forum_id: p.forumId,
        parent_id: p.parentId,
        author: p.author,
        title: p.title,
        body: p.body,
        workout: p.workout,
      }),
    });
    return fromRow(rows[0]);
  },
  async report(post: ForumPost, reason: ReportReason): Promise<void> {
    await rest(REPORTS, { method: 'POST', body: JSON.stringify({ post_id: post.id, reason }) });
  },
};

const REPORTS = 'forum_reports';

// ---------- Lokalt (bara den här telefonen) ----------

const KEY_LOCAL = 'traningsapp/forum-posts/v1';
let localCache: ForumPost[] | null = null;

async function loadLocal(): Promise<ForumPost[]> {
  if (localCache) return localCache;
  const raw = await AsyncStorage.getItem(KEY_LOCAL);
  try {
    localCache = raw ? (JSON.parse(raw) as ForumPost[]) : examplePosts();
  } catch {
    localCache = examplePosts();
  }
  return localCache;
}

const local = {
  async stats() {
    return computeStats(await loadLocal());
  },
  async threads(forumId: string) {
    const all = (await loadLocal()).filter((p) => p.forumId === forumId);
    return summarize(
      all.filter((p) => !p.parentId),
      all.filter((p) => p.parentId),
    );
  },
  async thread(id: string) {
    const all = await loadLocal();
    return {
      thread: all.find((p) => p.id === id) ?? null,
      replies: all.filter((p) => p.parentId === id).sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
    };
  },
  async report(post: ForumPost, reason: ReportReason): Promise<void> {
    // Lokalt finns ingen moderator. Anmälda inlägg döljs direkt i den här telefonen.
    await hidePost(post.id);
    void reason;
  },
  async create(p: Omit<ForumPost, 'id' | 'createdAt'>): Promise<ForumPost> {
    const post: ForumPost = { ...p, userId: currentUser()?.id ?? null, id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, createdAt: new Date().toISOString() };
    const next = [...(await loadLocal()), post];
    localCache = next;
    await AsyncStorage.setItem(KEY_LOCAL, JSON.stringify(next));
    return post;
  },
};

const backend = forumOnline ? remote : local;

// ---------- Publikt API ----------

export const getForumStats = () => backend.stats();
export async function getThreads(forumId: string): Promise<ThreadSummary[]> {
  const [threads, visible] = await Promise.all([backend.threads(forumId), loadVisibilityFilter()]);
  return threads.filter(visible);
}

export async function getThread(id: string): Promise<{ thread: ForumPost | null; replies: ForumPost[] }> {
  const [{ thread, replies }, visible] = await Promise.all([backend.thread(id), loadVisibilityFilter()]);
  return { thread: thread && visible(thread) ? thread : null, replies: replies.filter(visible) };
}

export function createThread(input: {
  forumId: string;
  author: string;
  title: string;
  body: string;
  workout: SharedWorkout | null;
}): Promise<ForumPost> {
  return backend.create({
    forumId: input.forumId,
    parentId: null,
    author: clean(input.author, LIMITS.author),
    title: clean(input.title, LIMITS.title),
    body: clean(input.body, LIMITS.body),
    workout: input.workout,
  });
}

export function createReply(input: { thread: ForumPost; author: string; body: string; workout: SharedWorkout | null }): Promise<ForumPost> {
  return backend.create({
    forumId: input.thread.forumId,
    parentId: input.thread.id,
    author: clean(input.author, LIMITS.author),
    title: null,
    body: clean(input.body, LIMITS.body),
    workout: input.workout,
  });
}

// ---------- Anmäla och blockera ----------
//
// App Store och Google Play kräver att forum med innehåll från användare har ett sätt att anmäla
// olämpliga inlägg och blockera personer. Anmälningar hamnar i tabellen forum_reports
// (supabase/moderation.sql) och granskas av er i Supabase. Blockerade personer och anmälda inlägg
// döljs direkt i den egna telefonen.

export type ReportReason = 'spam' | 'krankande' | 'olampligt' | 'farligt_rad' | 'annat';

export const REPORT_REASONS: { id: ReportReason; label: string }[] = [
  { id: 'krankande', label: 'Kränkande eller hat' },
  { id: 'olampligt', label: 'Sexuellt eller olämpligt' },
  { id: 'farligt_rad', label: 'Farliga råd om hälsa eller träning' },
  { id: 'spam', label: 'Spam eller reklam' },
  { id: 'annat', label: 'Något annat' },
];

const KEY_BLOCKED = 'traningsapp/forum-blocked/v1';
const KEY_HIDDEN = 'traningsapp/forum-hidden/v1';

/** Vem som skrev inlägget: kontot om det finns, annars namnet. */
export const authorKey = (p: ForumPost) => (p.userId ? `user:${p.userId}` : `name:${p.author}`);

async function loadSet(key: string): Promise<Set<string>> {
  try {
    return new Set(JSON.parse((await AsyncStorage.getItem(key)) ?? '[]') as string[]);
  } catch {
    return new Set();
  }
}

async function addToSet(key: string, value: string): Promise<void> {
  const set = await loadSet(key);
  set.add(value);
  await AsyncStorage.setItem(key, JSON.stringify([...set]));
}

async function hidePost(id: string) {
  await addToSet(KEY_HIDDEN, id);
}

/** Anmäl ett inlägg. Det döljs också direkt för dig. */
export async function reportPost(post: ForumPost, reason: ReportReason): Promise<void> {
  await backend.report(post, reason);
  await hidePost(post.id);
}

/** Blockera den som skrev inlägget. Du ser inte längre deras trådar eller svar. */
export async function blockAuthor(post: ForumPost): Promise<void> {
  await addToSet(KEY_BLOCKED, authorKey(post));
}

/** Filter som tar bort inlägg från blockerade personer och inlägg du anmält. */
export async function loadVisibilityFilter(): Promise<(p: ForumPost) => boolean> {
  const [blocked, hidden] = await Promise.all([loadSet(KEY_BLOCKED), loadSet(KEY_HIDDEN)]);
  return (p) => !hidden.has(p.id) && !blocked.has(authorKey(p));
}

/** Är inlägget mitt eget? Då visas inte Anmäl/Blockera. */
export function isOwnPost(p: ForumPost, myName: string): boolean {
  const me = currentUser();
  if (p.userId && me) return p.userId === me.id;
  return p.author === myName;
}

// ---------- Ditt namn i forumet ----------

const KEY_NAME = 'traningsapp/forum-name/v1';

export async function loadForumName(): Promise<string> {
  return (await AsyncStorage.getItem(KEY_NAME)) ?? '';
}

export async function saveForumName(name: string): Promise<void> {
  await AsyncStorage.setItem(KEY_NAME, clean(name, LIMITS.author));
}

// ---------- Exempelinlägg i lokalt läge ----------

function examplePosts(): ForumPost[] {
  const ago = (h: number) => new Date(Date.now() - h * 3600_000).toISOString();
  const post = (p: Partial<ForumPost> & Pick<ForumPost, 'id' | 'forumId' | 'author' | 'body' | 'createdAt'>): ForumPost => ({
    parentId: null,
    title: null,
    workout: null,
    ...p,
  });
  return [
    post({
      id: 'ex-landrygg-1',
      forumId: 'landrygg',
      author: 'Exempel: Anna',
      title: 'Ryggskott för tre veckor sedan, när kan jag lyfta igen?',
      body: 'Fick ryggskott när jag bar flyttkartonger. Smärtan har släppt mycket och jag promenerar varje dag. Kör McKenzie-övningar och fågelhund. Någon som har tips på hur man trappar upp till marklyft igen?',
      createdAt: ago(30),
    }),
    post({
      id: 'ex-landrygg-2',
      forumId: 'landrygg',
      parentId: 'ex-landrygg-1',
      author: 'Exempel: Johan',
      body: 'Jag började med rumänska marklyft med bara stången och lade på 2,5 kg i veckan. Fokusera på att hålla ryggen neutral och sluta setet innan det känns i ryggen. Tog ungefär två månader tillbaka till mina gamla vikter.',
      createdAt: ago(26),
    }),
    post({
      id: 'ex-lopning-1',
      forumId: 'lopning',
      author: 'Exempel: Sara',
      title: 'Första 5 × 1000 m, hur ska tempot kännas?',
      body: 'Körde intervallpasset i appen idag. De första två gick för fort och sista var tungt. Hur hittar ni rätt tempo från början?',
      workout: {
        kind: 'lopning',
        title: 'Intervaller 5 × 1000 m',
        date: ago(5),
        stats: [
          { label: 'Distans', value: '8,4 km' },
          { label: 'Tid', value: '44:10' },
          { label: 'Snittempo', value: '5:15 /km' },
        ],
        lines: ['Intervall 1 · 4:31 /km', 'Intervall 2 · 4:34 /km', 'Intervall 3 · 4:45 /km', 'Intervall 4 · 4:52 /km', 'Intervall 5 · 5:01 /km'],
      },
      createdAt: ago(5),
    }),
    post({
      id: 'ex-styrka-1',
      forumId: 'styrka',
      author: 'Exempel: Erik',
      title: 'Push/pull/ben eller helkropp tre dagar i veckan?',
      body: 'Jag hinner träna tre dagar i veckan. Vad ger mest, att köra helkropp varje gång eller push/pull/ben en gång var?',
      createdAt: ago(50),
    }),
  ];
}
