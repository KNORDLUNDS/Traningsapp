import { exerciseName } from '../data/exercises';
import { SharedWorkout } from './forumTypes';
import { formatClock, formatKm, formatPace, paceOf } from './geo';
import { Run } from './runTypes';
import { sessionVolume } from './store';
import { formatDuration } from './theme';
import { Session } from './types';

/** Gör ett styrkepass till en delbar sammanfattning. */
export function sessionToShared(s: Session): SharedWorkout {
  const sets = s.exercises.reduce((n, e) => n + e.sets.filter((x) => x.done).length, 0);
  return {
    kind: 'styrka',
    title: s.dayName,
    date: s.finishedAt,
    stats: [
      { label: 'Tid', value: formatDuration(s.startedAt, s.finishedAt) },
      { label: 'Set', value: String(sets) },
      { label: 'Volym', value: `${Math.round(sessionVolume(s)).toLocaleString('sv-SE')} kg` },
    ],
    lines: s.exercises
      .map((e) => {
        const done = e.sets.filter((x) => x.done);
        if (done.length === 0) return null;
        const top = done.reduce((a, b) => (b.weight > a.weight ? b : a));
        const reps = done.map((x) => x.reps).join('/');
        return `${exerciseName(e.exerciseId)} · ${done.length} set · ${reps} reps · max ${String(top.weight).replace('.', ',')} kg`;
      })
      .filter((x): x is string => x !== null),
  };
}

/** Gör en löprunda till en delbar sammanfattning. */
export function runToShared(r: Run): SharedWorkout {
  const work = r.steps.filter((x) => x.kind === 'work');
  const lines =
    work.length > 0
      ? work.map((x, i) => `${x.label} ${i + 1} · ${formatPace(paceOf(x.meters, x.seconds))} /km · ${Math.round(x.meters)} m`)
      : r.splits.map((sec, i) => `Km ${i + 1} · ${formatPace(sec)} /km`);
  return {
    kind: 'lopning',
    title: r.workoutName,
    date: r.startedAt,
    stats: [
      { label: 'Distans', value: `${formatKm(r.distance)} km` },
      { label: 'Tid', value: formatClock(r.movingTime) },
      { label: 'Snittempo', value: `${formatPace(paceOf(r.distance, r.movingTime))} /km` },
    ],
    lines,
  };
}
