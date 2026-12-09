import { PlannedExercise, Split } from '../lib/types';

const ex = (exerciseId: string, sets: number, reps: string, restSeconds = 90): PlannedExercise => ({
  exerciseId,
  sets,
  reps,
  restSeconds,
});

export const SPLITS: Split[] = [
  {
    id: 'helkropp',
    name: 'Helkropp',
    description: 'Hela kroppen varje pass. Bra för nybörjare och den som tränar 2–3 gånger i veckan.',
    daysPerWeek: '2–3 pass/vecka',
    days: [
      {
        name: 'Helkropp A',
        exercises: [
          ex('knaboj', 3, '6-8', 150),
          ex('bankpress', 3, '6-8', 150),
          ex('skivstangsrodd', 3, '8-10', 120),
          ex('sidolyft', 2, '12-15', 60),
          ex('plankan', 3, '30-60', 60),
        ],
      },
      {
        name: 'Helkropp B',
        exercises: [
          ex('marklyft', 3, '5', 180),
          ex('militarpress', 3, '6-8', 120),
          ex('chins', 3, '6-10', 120),
          ex('utfall', 2, '10', 90),
          ex('bicepscurl', 2, '10-12', 60),
        ],
      },
    ],
  },
  {
    id: 'over-under',
    name: 'Överkropp / underkropp',
    description: 'Varannan dag överkropp, varannan underkropp. Passar för 4 pass i veckan.',
    daysPerWeek: '4 pass/vecka',
    days: [
      {
        name: 'Överkropp A',
        exercises: [
          ex('bankpress', 4, '6-8', 150),
          ex('skivstangsrodd', 4, '6-8', 120),
          ex('militarpress', 3, '8-10', 120),
          ex('latsdrag', 3, '10-12', 90),
          ex('triceps-press', 2, '12-15', 60),
          ex('bicepscurl', 2, '12-15', 60),
        ],
      },
      {
        name: 'Underkropp A',
        exercises: [
          ex('knaboj', 4, '6-8', 180),
          ex('rumanska-marklyft', 3, '8-10', 120),
          ex('benpress', 3, '10-12', 90),
          ex('bencurl', 3, '10-12', 60),
          ex('vadpress', 3, '12-15', 60),
        ],
      },
      {
        name: 'Överkropp B',
        exercises: [
          ex('lutande-hantelpress', 4, '8-10', 120),
          ex('chins', 4, '6-10', 120),
          ex('dips', 3, '8-12', 90),
          ex('sittande-rodd', 3, '10-12', 90),
          ex('sidolyft', 3, '12-15', 60),
          ex('hammarcurl', 2, '10-12', 60),
        ],
      },
      {
        name: 'Underkropp B',
        exercises: [
          ex('marklyft', 3, '5', 180),
          ex('utfall', 3, '10', 90),
          ex('benpress', 3, '12-15', 90),
          ex('bencurl', 3, '12-15', 60),
          ex('plankan', 3, '45-60', 60),
        ],
      },
    ],
  },
  {
    id: 'ppl',
    name: 'Push / pull / ben',
    description: 'Tryckövningar, dragövningar och ben på separata dagar. Kör varvet en eller två gånger i veckan.',
    daysPerWeek: '3–6 pass/vecka',
    days: [
      {
        name: 'Push',
        exercises: [
          ex('bankpress', 4, '6-8', 150),
          ex('militarpress', 3, '8-10', 120),
          ex('lutande-hantelpress', 3, '10-12', 90),
          ex('sidolyft', 3, '12-15', 60),
          ex('triceps-press', 3, '12-15', 60),
        ],
      },
      {
        name: 'Pull',
        exercises: [
          ex('chins', 4, '6-10', 120),
          ex('skivstangsrodd', 3, '8-10', 120),
          ex('latsdrag', 3, '10-12', 90),
          ex('face-pulls', 3, '15', 60),
          ex('bicepscurl', 3, '10-12', 60),
        ],
      },
      {
        name: 'Ben',
        exercises: [
          ex('knaboj', 4, '6-8', 180),
          ex('rumanska-marklyft', 3, '8-10', 120),
          ex('benpress', 3, '10-12', 90),
          ex('bencurl', 3, '12-15', 60),
          ex('vadpress', 4, '12-15', 60),
        ],
      },
    ],
  },
];

export function getSplit(id: string | undefined): Split | undefined {
  return SPLITS.find((s) => s.id === id);
}
