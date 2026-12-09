/**
 * Utmaningar. Varje utmaning har ett slutprov (en serie moment med
 * minimikrav och elitnivå) och ett träningsprogram som bygger upp till provet.
 * Lägg till nya utmaningar i `challenges` längst ner.
 */

export type TestEvent = {
  id: string;
  name: string;
  /** Kort beskrivning av hur momentet går till. */
  how: string;
  /** time = tid i sekunder (lägre är bättre), reps = antal (högre är bättre). */
  kind: 'time' | 'reps';
  /** Tidsgräns för reps-moment, i sekunder. */
  timeLimit?: number;
  /** Distans i meter för tidsmoment (används för att räkna tempo). */
  distance?: number;
  /** Godkänt. */
  min: number;
  /** Elit (konkurrenskraftigt). */
  elite: number;
  /** Vila efter momentet, i sekunder. */
  restAfter?: number;
};

export type WorkoutItem =
  /** Set av ett testmoment, där antalet reps räknas från ditt senaste testresultat. */
  | { kind: 'reps'; event: string; sets: number; pct: number; note?: string }
  /** Löp- eller simpass med måltempo räknat från ditt senaste testresultat. */
  | { kind: 'pace'; event: string; title: string; detail: string; factor: number }
  | { kind: 'text'; title: string; detail: string };

export type ProgramWorkout = {
  id: string;
  name: string;
  /** test = gör hela slutprovet. */
  kind: 'workout' | 'test';
  items: WorkoutItem[];
};

export type ProgramWeek = { week: number; focus: string; workouts: ProgramWorkout[] };

export type Challenge = {
  id: string;
  name: string;
  tagline: string;
  intro: string;
  testName: string;
  events: TestEvent[];
  /** Övriga (icke-fysiska) krav, som bakgrund. */
  otherRequirements: string[];
  sources: { title: string; url: string }[];
  program: ProgramWeek[];
};

// ---------- Be a Navy SEAL ----------

const SEAL_EVENTS: TestEvent[] = [
  {
    id: 'swim',
    name: 'Simning 500 yards',
    how: '457 m sidosim eller bröstsim, utan fenor och utan att ta i botten.',
    kind: 'time',
    distance: 457,
    min: 12 * 60 + 30,
    elite: 9 * 60 + 30,
    restAfter: 10 * 60,
  },
  {
    id: 'pushups',
    name: 'Armhävningar',
    how: 'Så många som möjligt på 2 minuter. Rak kropp, armbågar till 90°. Vila bara i uppåtläget.',
    kind: 'reps',
    timeLimit: 120,
    min: 50,
    elite: 75,
    restAfter: 2 * 60,
  },
  {
    id: 'situps',
    name: 'Situps',
    how: 'Så många som möjligt på 2 minuter. Böjda knän, armarna i kors över bröstet.',
    kind: 'reps',
    timeLimit: 120,
    min: 50,
    elite: 75,
    restAfter: 2 * 60,
  },
  {
    id: 'pullups',
    name: 'Pull-ups',
    how: 'Så många som möjligt, ingen tidsgräns. Överhandsgrepp, raka armar i botten, hakan över stången. Testet slutar när du släpper.',
    kind: 'reps',
    min: 10,
    elite: 15,
    restAfter: 10 * 60,
  },
  {
    id: 'run',
    name: 'Löpning 1,5 miles',
    how: '2,4 km på plan mark, så snabbt du kan.',
    kind: 'time',
    distance: 2414,
    min: 10 * 60 + 30,
    elite: 9 * 60 + 30,
  },
];

