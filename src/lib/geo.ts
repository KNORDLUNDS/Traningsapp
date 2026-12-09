import { LatLon, PaceZone } from './runTypes';

const R = 6371000;

/** Avstånd i meter mellan två punkter (haversine). */
export function distanceBetween(a: LatLon, b: LatLon): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const s =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.latitude)) * Math.cos(toRad(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(s)));
}

/** 5:07 /km. Sekunder per km in. */
export function formatPace(secPerKm: number | null | undefined): string {
  if (!secPerKm || !isFinite(secPerKm) || secPerKm <= 0 || secPerKm > 30 * 60) return '–:––';
  const total = Math.round(secPerKm);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

/** 1:02:05 eller 12:05. */
export function formatClock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = h > 0 ? String(m).padStart(2, '0') : String(m);
  return `${h > 0 ? `${h}:` : ''}${mm}:${String(sec).padStart(2, '0')}`;
}

/** "5,23" (km med två decimaler, svensk decimal). */
export function formatKm(meters: number, decimals = 2): string {
  return (meters / 1000).toFixed(decimals).replace('.', ',');
}

export function paceOf(meters: number, seconds: number): number | null {
  if (meters < 10 || seconds <= 0) return null;
  return seconds / (meters / 1000);
}

/** Målintervall (sek/km) för en zon utifrån användarens 5 km-tempo. null = inget mål. */
export function zonePace(zone: PaceZone, fiveKPace: number): [number, number] | null {
  switch (zone) {
    case 'easy':
      return [fiveKPace + 60, fiveKPace + 90];
    case 'steady':
      return [fiveKPace + 35, fiveKPace + 55];
    case 'tempo':
      return [fiveKPace + 10, fiveKPace + 25];
    case 'interval':
      return [fiveKPace - 20, fiveKPace - 5];
    case 'recovery':
      return null;
  }
}

export const zoneNames: Record<PaceZone, string> = {
  easy: 'Lugnt',
  steady: 'Distans',
  tempo: 'Tempo',
  interval: 'Intervall',
  recovery: 'Vila',
};
