/**
 * Frågorna man får direkt efter att man skapat ett konto, och vad appen föreslår utifrån svaren.
 * Svaren går att ändra senare under "Mina mål" på startsidan.
 */

export type MainGoalId = 'muskler' | 'styrka' | 'vikt' | 'kondition' | 'utmaning' | 'rehab' | 'halsa';
export type LevelId = 'nyborjare' | 'lite' | 'van' | 'erfaren';

export type Goals = {
  main: MainGoalId;
  /** Andra saker man också vill få ut av träningen. */
  extra: MainGoalId[];
  level: LevelId;
  daysPerWeek: number; // 1–6, 6 betyder 6 eller fler
  minutesPerSession: number;
  sports: string[]; // id:n från SPORTS i src/lib/profileTypes.ts
  /** Ett konkret mål med egna ord, t.ex. "Springa 10 km under 50 min". Kan vara tomt. */
  text: string;
  answeredAt: string; // ISO
};

export const MAIN_GOALS: { id: MainGoalId; icon: string; title: string; description: string; example: string; sports: string[] }[] = [
  { id: 'muskler', icon: '💪', title: 'Bygga muskler', description: 'Se större och mer vältränad ut', example: 'T.ex. gå upp 3 kg muskler till sommaren', sports: ['styrka'] },
  { id: 'styrka', icon: '🏋️', title: 'Bli starkare', description: 'Lyfta tyngre i basövningarna', example: 'T.ex. bänka 100 kg', sports: ['styrka'] },
  { id: 'vikt', icon: '⚖️', title: 'Gå ner i vikt', description: 'Tappa fett och känna sig lättare', example: 'T.ex. gå ner 8 kg till midsommar', sports: ['styrka', 'kondition'] },
  { id: 'kondition', icon: '🏃', title: 'Bättre kondition', description: 'Springa längre och snabbare', example: 'T.ex. springa en mil under 50 minuter', sports: ['lopning', 'kondition'] },
  { id: 'utmaning', icon: '🔥', title: 'Klara en utmaning', description: 'T.ex. Be a Navy SEAL eller Ultraveckan', example: 'T.ex. klara PST-testet med marginal', sports: ['utmaningar', 'styrka', 'lopning'] },
  { id: 'rehab', icon: '🩹', title: 'Komma tillbaka efter skada', description: 'Rehab och träna utan att det gör ont', example: 'T.ex. springa utan knäsmärta igen', sports: ['rehab', 'rorlighet'] },
  { id: 'halsa', icon: '🙂', title: 'Må bättre och orka mer', description: 'Träna regelbundet för hälsan', example: 'T.ex. träna tre gånger i veckan hela vintern', sports: ['styrka', 'kondition'] },
];

export const LEVELS: { id: LevelId; title: string; description: string }[] = [
  { id: 'nyborjare', title: 'Nybörjare', description: 'Har inte tränat regelbundet tidigare' },
  { id: 'lite', title: 'Har tränat lite', description: 'Tränat av och till, eller varit borta ett tag' },
  { id: 'van', title: 'Van', description: 'Tränar regelbundet sedan minst ett år' },
  { id: 'erfaren', title: 'Mycket erfaren', description: 'Tränat seriöst i flera år' },
];

export const DAYS_OPTIONS = [1, 2, 3, 4, 5, 6];
export const MINUTES_OPTIONS = [30, 45, 60, 90];

export const GOAL_TEXT_MAX = 200;

export const daysLabel = (d: number) => (d >= 6 ? '6+' : String(d));

export function mainGoal(id: MainGoalId) {
  return MAIN_GOALS.find((g) => g.id === id) ?? MAIN_GOALS[0];
}

export function levelTitle(id: LevelId) {
  return LEVELS.find((l) => l.id === id)?.title ?? '';
}

/** Kort text om målet, används på startsidan och som "Mitt mål just nu" i profilen om man inte skrev något eget. */
export function goalHeadline(g: Goals): string {
  return g.text.trim() || mainGoal(g.main).title;
}

/** Träningsformer som passar målen, så att man inte behöver klicka i dem själv. */
export function suggestedSports(main: MainGoalId, extra: MainGoalId[]): string[] {
  const out: string[] = [];
  for (const id of [main, ...extra]) for (const s of mainGoal(id).sports) if (!out.includes(s)) out.push(s);
  return out;
}

export type Suggestion = {
  icon: string;
  title: string;
  text: string;
  /** Split som kan väljas direkt från förslaget. */
  splitId?: string;
  /** Skärm att öppna. */
  route?: string;
  action?: string;
};

