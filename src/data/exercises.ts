import { Exercise } from '../lib/types';

export const EXERCISES: Exercise[] = [
  { id: 'knaboj', name: 'Knäböj', muscle: 'Ben' },
  { id: 'marklyft', name: 'Marklyft', muscle: 'Baksida/rygg' },
  { id: 'rumanska-marklyft', name: 'Rumänska marklyft', muscle: 'Baksida lår' },
  { id: 'benpress', name: 'Benpress', muscle: 'Ben' },
  { id: 'utfall', name: 'Utfallsteg', muscle: 'Ben' },
  { id: 'bencurl', name: 'Lårcurl', muscle: 'Baksida lår' },
  { id: 'vadpress', name: 'Vadpress', muscle: 'Vader' },
  { id: 'bankpress', name: 'Bänkpress', muscle: 'Bröst' },
  { id: 'lutande-hantelpress', name: 'Lutande hantelpress', muscle: 'Bröst' },
  { id: 'militarpress', name: 'Militärpress', muscle: 'Axlar' },
  { id: 'sidolyft', name: 'Sidolyft', muscle: 'Axlar' },
  { id: 'dips', name: 'Dips', muscle: 'Triceps/bröst' },
  { id: 'triceps-press', name: 'Tricepspress i kabel', muscle: 'Triceps' },
  { id: 'chins', name: 'Chins', muscle: 'Rygg' },
  { id: 'skivstangsrodd', name: 'Skivstångsrodd', muscle: 'Rygg' },
  { id: 'latsdrag', name: 'Latsdrag', muscle: 'Rygg' },
  { id: 'sittande-rodd', name: 'Sittande kabelrodd', muscle: 'Rygg' },
  { id: 'face-pulls', name: 'Face pulls', muscle: 'Bakre axlar' },
  { id: 'bicepscurl', name: 'Bicepscurl', muscle: 'Biceps' },
  { id: 'hammarcurl', name: 'Hammarcurl', muscle: 'Biceps' },
  { id: 'plankan', name: 'Plankan (sek)', muscle: 'Bål' },
];

export function exerciseName(id: string): string {
  return EXERCISES.find((e) => e.id === id)?.name ?? id;
}
