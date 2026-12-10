import { Challenge } from '../data/challenges';
import { Run } from './runTypes';

/**
 * Logik för kalenderutmaningar (Julkalendern): lucka N öppnas den N december
 * och är klar när dagens löprundor tillsammans blir minst N km,
 * eller när du bockat av den själv.
 */

export type DoorState = 'done' | 'today' | 'missed' | 'locked';

export type Door = {
  day: number;
  date: Date;
  /** Mål i meter. */
  target: number;
  /** Summa av dagens GPS-rundor i meter. */
  ran: number;
  runs: Run[];
  /** Avbockad för hand (löpband, klocka utan appen osv). */
  manual: boolean;
  state: DoorState;
};

/** Lite marginal för GPS: 1 % kortare räknas ändå. */
const TOLERANCE = 0.99;

/** Vilket år kalendern gäller: i år, eller nästa år om det är efter jul. */
export function adventYear(now: Date): number {
  return now.getFullYear();
}

export function doorKey(year: number, day: number): string {
  return `${year}-${day}`;
}

function sameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

export function buildDoors(c: Challenge, runs: Run[], manualDone: Record<string, string>, now: Date): Door[] {
  const cfg = c.advent!;
  const year = adventYear(now);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const doors: Door[] = [];
  for (let day = 1; day <= cfg.days; day++) {
    const date = new Date(year, 11, day);
    const dayRuns = runs.filter((r) => sameDay(new Date(r.startedAt), date));
    const ran = dayRuns.reduce((s, r) => s + r.distance, 0);
    const target = day * cfg.kmPerDay * 1000;
    const manual = !!manualDone[doorKey(year, day)];
    const done = manual || ran >= target * TOLERANCE;
    const state: DoorState = done ? 'done' : sameDay(date, today) ? 'today' : date < today ? 'missed' : 'locked';
    doors.push({ day, date, target, ran, runs: dayRuns, manual, state });
  }
  return doors;
}

export type AdventSummary = {
  year: number;
  doneCount: number;
  /** Km i klara luckor (målet för varje klar lucka). */
  kmDone: number;
  kmTotal: number;
  /** Luckor i rad som är klara, räknat bakåt från idag (eller igår om dagens inte är klar än). */
  streak: number;
  today: Door | undefined;
  /** Dagar kvar till 1 december om kalendern inte börjat. */
  daysUntilStart: number;
  over: boolean;
};

export function summarize(c: Challenge, doors: Door[], now: Date): AdventSummary {
  const year = adventYear(now);
  const today = doors.find((d) => sameDay(d.date, now));
  const done = doors.filter((d) => d.state === 'done');
  const kmDone = done.reduce((s, d) => s + d.target, 0) / 1000;
  const kmTotal = doors.reduce((s, d) => s + d.target, 0) / 1000;

  let streak = 0;
  const passed = doors.filter((d) => d.date <= now);
  let i = passed.length - 1;
  if (i >= 0 && passed[i].state === 'today') i--;
  for (; i >= 0 && passed[i].state === 'done'; i--) streak++;

  const start = new Date(year, 11, 1);
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const daysUntilStart = Math.max(0, Math.round((start.getTime() - startOfToday.getTime()) / 86400000));
  const last = doors[doors.length - 1];
  const over = startOfToday > last.date;
  return { year, doneCount: done.length, kmDone, kmTotal, streak, today, daysUntilStart, over };
}
