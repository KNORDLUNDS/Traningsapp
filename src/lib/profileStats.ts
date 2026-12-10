import { exerciseName } from '../data/exercises';
import { getSplit } from '../data/splits';
import { formatClock, formatKm, formatPace, paceOf } from './geo';
import { ProfileSummary } from './profileTypes';
import { personalRecords } from './runStore';
import { Run } from './runTypes';
import { estimated1RM, sessionVolume } from './store';
import { Session } from './types';

const DAY = 86400_000;

function mondayOf(d: Date): number {
  const m = new Date(d);
  m.setHours(0, 0, 0, 0);
  m.setDate(m.getDate() - ((m.getDay() + 6) % 7));
  return m.getTime();
}

/** Veckor i rad (bakåt från denna eller förra veckan) med minst ett pass. */
function weekStreak(dates: string[]): number {
  const weeks = new Set(dates.map((d) => mondayOf(new Date(d))));
  let week = mondayOf(new Date());
  if (!weeks.has(week)) week -= 7 * DAY; // veckan är inte slut än
  let n = 0;
  while (weeks.has(week)) {
    n++;
    // Sommartid gör att en vecka inte alltid är exakt 7 dygn, så räkna om måndagen.
    week = mondayOf(new Date(week - 3 * DAY));
  }
  return n;
}

/** Räknar ut sammanfattningen av din träning från passen i telefonen. */
export function computeSummary(sessions: Session[], runs: Run[], activeSplitId: string | null): ProfileSummary {
  const since = Date.now() - 30 * DAY;
  const last30 =
    sessions.filter((s) => new Date(s.finishedAt).getTime() >= since).length +
    runs.filter((r) => new Date(r.startedAt).getTime() >= since).length;

  // Bästa uppskattade max per övning, topp 3
  const best = new Map<string, number>();
  for (const s of sessions) {
    for (const e of s.exercises) {
      for (const set of e.sets) {
        if (!set.done) continue;
        const v = estimated1RM(set.weight, set.reps);
        if (v > (best.get(e.exerciseId) ?? 0)) best.set(e.exerciseId, v);
      }
    }
  }
  const topLifts = [...best.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([id, v]) => ({ name: exerciseName(id), value: `${Math.round(v)} kg` }));

  const rec = personalRecords(runs);
  const runRecords: ProfileSummary['runRecords'] = [];
  if (rec.fastest5k) runRecords.push({ label: '5 km', value: formatClock(rec.fastest5k.seconds) });
  if (rec.fastest10k) runRecords.push({ label: '10 km', value: formatClock(rec.fastest10k.seconds) });
  if (rec.fastestKm) runRecords.push({ label: 'Snabbaste km', value: `${formatPace(rec.fastestKm.seconds)} /km` });
  if (rec.longest) runRecords.push({ label: 'Längsta', value: `${formatKm(rec.longest.meters, 1)} km` });

  const recent: ProfileSummary['recent'] = [
    ...sessions.map((s) => ({
      kind: 'styrka' as const,
      title: s.dayName,
      date: s.finishedAt,
      detail: `${s.exercises.filter((e) => e.sets.some((x) => x.done)).length} övningar · ${Math.round(sessionVolume(s)).toLocaleString('sv-SE')} kg`,
    })),
    ...runs.map((r) => ({
      kind: 'lopning' as const,
      title: r.workoutName,
      date: r.startedAt,
      detail: `${formatKm(r.distance)} km · ${formatPace(paceOf(r.distance, r.movingTime))} /km`,
    })),
  ]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  return {
    strengthSessions: sessions.length,
    runs: runs.length,
    runKm: Math.round(runs.reduce((s, r) => s + r.distance, 0) / 100) / 10,
    last30Days: last30,
    weekStreak: weekStreak([...sessions.map((s) => s.finishedAt), ...runs.map((r) => r.startedAt)]),
    activeSplit: getSplit(activeSplitId ?? undefined)?.name ?? null,
    topLifts,
    runRecords,
    recent,
    computedAt: new Date().toISOString(),
  };
}
