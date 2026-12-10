/** Typer för forumet. */

export type ForumGroup = 'traning' | 'rehab';

export type Forum = {
  id: string;
  name: string;
  description: string;
  group: ForumGroup;
  icon: string; // emoji
  color: string;
};

/** Ett delat träningspass. En ögonblicksbild, så inlägget ser likadant ut även om passet tas bort. */
export type SharedWorkout = {
  kind: 'styrka' | 'lopning';
  title: string;
  date: string; // ISO
  stats: { label: string; value: string }[];
  lines: string[]; // t.ex. "Knäböj · 3 × 8 · 80 kg" eller "Km 1 · 5:12 /km"
};

/** Ett inlägg. Trådar har parentId = null och en titel, svar har parentId = trådens id. */
export type ForumPost = {
  id: string;
  forumId: string;
  parentId: string | null;
  /** Kontot som skrev inlägget (saknas för inlägg från innan moderation.sql kördes och i lokalt läge). */
  userId?: string | null;
  author: string;
  title: string | null;
  body: string;
  workout: SharedWorkout | null;
  createdAt: string; // ISO
};

export type ThreadSummary = ForumPost & {
  replyCount: number;
  lastActivity: string; // ISO
};

export type ForumStats = Record<string, { threads: number; posts: number; lastActivity: string | null }>;
