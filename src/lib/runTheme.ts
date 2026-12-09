import { PaceZone } from './runTypes';

/** Färger för löpdelen. Bygger på appens mörka tema men med en egen varm accent. */
export const run = {
  accent: '#ff7a45',
  accentSoft: '#3a2219',
  route: '#ff7a45',
  start: '#2fbf71',
  finish: '#ff5c5c',
};

export const zoneColors: Record<PaceZone, string> = {
  easy: '#2fbf71',
  steady: '#4fb3ff',
  tempo: '#ffb020',
  interval: '#ff5c5c',
  recovery: '#9aa3b5',
};