/** Progression vecka för vecka: andel av ditt max per set och antal set. */
const SEAL_WEEKS: {
  focus: string;
  pct: number;
  sets: number;
  run: { title: string; detail: string; factor: number };
  longRun: { title: string; detail: string; factor: number };
  swim: { title: string; detail: string; factor: number };
}[] = [
  {
    focus: 'Starttest och grund',
    pct: 0.5,
    sets: 4,
    run: { title: 'Intervaller 6 × 400 m', detail: '2 min gångvila mellan. Spring i måltempot.', factor: 0.97 },
    longRun: { title: 'Lugn distans 4 km', detail: 'Ska kännas lätt, du ska kunna prata.', factor: 1.3 },
    swim: { title: 'Simning 6 × 100 m', detail: 'Sidosim/bröstsim, 30 s vila mellan. Fokus på teknik och glid.', factor: 1.05 },
  },
  {
    focus: 'Bygga volym',
    pct: 0.55,
    sets: 5,
    run: { title: 'Intervaller 5 × 600 m', detail: '2 min gångvila mellan.', factor: 0.97 },
    longRun: { title: 'Lugn distans 5 km', detail: 'Ska kännas lätt.', factor: 1.3 },
    swim: { title: 'Simning 4 × 150 m', detail: '45 s vila mellan.', factor: 1.03 },
  },
  {
    focus: 'Bygga volym',
    pct: 0.6,
    sets: 5,
    run: { title: 'Intervaller 4 × 800 m', detail: '2 min gångvila mellan.', factor: 0.96 },
    longRun: { title: 'Lugn distans 6 km', detail: 'Ska kännas lätt.', factor: 1.28 },
    swim: { title: 'Simning 3 × 200 m', detail: '1 min vila mellan.', factor: 1.02 },
  },
  {
    focus: 'Halvtidstest',
    pct: 0.5,
    sets: 3,
    run: { title: 'Lätta stegringar', detail: '20 min lugnt + 4 × 100 m stegringar.', factor: 1.3 },
    longRun: { title: 'Lugn distans 4 km', detail: 'Återhämtning inför testet.', factor: 1.3 },
    swim: { title: 'Teknikpass 400 m', detail: 'Lugnt, fokus på långa simtag.', factor: 1.1 },
  },
  {
    focus: 'Tyngre',
    pct: 0.65,
    sets: 5,
    run: { title: 'Intervaller 6 × 600 m', detail: '90 s gångvila mellan.', factor: 0.95 },
    longRun: { title: 'Lugn distans 7 km', detail: 'Ska kännas lätt.', factor: 1.28 },
    swim: { title: 'Simning 5 × 100 m', detail: '20 s vila mellan. Håll jämnt tempo.', factor: 0.98 },
  },
  {
    focus: 'Tyngre',
    pct: 0.7,
    sets: 5,
    run: { title: 'Tempolöpning 3 km', detail: 'Jämnt, kontrollerat hårt.', factor: 1.03 },
    longRun: { title: 'Lugn distans 8 km', detail: 'Ska kännas lätt.', factor: 1.28 },
    swim: { title: 'Simning 2 × 300 m', detail: '1 min vila mellan.', factor: 0.98 },
  },
  {
    focus: 'Toppa formen',
    pct: 0.75,
    sets: 4,
    run: { title: 'Intervaller 3 × 1200 m', detail: '2 min gångvila mellan. Testtempo.', factor: 0.98 },
    longRun: { title: 'Lugn distans 6 km', detail: 'Ska kännas lätt.', factor: 1.3 },
    swim: { title: 'Simning 500 yards (457 m) i testtempo', detail: 'Generalrepetition av simningen.', factor: 1.0 },
  },
  {
    focus: 'Slutprov',
    pct: 0.5,
    sets: 3,
    run: { title: 'Lätta stegringar', detail: '20 min lugnt + 4 × 100 m stegringar.', factor: 1.3 },
    longRun: { title: 'Vila eller promenad', detail: 'Vila upp dig inför slutprovet.', factor: 1.4 },
    swim: { title: 'Lugn simning 300 m', detail: 'Bara för känslan.', factor: 1.15 },
  },
];

/** Veckor där ett test ingår (1 = starttest, 4 = halvtid, 8 = slutprov). */
const SEAL_TEST_WEEKS = [1, 4, 8];

