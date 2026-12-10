/**
 * Vad som är gratis och vad som kräver Premium.
 *
 * Vill du flytta något mellan gratis och Premium räcker det att ändra här:
 * PREMIUM_AREAS styr både vilka skärmar som låses och vad som står på Premium-sidan.
 */

export const PREMIUM_PRICE_SEK = 99;
export const PREMIUM_PRICE_LABEL = `${PREMIUM_PRICE_SEK} kr/månad`;
/** Produktens id i App Store Connect och Google Play Console. */
export const PREMIUM_PRODUCT_ID = 'premium_monthly';

export type PremiumArea = {
  /** Första delen av sökvägen, t.ex. "kost" låser /kost, /kost/fasta, /kost/[id] ... */
  route: string;
  title: string;
  description: string;
  /**
   * Gratis smakprov: id:n (route-parametern [id]) som är öppna för alla. Har området sådana är
   * även översikten (t.ex. fliken Utmaningar) öppen, så att man hittar till smakprovet.
   */
  freeIds?: string[];
};

export const PREMIUM_AREAS: PremiumArea[] = [
  {
    route: 'utmaningar',
    title: 'Utmaningar',
    description: 'Be a Navy SEAL, Ultraveckan och nya utmaningar när de kommer. Julkalendern är gratis.',
    freeIds: ['julkalendern'],
  },
  {
    route: 'kost',
    title: 'Kost',
    description: 'Kostscheman anpassade efter dig, måltidsplaner och fasta.',
  },
  {
    route: 'recovery',
    title: 'Recovery',
    description: 'Rehabprogram för vanliga skador, med pass och logg.',
  },
];

export const FREE_FEATURES: { title: string; description: string }[] = [
  { title: 'Styrketräning', description: 'Splits, passloggning, historik och framsteg per övning.' },
  { title: 'Löpning', description: 'GPS, tempopass, intervaller och rekord.' },
  { title: 'Julkalendern', description: 'Ett smakprov på utmaningarna: 1 km 1 december, 24 km på julafton.' },
  { title: 'Forum och Min träning', description: 'Diskutera, dela pass och följ andra.' },
];

/**
 * Är skärmen låst bakom Premium? Ger i så fall området, annars null.
 * routeName är route-namnet i Expo Router, t.ex. "kost/fasta", "utmaningar/[id]/index",
 * "(tabs)/kost" eller bara "kost". params är skärmens parametrar (för [id]).
 */
export function premiumAreaForRoute(routeName: string, params?: object): PremiumArea | null {
  const parts = routeName.split('/').filter((part) => part && !part.startsWith('('));
  const area = PREMIUM_AREAS.find((a) => a.route === parts[0]);
  if (!area) return null;
  if (area.freeIds?.length) {
    // Översikten är öppen så att smakprovet går att hitta.
    if (!parts.includes('[id]')) return null;
    const id = (params as { id?: unknown } | undefined)?.id;
    if (typeof id === 'string' && area.freeIds.includes(id)) return null;
  }
  return area;
}

/** Är just den här utmaningen (eller annat id i ett område) gratis? Bra för att visa lås i listor. */
export function isFreeInArea(route: string, id: string): boolean {
  const area = PREMIUM_AREAS.find((a) => a.route === route);
  return !area || (area.freeIds?.includes(id) ?? false);
}
