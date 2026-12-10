/** Design "Ljus & luftig": varm ljus bakgrund, vita kort, blå accent och mjuka rundade former. */
export const colors = {
  bg: '#f4f2ee',
  card: '#ffffff',
  cardAlt: '#eceae4',
  border: '#e4e1da',
  text: '#16181d',
  muted: '#6f737c',
  accent: '#1f3fff',
  accentDeep: '#1530d6',
  accentSoft: '#e6eaff',
  accentText: '#ffffff',
  /** Andra färg, t.ex. framsteg i utmaningar. */
  warm: '#ff7a1a',
  warmSoft: '#fff1e8',
  success: '#1f9d5b',
  danger: '#e5484d',
};

/** Mjuk skugga för kort på den ljusa bakgrunden. */
export const shadow = {
  boxShadow: '0px 1px 2px rgba(22, 24, 29, 0.04), 0px 6px 20px rgba(22, 24, 29, 0.06)',
} as const;

/** Rubriktypsnitt (laddas i src/app/_layout.tsx). */
export const fonts = {
  display: 'SpaceGrotesk_700Bold',
  displayHeavy: 'SpaceGrotesk_700Bold',
  medium: 'SpaceGrotesk_500Medium',
};

export function formatDate(iso: string): string {
  const d = new Date(iso);
  const days = ['sön', 'mån', 'tis', 'ons', 'tor', 'fre', 'lör'];
  const months = ['jan', 'feb', 'mar', 'apr', 'maj', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
  return `${days[d.getDay()]} ${d.getDate()} ${months[d.getMonth()]}`;
}

export function formatDuration(startIso: string, endIso: string): string {
  const min = Math.max(1, Math.round((new Date(endIso).getTime() - new Date(startIso).getTime()) / 60000));
  if (min < 60) return `${min} min`;
  return `${Math.floor(min / 60)} h ${min % 60} min`;
}
