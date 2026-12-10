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
};

export const PREMIUM_AREAS: PremiumArea[] = [
  {
    route: 'utmaningar',
    title: 'Utmaningar',
    description: 'Be a Navy SEAL, Ultraveckan, Julkalendern och nya utmaningar när de kommer.',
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
  { title: 'Forum och Min träning', description: 'Diskutera, dela pass och följ andra.' },
];

/**
 * Hör skärmen (route-namnet i Expo Router, t.ex. "kost/fasta", "utmaningar/[id]/index",
 * "(tabs)/kost" eller bara "kost") till ett Premium-område?
 */
export function premiumAreaForRoute(routeName: string): PremiumArea | null {
  const first = routeName
    .split('/')
    .filter((part) => part && !part.startsWith('('))[0];
  return PREMIUM_AREAS.find((a) => a.route === first) ?? null;
}
