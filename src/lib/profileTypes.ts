/** Typer för "Min träning" – profilen där du sammanfattar dig själv. */

/** Sammanfattning av din träning, räknad från passen i telefonen. En ögonblicksbild som delas när profilen är offentlig. */
export type ProfileSummary = {
  strengthSessions: number;
  runs: number;
  runKm: number;
  last30Days: number; // pass (styrka + löpning) senaste 30 dagarna
  weekStreak: number; // veckor i rad med minst ett pass
  activeSplit: string | null;
  topLifts: { name: string; value: string }[]; // uppskattat 1RM
  runRecords: { label: string; value: string }[];
  recent: { kind: 'styrka' | 'lopning'; title: string; date: string; detail: string }[];
  computedAt: string; // ISO
};

export type Profile = {
  id: string;
  name: string;
  bio: string; // Om mig
  goal: string; // Mitt mål just nu
  sports: string[]; // id:n från SPORTS
  isPublic: boolean;
  summary: ProfileSummary | null;
  updatedAt: string; // ISO
};

/** Det som syns i listor (hitta personer, följer, följare). */
export type ProfileCard = Pick<Profile, 'id' | 'name' | 'bio' | 'sports' | 'isPublic'> & { followers: number };

export const SPORTS: { id: string; name: string; icon: string }[] = [
  { id: 'styrka', name: 'Styrketräning', icon: '🏋️' },
  { id: 'lopning', name: 'Löpning', icon: '🏃' },
  { id: 'utmaningar', name: 'Utmaningar', icon: '🔥' },
  { id: 'rehab', name: 'Rehab', icon: '🩹' },
  { id: 'kondition', name: 'Kondition', icon: '❤️' },
  { id: 'rorlighet', name: 'Rörlighet', icon: '🧘' },
];

export const PROFILE_LIMITS = { name: 40, bio: 500, goal: 200 };
