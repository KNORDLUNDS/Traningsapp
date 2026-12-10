import { Forum, ForumGroup } from '../lib/forumTypes';

/**
 * Alla forum. Lägg till ett nytt forum genom att lägga till en rad här,
 * det behövs ingen ändring i databasen.
 */
export const forums: Forum[] = [
  // Träning
  { id: 'allmant', name: 'Allmänt', description: 'Allt om träning som inte passar någon annanstans.', group: 'traning', icon: '💬', color: '#4f8cff' },
  { id: 'lopning', name: 'Löpning', description: 'Rundor, tempopass, intervaller och lopp.', group: 'traning', icon: '🏃', color: '#ff7a45' },
  { id: 'styrka', name: 'Styrketräning', description: 'Splits, övningar, teknik och nya rekord.', group: 'traning', icon: '🏋️', color: '#4f8cff' },
  { id: 'utmaningar', name: 'Utmaningar', description: 'Navy SEAL, Ultraveckan, Julkalendern och egna utmaningar.', group: 'traning', icon: '🎯', color: '#ffb020' },
  { id: 'kost', name: 'Kost och återhämtning', description: 'Mat, sömn, vila och hur du orkar mer.', group: 'traning', icon: '🥗', color: '#2fbf71' },

  // Rehab
  { id: 'landrygg', name: 'Ländrygg', description: 'Ryggskott, diskbråck, ischias och stel ländrygg.', group: 'rehab', icon: '🩻', color: '#b07cff' },
  { id: 'kna', name: 'Knä', description: 'Löparknä, menisk, korsband och knäskålen.', group: 'rehab', icon: '🦵', color: '#b07cff' },
  { id: 'axel', name: 'Axel', description: 'Impingement, rotatorkuff och stel axel.', group: 'rehab', icon: '💪', color: '#b07cff' },
  { id: 'nacke', name: 'Nacke och övre rygg', description: 'Stel nacke, spänningar och hållning.', group: 'rehab', icon: '🧘', color: '#b07cff' },
  { id: 'hoft', name: 'Höft och ljumske', description: 'Höftböjare, ljumskar och sätesmuskler.', group: 'rehab', icon: '🦴', color: '#b07cff' },
  { id: 'fot', name: 'Fot, vad och hälsena', description: 'Hälsenan, hälsporre, vadkramp och fotled.', group: 'rehab', icon: '🦶', color: '#b07cff' },
];

export const forumGroups: { id: ForumGroup; name: string; description: string }[] = [
  { id: 'traning', name: 'Träning', description: 'Dela pass och diskutera träning.' },
  { id: 'rehab', name: 'Rehab', description: 'Ett forum per kroppsdel. Dela övningar och erfarenheter.' },
];

export function getForum(id: string | undefined): Forum | undefined {
  return forums.find((f) => f.id === id);
}