/** Vilken styrkesplit passar antal pass i veckan och vana? Id:n finns i src/data/splits.ts. */
export function suggestedSplit(g: Pick<Goals, 'daysPerWeek' | 'level'>): string {
  if (g.daysPerWeek <= 3) return 'helkropp';
  if (g.daysPerWeek === 4 || g.level === 'nyborjare') return 'over-under';
  return 'ppl';
}

/** Förslag på hur man kommer igång, utifrån svaren. */
export function suggestions(g: Goals): Suggestion[] {
  const all = [g.main, ...g.extra];
  const wantsStrength = g.sports.includes('styrka') || all.some((x) => x === 'muskler' || x === 'styrka');
  const wantsRunning = g.sports.includes('lopning') || g.sports.includes('kondition') || all.includes('kondition');
  const out: Suggestion[] = [];
  const beginner = g.level === 'nyborjare' || g.level === 'lite';

  // Hur passen fördelas mellan styrka och löpning när man vill båda.
  let strengthDays = g.daysPerWeek;
  let runDays = 0;
  if (wantsStrength && wantsRunning) {
    const runFirst = g.main === 'kondition';
    runDays = Math.max(1, Math.round(g.daysPerWeek * (runFirst ? 0.6 : 0.4)));
    strengthDays = Math.max(1, g.daysPerWeek - runDays);
    if (g.daysPerWeek === 1) {
      strengthDays = runFirst ? 0 : 1;
      runDays = runFirst ? 1 : 0;
    }
  } else if (wantsRunning) {
    runDays = g.daysPerWeek;
    strengthDays = 0;
  }

  if (g.main === 'rehab') {
    out.push({
      icon: '🩹',
      title: 'Börja med rehab',
      text: 'Under Recovery finns rehabprogram för vanliga skador, med pass och logg. Gör inget som gör ont, och ta hjälp av en fysioterapeut om skadan är ny eller inte blir bättre.',
    });
  }

  if (g.main === 'utmaning' || g.extra.includes('utmaning')) {
    out.push({
      icon: '🔥',
      title: 'Kolla kraven för utmaningen',
      text: beginner
        ? 'Under Utmaningar ser du grundkraven för t.ex. Be a Navy SEAL. Bygg en bas med styrka och löpning några veckor innan du gör testet.'
        : 'Under Utmaningar finns Be a Navy SEAL, Ultraveckan och Julkalendern. Gör grundtestet för att se var du står.',
    });
  }

  if (wantsStrength && strengthDays > 0) {
    const splitId = suggestedSplit({ daysPerWeek: strengthDays, level: g.level });
    const name = splitId === 'helkropp' ? 'Helkropp' : splitId === 'over-under' ? 'Överkropp / underkropp' : 'Push / pull / ben';
    const reps =
      g.main === 'styrka'
        ? 'Lägg fokus på basövningarna med tunga set på 3–6 reps.'
        : g.main === 'muskler'
          ? 'Kör 8–12 reps och öka vikten lite när du klarar alla set.'
          : 'Kör lugnt de första veckorna och lär dig tekniken.';
    out.push({
      icon: '🏋️',
      title: `Styrka ${strengthDays} ${strengthDays === 1 ? 'gång' : 'gånger'} i veckan: ${name}`,
      text: `${name} passar ${strengthDays} styrkepass i veckan. ${reps}`,
      splitId,
      action: `Välj ${name}`,
    });
  }

  if (wantsRunning && runDays > 0) {
    const text = beginner
      ? `Börja med lugna pass där du kan prata, gärna med gåpauser. Öka inte mer än cirka 10 % i veckan.`
      : g.main === 'kondition'
        ? `Kör de flesta passen lugnt och ett av dem som tempopass eller intervaller.`
        : `Lugna pass räcker långt. Lägg in intervaller när det känns lätt.`;
    out.push({
      icon: '🏃',
      title: `Löpning ${runDays} ${runDays === 1 ? 'gång' : 'gånger'} i veckan`,
      text,
      route: '/lopning',
      action: 'Till löpningen',
    });
  }

  if (all.includes('vikt')) {
    out.push({
      icon: '🥗',
      title: 'Kosten gör mest skillnad',
      text: 'För viktnedgång betyder maten mer än träningen. Under Kost får du ett kostschema anpassat efter dig.',
    });
  }

  if (g.minutesPerSession <= 30) {
    out.push({
      icon: '⏱️',
      title: 'Korta pass funkar',
      text: 'Med 30 minuter: välj färre övningar och korta vilan. Hellre ett kort pass än inget.',
    });
  }

  if (out.length === 0) {
    out.push({
      icon: '✅',
      title: 'Kom igång',
      text: `Sikta på ${g.daysPerWeek} pass i veckan och logga dem i appen så ser du hur det går.`,
    });
  }

  return out;
}
