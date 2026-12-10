import { PaceZone } from './runTypes';
import { colors } from './theme';

/** Färger för löpdelen. Följer appens ljusa tema. */
export const run = {
  accent: colors.accent,
  accentSoft: colors.accentSoft,
  route: colors.accent,
  start: '#1f9d5b',
  finish: '#e5484d',
};

export const zoneColors: Record<PaceZone, string> = {
  easy: '#1f9d5b',
  steady: '#2f80ed',
  tempo: '#e69500',
  interval: '#e5484d',
  recovery: '#8a93a6',
};