function sealProgram(): ProgramWeek[] {
  return SEAL_WEEKS.map((w, i) => {
    const week = i + 1;
    const strength: ProgramWorkout = {
      id: `v${week}-styrka`,
      name: 'Armhävningar, situps, pull-ups',
      kind: 'workout',
      items: [
        { kind: 'reps', event: 'pushups', sets: w.sets, pct: w.pct, note: '60–90 s vila mellan set' },
        { kind: 'reps', event: 'pullups', sets: w.sets, pct: w.pct, note: 'Klarar du inte alla, gör negativa (hoppa upp, sänk dig långsamt)' },
        { kind: 'reps', event: 'situps', sets: w.sets, pct: w.pct, note: '60 s vila mellan set' },
      ],
    };
    const run: ProgramWorkout = {
      id: `v${week}-lopning`,
      name: 'Löpning',
      kind: 'workout',
      items: [
        { kind: 'text', title: 'Uppvärmning', detail: '10 min lugn jogg.' },
        { kind: 'pace', event: 'run', ...w.run },
      ],
    };
    const swimCore: ProgramWorkout = {
      id: `v${week}-sim`,
      name: 'Simning och bål',
      kind: 'workout',
      items: [
        { kind: 'text', title: 'Uppvärmning', detail: '200 m lugn simning.' },
        { kind: 'pace', event: 'swim', ...w.swim },
        { kind: 'reps', event: 'situps', sets: Math.max(2, w.sets - 2), pct: w.pct },
        { kind: 'text', title: 'Planka', detail: '3 × 45–60 s.' },
      ],
    };
    const distance: ProgramWorkout = {
      id: `v${week}-distans`,
      name: 'Distanslöpning',
      kind: 'workout',
      items: [{ kind: 'pace', event: 'run', ...w.longRun }],
    };
    const test: ProgramWorkout = {
      id: `v${week}-test`,
      name: week === 1 ? 'Starttest (PST)' : week === 8 ? 'Slutprov (PST)' : 'Halvtidstest (PST)',
      kind: 'test',
      items: [],
    };

    const workouts = SEAL_TEST_WEEKS.includes(week)
      ? week === 1
        ? [test, strength, run]
        : [strength, swimCore, test]
      : [strength, run, swimCore, distance];
    return { week, focus: w.focus, workouts };
  });
}

export const NAVY_SEAL: Challenge = {
  id: 'navy-seal',
  name: 'Be a Navy SEAL',
  tagline: 'Klara antagningstestet till US Navy SEALs',
  intro:
    'För att få börja SEAL-utbildningen måste man klara PST (Physical Screening Test): fem moment i följd med bestämd vila emellan. Minimikravet räcker för att få söka, men de som faktiskt kommer in ligger oftast på elitnivån. Programmet är 8 veckor med test vecka 1, 4 och 8, och alla mål räknas från ditt senaste testresultat.',
  testName: 'PST',
  events: SEAL_EVENTS,
  otherRequirements: [
    'Under 29 år (officerare högst 28)',
    'Amerikansk medborgare och godkänd för säkerhetsprövning',
    'Syn: 20/40 på bästa ögat och 20/70 på sämsta, korrigerbart till 20/25',
  ],
  sources: [
    { title: 'navy.com/seals', url: 'https://www.navy.com/seals' },
    {
      title: 'MILPERSMAN 1220-410',
      url: 'https://www.mynavyhr.navy.mil/Portals/55/Reference/MILPERSMAN/1000/1200Classification/1220-410.pdf',
    },
  ],
  program: sealProgram(),
};

export const challenges: Challenge[] = [NAVY_SEAL];

export function getChallenge(id: string | undefined): Challenge | undefined {
  return challenges.find((c) => c.id === id);
}

export function findWorkout(c: Challenge, workoutId: string): { week: ProgramWeek; workout: ProgramWorkout } | undefined {
  for (const week of c.program) {
    const workout = week.workouts.find((w) => w.id === workoutId);
    if (workout) return { week, workout };
  }
  return undefined;
}
