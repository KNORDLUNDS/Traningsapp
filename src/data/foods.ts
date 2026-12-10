/**
 * Livsmedel som kostschemana bygger på. Näringsvärden per 100 g, ungefärliga
 * och avrundade (efter Livsmedelsverkets livsmedelsdatabas och vanliga
 * förpackningar). Råvaror anges okokta/råa om inget annat står.
 */

export type Food = {
  name: string;
  /** Enheten som visas i schemat, t.ex. "g", "dl", "st". */
  unit: 'g' | 'dl' | 'st' | 'msk' | 'skiva' | 'skopa' | 'näve';
  /** Gram per enhet (1 för "g"). */
  grams: number;
  /** Per 100 g: kcal, protein, kolhydrater, fett. */
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  /** Visa bara hela enheter (t.ex. ägg). */
  whole?: boolean;
};

const f = (
  name: string,
  unit: Food['unit'],
  grams: number,
  kcal: number,
  protein: number,
  carbs: number,
  fat: number,
  whole?: boolean,
): Food => ({ name, unit, grams, kcal, protein, carbs, fat, whole });

export const foods = {
  // Frukost och mejeri
  havregryn: f('havregryn', 'dl', 35, 370, 13, 59, 7),
  musli: f('müsli utan tillsatt socker', 'dl', 45, 370, 10, 62, 8),
  mjolk: f('mellanmjölk', 'dl', 100, 46, 3.5, 4.8, 1.5),
  sojadryck: f('sojadryck', 'dl', 100, 39, 3.3, 2.5, 1.8),
  kvarg: f('kvarg naturell', 'g', 1, 63, 11, 4, 0.2),
  skyr: f('skyr naturell', 'g', 1, 64, 11, 4, 0.2),
  yoghurt: f('naturell yoghurt 3 %', 'dl', 100, 60, 3.5, 4.5, 3),
  sojayoghurt: f('sojayoghurt naturell', 'dl', 100, 50, 4, 2, 2.3),
  keso: f('keso', 'g', 1, 98, 12.5, 3, 4),
  agg: f('ägg', 'st', 60, 140, 12.5, 0.7, 10, true),
  ost: f('ost 17 %', 'skiva', 10, 280, 27, 0, 17),
  lagrad: f('lagrad ost 31 %', 'g', 1, 400, 25, 0, 33),
  feta: f('fetaost', 'g', 1, 260, 14, 1, 21),
  palagg: f('kalkon-/skinkpålägg', 'skiva', 10, 105, 20, 2, 2),
  protein: f('proteinpulver (vassle)', 'skopa', 30, 380, 75, 8, 6),
  veganprotein: f('proteinpulver (ärt/soja)', 'skopa', 30, 380, 75, 6, 7),

  // Bröd och spannmål
  brod: f('fullkornsbröd', 'skiva', 35, 240, 9, 41, 3.5),
  knacke: f('knäckebröd', 'st', 13, 340, 10, 60, 2),
  wrap: f('fullkornstortilla', 'st', 60, 300, 8, 48, 7),
  riskakor: f('riskakor', 'st', 8, 385, 8, 80, 3),
  ris: f('ris (okokt)', 'g', 1, 355, 7, 78, 0.6),
  pasta: f('fullkornspasta (okokt)', 'g', 1, 345, 13, 64, 2.5),
  quinoa: f('quinoa (okokt)', 'g', 1, 370, 14, 64, 6),
  bulgur: f('bulgur (okokt)', 'g', 1, 350, 12, 70, 1.5),
  potatis: f('potatis', 'g', 1, 75, 2, 16, 0.1),
  sotpotatis: f('sötpotatis', 'g', 1, 86, 1.6, 20, 0.1),

  // Protein
  kyckling: f('kycklingfilé', 'g', 1, 110, 23, 0, 1.5),
  kalkon: f('kalkonfärs', 'g', 1, 130, 20, 0, 5.5),
  notfars: f('nötfärs 10 %', 'g', 1, 175, 20, 0, 10),
  entrecote: f('entrecote/ryggbiff', 'g', 1, 220, 21, 0, 15),
  flaskkott: f('fläskkarré', 'g', 1, 190, 20, 0, 12),
  bacon: f('bacon', 'skiva', 15, 400, 14, 0, 38),
  lever: f('kycklinglever', 'g', 1, 120, 18, 1, 4.5),
  makrill: f('makrill', 'g', 1, 240, 19, 0, 18),
  lax: f('laxfilé', 'g', 1, 200, 20, 0, 13),
  torsk: f('torskfilé', 'g', 1, 75, 17, 0, 0.6),
  tonfisk: f('tonfisk i vatten', 'g', 1, 110, 25, 0, 1),
  rakor: f('räkor (skalade)', 'g', 1, 75, 17, 0, 0.8),
  tofu: f('tofu', 'g', 1, 130, 13, 2, 8),
  sojafars: f('sojafärs (fryst)', 'g', 1, 120, 16, 4, 4),
  linser: f('röda linser (torra)', 'g', 1, 340, 24, 50, 1.5),
  kikartor: f('kikärtor (kokta)', 'g', 1, 140, 7.5, 18, 2.5),
  bonor: f('svarta bönor (kokta)', 'g', 1, 130, 8.5, 18, 0.6),
  hummus: f('hummus', 'msk', 15, 250, 7, 14, 18),

  // Frukt, grönt och fett
  banan: f('banan', 'st', 120, 89, 1.1, 20, 0.3),
  apple: f('äpple', 'st', 150, 52, 0.3, 12, 0.2),
  bar: f('bär (frysta)', 'dl', 50, 50, 0.8, 10, 0.5),
  dadlar: f('dadlar', 'st', 8, 280, 2, 66, 0.4),
  russin: f('russin', 'msk', 12, 300, 3, 70, 0.5),
  honung: f('honung', 'msk', 20, 300, 0.3, 80, 0),
  gronsaker: f('grönsaker/sallad', 'g', 1, 30, 1.5, 4.5, 0.3),
  broccoli: f('broccoli', 'g', 1, 35, 3, 4, 0.4),
  wokgront: f('wokgrönsaker (frysta)', 'g', 1, 40, 2, 6, 0.3),
  krossade: f('krossade tomater', 'g', 1, 25, 1.2, 4, 0.2),
  avokado: f('avokado', 'st', 140, 160, 2, 2, 15),
  olja: f('olivolja/rapsolja', 'msk', 10, 900, 0, 0, 100),
  smor: f('smör', 'msk', 10, 740, 0.5, 0.5, 82),
  gradde: f('vispgrädde', 'dl', 100, 340, 2, 3, 36),
  oliver: f('oliver', 'g', 1, 150, 1, 2, 15),
  notter: f('nötter/mandlar', 'näve', 30, 600, 21, 8, 52),
  jordnotssmor: f('jordnötssmör', 'msk', 15, 600, 25, 15, 50),
  fron: f('chiafrön/linfrö', 'msk', 10, 490, 18, 8, 33),
  sportdryck: f('sportdryck', 'dl', 100, 25, 0, 6, 0),
} satisfies Record<string, Food>;

export type FoodId = keyof typeof foods;
