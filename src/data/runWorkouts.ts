import { RunStep, RunWorkout } from '../lib/runTypes';

const min = (m: number) => ({ type: 'time' as const, seconds: m * 60 });
const sec = (s: number) => ({ type: 'time' as const, seconds: s });
const m = (meters: number) => ({ type: 'distance' as const, meters });

const warmup = (minutes = 10): RunStep => ({ kind: 'warmup', label: 'Uppvärmning', length: min(minutes), zone: 'easy' });
const cooldown = (minutes = 10): RunStep => ({ kind: 'cooldown', label: 'Nedjogg', length: min(minutes), zone: 'easy' });

function repeat(times: number, work: RunStep, rest: RunStep): RunStep[] {
  const out: RunStep[] = [];
  for (let i = 0; i < times; i++) {
    out.push({ ...work, label: `${work.label} ${i + 1}/${times}` });
    if (i < times - 1) out.push(rest);
  }
  return out;
}

const jogRest = (s: number): RunStep => ({ kind: 'recovery', label: 'Vila (jogg)', length: sec(s), zone: 'recovery' });

export const runWorkouts: RunWorkout[] = [
  {
    id: 'fri',
    name: 'Fri löptur',
    category: 'fri',
    description: 'Spring som du vill. Distans, tid och tempo per km loggas.',
    steps: [],
  },
  {
    id: 'lugnt-30',
    name: 'Lugn distans 30 min',
    category: 'lugnt',
    description: 'Grunden i all löpträning. Så lugnt att du kan prata hela vägen.',
    steps: [{ kind: 'steady', label: 'Lugn löpning', length: min(30), zone: 'easy' }],
  },
  {
    id: 'distans-8k',
    name: 'Distanspass 8 km',
    category: 'lugnt',
    description: 'Längre pass i jämnt, behagligt tempo som bygger uthållighet.',
    steps: [{ kind: 'steady', label: 'Distans', length: m(8000), zone: 'steady' }],
  },
  {
    id: 'tempo-20',
    name: 'Tempopass 20 min',
    category: 'tempo',
    description: '20 minuter "comfortably hard", strax långsammare än ditt 5 km-tempo.',
    steps: [warmup(), { kind: 'work', label: 'Tempo', length: min(20), zone: 'tempo' }, cooldown()],
  },
  {
    id: 'tempo-3x8',
    name: 'Tempo 3 × 8 min',
    category: 'tempo',
    description: 'Tempoblock med kort jogg emellan. Lättare att hålla farten än ett långt block.',
    steps: [
      warmup(),
      ...repeat(3, { kind: 'work', label: 'Tempo', length: min(8), zone: 'tempo' }, jogRest(120)),
      cooldown(),
    ],
  },
  {
    id: 'int-6x400',
    name: 'Intervaller 6 × 400 m',
    category: 'intervall',
    description: 'Korta, snabba intervaller för fart. 90 s jogg mellan.',
    steps: [
      warmup(),
      ...repeat(6, { kind: 'work', label: 'Intervall', length: m(400), zone: 'interval' }, jogRest(90)),
      cooldown(),
    ],
  },
  {
    id: 'int-5x1000',
    name: 'Intervaller 5 × 1000 m',
    category: 'intervall',
    description: 'Klassiskt pass för att bli snabbare på 5–10 km. 2 min jogg mellan.',
    steps: [
      warmup(),
      ...repeat(5, { kind: 'work', label: 'Intervall', length: m(1000), zone: 'interval' }, jogRest(120)),
      cooldown(),
    ],
  },
  {
    id: 'pyramid',
    name: 'Pyramid 200–800 m',
    category: 'intervall',
    description: '200, 400, 600, 800, 600, 400, 200 m med 90 s jogg mellan.',
    steps: [
      warmup(),
      ...[200, 400, 600, 800, 600, 400, 200].flatMap((d, i, arr): RunStep[] => {
        const work: RunStep = { kind: 'work', label: `${d} m`, length: m(d), zone: 'interval' };
        return i < arr.length - 1 ? [work, jogRest(90)] : [work];
      }),
      cooldown(),
    ],
  },
  {
    id: 'fartlek',
    name: 'Fartlek 10 × 1 min',
    category: 'fartlek',
    description: 'Växla 1 min snabbt och 1 min lugnt. Bra första fartpass.',
    steps: [
      warmup(),
      ...repeat(
        10,
        { kind: 'work', label: 'Snabbt', length: min(1), zone: 'interval' },
        { kind: 'recovery', label: 'Lugnt', length: min(1), zone: 'easy' },
      ),
      cooldown(),
    ],
  },
];

export function getRunWorkout(id: string | undefined): RunWorkout {
  return runWorkouts.find((w) => w.id === id) ?? runWorkouts[0];
}

export const categoryNames: Record<RunWorkout['category'], string> = {
  fri: 'Fritt',
  lugnt: 'Lugnt',
  tempo: 'Tempo',
  intervall: 'Intervaller',
  fartlek: 'Fartlek',
};

export function describeLength(step: RunStep): string {
  if (step.length.type === 'distance') {
    const meters = step.length.meters;
    return meters >= 1000 ? `${(meters / 1000).toString().replace('.', ',')} km` : `${meters} m`;
  }
  const s = step.length.seconds;
  if (s % 60 === 0) return `${s / 60} min`;
  return s > 60 ? `${Math.floor(s / 60)} min ${s % 60} s` : `${s} s`;
}

/** Ungefärlig total längd för ett pass, för förhandsvisningen. */
export function workoutSummary(w: RunWorkout): string {
  if (w.steps.length === 0) return 'Ingen plan';
  const work = w.steps.filter((s) => s.kind === 'work').length;
  const totalMin = Math.round(
    w.steps.reduce((sum, s) => sum + (s.length.type === 'time' ? s.length.seconds : s.length.meters / 3.2), 0) / 60,
  );
  return `${work > 1 ? `${work} delar · ` : ''}ca ${totalMin} min`;
}
