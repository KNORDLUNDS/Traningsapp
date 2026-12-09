export const colors = {
  bg: '#0f1115',
  card: '#1a1d24',
  cardAlt: '#232733',
  border: '#2c3140',
  text: '#f2f4f8',
  muted: '#9aa3b5',
  accent: '#4f8cff',
  accentText: '#ffffff',
  success: '#2fbf71',
  danger: '#ff5c5c',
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
