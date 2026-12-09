/** Design A: "Mörk & kraftfull". Grafit, stora siffror och en röd-orange accent. */
export const colors = {
  bg: '#0e0f12',
  card: '#191b20',
  cardAlt: '#23262d',
  border: '#24272e',
  text: '#f4f5f7',
  muted: '#8b909b',
  accent: '#ff4d2e',
  accentDeep: '#d81f45',
  accentSoft: '#3a1a16',
  accentText: '#ffffff',
  success: '#2fbf71',
  danger: '#ff5c5c',
};

/** Gradient för stora "hero"-kort (dagens pass). */
export const heroGradient = [colors.accent, colors.accentDeep] as const;

/** Rubriktypsnitt (laddas i src/app/_layout.tsx). */
export const fonts = {
  display: 'BarlowCondensed_700Bold',
  displayHeavy: 'BarlowCondensed_800ExtraBold',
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
