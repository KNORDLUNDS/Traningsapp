/**
 * Fasta: olika långa fastor och vad som händer i kroppen under tiden.
 * Tiderna för faserna är ungefärliga och varierar mellan personer.
 */

export type FastLevel = 'Nybörjare' | 'Van' | 'Erfaren' | 'Extrem';

export type FastProtocol = {
  id: string;
  name: string;
  /** Timmar utan mat. */
  hours: number;
  level: FastLevel;
  tagline: string;
  about: string;
  /** Extra varning för långa fastor. */
  warning?: string;
};

export const fastProtocols: FastProtocol[] = [
  {
    id: '12-12',
    name: '12:12',
    hours: 12,
    level: 'Nybörjare',
    tagline: 'Ingen mat mellan kvällsmat och frukost',
    about: 'Den enklaste början: sluta äta efter middagen klockan 19 och ät frukost klockan 7. Det mesta sover du dig igenom.',
  },
  {
    id: '14-10',
    name: '14:10',
    hours: 14,
    level: 'Nybörjare',
    tagline: 'Lite senare frukost',
    about: 'Ett lagom steg upp från 12:12. Skjut på frukosten ett par timmar och drick vatten, kaffe eller te på morgonen.',
  },
  {
    id: '16-8',
    name: '16:8',
    hours: 16,
    level: 'Van',
    tagline: 'Hoppa över frukosten',
    about: 'Den populäraste varianten. Ät mellan 12 och 20 och fasta resten av dygnet. Fungerar ihop med kostschemat Periodisk fasta 16:8.',
  },
  {
    id: '18-6',
    name: '18:6',
    hours: 18,
    level: 'Van',
    tagline: 'Sex timmars ätfönster',
    about: 'Ät mellan 14 och 20. Nu blir det svårare att få i sig nog med protein, så gör varje måltid proteinrik.',
  },
  {
    id: '20-4',
    name: '20:4',
    hours: 20,
    level: 'Erfaren',
    tagline: 'Krigardieten',
    about: 'Fyra timmars ätfönster på kvällen. Passar ihop med kostschemat Krigardieten.',
  },
  {
    id: 'omad',
    name: 'OMAD 23:1',
    hours: 23,
    level: 'Erfaren',
    tagline: 'En måltid om dagen',
    about: 'Allt du äter under dygnet äts i en enda måltid. Kräver planering för att få i sig nog med energi och protein.',
  },
  {
    id: '24h',
    name: '24 timmar',
    hours: 24,
    level: 'Erfaren',
    tagline: 'Middag till middag',
    about: 'Ät middag, och sedan inget förrän middagen nästa dag. Görs ofta en eller två gånger i veckan ("Eat-Stop-Eat").',
    warning: 'Undvik tunga pass under fastan. Salta lite extra och drick mycket.',
  },
  {
    id: '36h',
    name: '36 timmar',
    hours: 36,
    level: 'Extrem',
    tagline: 'Hoppa över en hel dag',
    about: 'Middag dag 1, ingen mat dag 2, frukost dag 3. En rejäl utmaning för den som är van vid kortare fastor.',
    warning:
      'Bara för friska vuxna som är vana vid fasta. Ingen hård träning. Avbryt om du blir yr, får hjärtklappning eller mår dåligt.',
  },
  {
    id: '48h',
    name: '48 timmar',
    hours: 48,
    level: 'Extrem',
    tagline: 'Två dygn',
    about: 'Två hela dygn på vatten, kaffe, te och buljong. Bryt fastan försiktigt med en liten måltid.',
    warning:
      'Bara för friska vuxna som är vana vid fasta. Ingen träning utöver promenader. Drick buljong eller ta salt för att få i dig natrium. Avbryt direkt om du blir yr, svimfärdig eller får hjärtklappning.',
  },
  {
    id: '72h',
    name: '72 timmar',
    hours: 72,
    level: 'Extrem',
    tagline: 'Tre dygn',
    about: 'Den längsta fastan i appen. Tre dygn utan mat ger en ordentlig prövning av både kropp och huvud.',
    warning:
      'Prata med en läkare först. Inte om du tar mediciner, har en sjukdom, är under 18 eller väger lite. Ingen träning. Salt, magnesium och mycket vatten. Avbryt direkt om du mår dåligt. Bryt fastan med små portioner under en dag.',
  },
];

/** Vad som händer i kroppen, ungefär, timme för timme. */
export const fastStages: { hour: number; title: string; text: string }[] = [
  { hour: 0, title: 'Matsmältning', text: 'Kroppen tar hand om den senaste måltiden. Blodsockret och insulinet är högt.' },
  { hour: 4, title: 'Blodsockret sjunker', text: 'Maten är smält och insulinet går ner. Kroppen börjar ta av sina sockerlager i levern.' },
  { hour: 12, title: 'Fettförbränning', text: 'Sockerlagren i levern börjar ta slut och kroppen tar mer och mer energi från fett.' },
  { hour: 16, title: 'Mer fett som bränsle', text: 'Fettförbränningen är i full gång. Hungern kommer ofta i vågor, och går över om du dricker något.' },
  { hour: 18, title: 'Ketoner', text: 'Levern börjar göra ketoner av fett. Många känner sig klarare i huvudet här.' },
  { hour: 24, title: 'Ett dygn', text: 'Sockerlagren i levern är i stort sett tomma. Kroppen städar mer i cellerna (autofagi).' },
  { hour: 36, title: 'Djup ketos', text: 'Ketonerna stiger tydligt och hungern brukar bli lugnare än under första dygnet.' },
  { hour: 48, title: 'Två dygn', text: 'Tillväxthormonet är förhöjt, vilket hjälper kroppen att spara muskler.' },
  { hour: 72, title: 'Tre dygn', text: 'Kroppen har ställt om helt till fett och ketoner. Dags att bryta fastan försiktigt.' },
];

export function stageAt(hours: number) {
  let current = fastStages[0];
  for (const s of fastStages) if (hours >= s.hour) current = s;
  const next = fastStages.find((s) => s.hour > hours);
  return { current, next };
}

export function getFastProtocol(id?: string | null): FastProtocol | undefined {
  return fastProtocols.find((p) => p.id === id);
}

export const levelColors: Record<FastLevel, string> = {
  Nybörjare: '#a6d84f',
  Van: '#35c2b0',
  Erfaren: '#f2c14e',
  Extrem: '#ff5c5c',
};
