import type { FoodId } from './foods';

/**
 * Kostscheman. Varje schema har två menyer (dag A och dag B) som växlar
 * dag för dag. Mängderna i menyerna är en utgångspunkt: appen räknar ut ditt
 * energibehov och skalar portionerna så att dagen hamnar på rätt antal kcal.
 *
 * På vilodagar tas måltider markerade `trainingOnly` bort (t.ex. mat runt
 * passet) och resten skalas till vilodagens energibehov.
 */

export type MealItem = [FoodId, number];

export type Meal = {
  name: string;
  time: string;
  items: MealItem[];
  /** Kort tips om tillagning eller när måltiden passar. */
  note?: string;
  /** Bara på träningsdagar (före/efter passet). */
  trainingOnly?: boolean;
};

export type Menu = { name: string; meals: Meal[] };

export type DietGoal = 'Bygga' | 'Gå ner' | 'Hålla vikten' | 'Prestera' | 'Testa';

export type DietPlan = {
  id: string;
  name: string;
  goal: DietGoal;
  tagline: string;
  about: string;
  /** kcal i förhållande till ditt underhållsbehov (TDEE). */
  kcal: { training: number; rest: number };
  /** Protein i gram per kilo kroppsvikt. */
  proteinPerKg: number;
  /** Andel av energin från fett (0–1). Resten blir kolhydrater. */
  fatShare: number;
  /** Tak för kolhydrater i gram (keto, carnivore). Resten av energin blir fett. */
  maxCarbs?: number;
  /** Ärlig kommentar om vad forskningen säger (för trenddieterna). */
  science?: string;
  /** Passar dig som ... */
  fits: string[];
  tips: string[];
  menus: [Menu, Menu];
};

export const diets: DietPlan[] = [
  // ------------------------------------------------------------- Bygga muskler
  {
    id: 'bygga',
    name: 'Bygga muskler',
    goal: 'Bygga',
    tagline: 'Lite överskott, mycket protein',
    about:
      'Ett litet kaloriöverskott ger kroppen material att bygga muskler utan att du lägger på dig onödigt mycket fett. Sikta på att gå upp 0,25–0,5 kg i månaden. Går vikten inte upp på tre veckor: lägg till en mellanmål.',
    kcal: { training: 350, rest: 150 },
    proteinPerKg: 2.0,
    fatShare: 0.27,
    fits: ['Du styrketränar 3–5 gånger i veckan', 'Du vill bli större och starkare', 'Du har svårt att gå upp i vikt'],
    tips: [
      'Fördela proteinet på 4–5 måltider, 30–50 g per gång.',
      'Ät ett mål med kolhydrater och protein 1–3 timmar före passet.',
      'Väg dig samma morgon varje vecka och titta på snittet över en månad.',
      'Sov 7–9 timmar. Musklerna byggs när du vilar.',
    ],
    menus: [
      {
        name: 'Dag A',
        meals: [
          {
            name: 'Frukost',
            time: '07:00',
            items: [['havregryn', 2], ['mjolk', 3], ['banan', 1], ['agg', 3], ['jordnotssmor', 1]],
            note: 'Gröt kokad på mjölk med banan och jordnötssmör. Ägg vid sidan av.',
          },
          {
            name: 'Lunch',
            time: '12:00',
            items: [['kyckling', 175], ['ris', 100], ['broccoli', 150], ['olja', 1]],
            note: 'Matlåda: kyckling, ris och broccoli.',
          },
          {
            name: 'Före passet',
            time: '15:30',
            items: [['brod', 2], ['palagg', 4], ['ost', 2], ['apple', 1]],
            trainingOnly: true,
          },
          {
            name: 'Middag',
            time: '18:30',
            items: [['notfars', 150], ['pasta', 110], ['krossade', 200], ['gronsaker', 100]],
            note: 'Pasta med köttfärssås.',
          },
          {
            name: 'Kvällsmål',
            time: '21:00',
            items: [['kvarg', 250], ['bar', 1], ['musli', 1], ['notter', 0.5]],
          },
        ],
      },
      {
        name: 'Dag B',
        meals: [
          {
            name: 'Frukost',
            time: '07:00',
            items: [['skyr', 200], ['musli', 1.5], ['bar', 1], ['brod', 2], ['ost', 2], ['agg', 2]],
          },
          {
            name: 'Lunch',
            time: '12:00',
            items: [['lax', 150], ['potatis', 300], ['gronsaker', 150], ['olja', 0.5]],
            note: 'Ugnslax med kokt potatis och sallad.',
          },
          {
            name: 'Efter passet',
            time: '17:00',
            items: [['protein', 1], ['mjolk', 3], ['banan', 1]],
            note: 'Skaka ihop eller mixa till en smoothie.',
            trainingOnly: true,
          },
          {
            name: 'Middag',
            time: '19:00',
            items: [['kyckling', 175], ['wrap', 2], ['bonor', 100], ['gronsaker', 150], ['avokado', 0.5]],
            note: 'Kycklingwraps med bönor, grönsaker och avokado.',
          },
          {
            name: 'Kvällsmål',
            time: '21:30',
            items: [['keso', 200], ['knacke', 2], ['jordnotssmor', 1]],
          },
        ],
      },
    ],
  },

  // ------------------------------------------------------------ Gå ner i fett
  {
    id: 'deff',
    name: 'Gå ner i fett',
    goal: 'Gå ner',
    tagline: 'Underskott som sparar musklerna',
    about:
      'Ett måttligt underskott på 400–600 kcal ger ungefär 0,5 kg viktnedgång i veckan. Mycket protein och fortsatt styrketräning gör att det är fett och inte muskler som försvinner. Mycket grönsaker gör att du blir mätt.',
    kcal: { training: -400, rest: -550 },
    proteinPerKg: 2.2,
    fatShare: 0.25,
    fits: ['Du vill gå ner i vikt i lugn takt', 'Du vill behålla styrkan', 'Du vill bli mer definierad'],
    tips: [
      'Börja varje måltid med grönsakerna och proteinet.',
      'Drick ett stort glas vatten till varje mål.',
      'Planera in en friare måltid i veckan och räkna med den.',
      'Gå ner högst 1 % av kroppsvikten per vecka, annars försvinner muskler.',
      'Planar vikten ut i tre veckor: dra av 100–200 kcal eller gå mer.',
    ],
    menus: [
      {
        name: 'Dag A',
        meals: [
          {
            name: 'Frukost',
            time: '07:00',
            items: [['agg', 3], ['brod', 1], ['gronsaker', 100], ['kvarg', 150], ['bar', 1]],
            note: 'Äggröra eller kokta ägg, smörgås och kvarg med bär.',
          },
          {
            name: 'Lunch',
            time: '12:00',
            items: [['kyckling', 175], ['quinoa', 50], ['gronsaker', 250], ['feta', 30]],
            note: 'Stor sallad med kyckling, quinoa och fetaost.',
          },
          {
            name: 'Mellanmål',
            time: '15:00',
            items: [['skyr', 200], ['apple', 1]],
          },
          {
            name: 'Efter passet',
            time: '17:30',
            items: [['protein', 1], ['banan', 1]],
            trainingOnly: true,
          },
          {
            name: 'Middag',
            time: '19:00',
            items: [['torsk', 200], ['potatis', 250], ['broccoli', 200], ['olja', 1]],
            note: 'Ugnsbakad torsk med potatis och broccoli.',
          },
        ],
      },
      {
        name: 'Dag B',
        meals: [
          {
            name: 'Frukost',
            time: '07:00',
            items: [['havregryn', 1], ['mjolk', 2], ['protein', 1], ['bar', 1]],
            note: 'Proteingröt: rör ner pulvret när gröten svalnat lite.',
          },
          {
            name: 'Lunch',
            time: '12:00',
            items: [['kalkon', 150], ['ris', 60], ['wokgront', 250], ['olja', 0.5]],
            note: 'Wok med kalkonfärs och grönsaker.',
          },
          {
            name: 'Mellanmål',
            time: '15:00',
            items: [['keso', 150], ['knacke', 2], ['gronsaker', 100]],
          },
          {
            name: 'Före passet',
            time: '16:30',
            items: [['banan', 1], ['riskakor', 2]],
            trainingOnly: true,
          },
          {
            name: 'Middag',
            time: '19:00',
            items: [['kyckling', 175], ['sotpotatis', 250], ['gronsaker', 200], ['avokado', 0.25]],
            note: 'Kyckling med rostad sötpotatis och sallad.',
          },
        ],
      },
    ],
  },

  // --------------------------------------------------------------- Balans
  {
    id: 'balans',
    name: 'Balans',
    goal: 'Hålla vikten',
    tagline: 'Tallriksmodellen för dig som tränar',
    about:
      'Ät så att vikten står still och energin räcker till träningen. Varje måltid följer tallriksmodellen: en tredjedel protein, en tredjedel kolhydrater och en tredjedel grönsaker. Ett bra schema om du inte vill räkna så mycket.',
    kcal: { training: 150, rest: -150 },
    proteinPerKg: 1.6,
    fatShare: 0.3,
    fits: ['Du är nöjd med vikten', 'Du tränar både styrka och kondition', 'Du vill äta regelbundet utan krångel'],
    tips: [
      'Ät var 3–4:e timme så håller du energin jämn.',
      'Fisk 2–3 gånger i veckan och baljväxter några gånger i veckan.',
      'Välj fullkorn när du kan.',
      'Minst 500 g frukt och grönt om dagen.',
    ],
    menus: [
      {
        name: 'Dag A',
        meals: [
          {
            name: 'Frukost',
            time: '07:00',
            items: [['yoghurt', 2], ['musli', 1], ['bar', 1], ['brod', 1], ['ost', 2], ['agg', 1]],
          },
          {
            name: 'Lunch',
            time: '12:00',
            items: [['linser', 70], ['ris', 60], ['krossade', 200], ['gronsaker', 150], ['olja', 1]],
            note: 'Linsgryta med ris och sallad.',
          },
          {
            name: 'Före passet',
            time: '16:00',
            items: [['banan', 1], ['knacke', 2], ['palagg', 3]],
            trainingOnly: true,
          },
          {
            name: 'Middag',
            time: '18:30',
            items: [['lax', 140], ['potatis', 250], ['broccoli', 150]],
            note: 'Lax, potatis och broccoli.',
          },
          {
            name: 'Kvällsmål',
            time: '21:00',
            items: [['brod', 1], ['ost', 2], ['mjolk', 2]],
          },
        ],
      },
      {
        name: 'Dag B',
        meals: [
          {
            name: 'Frukost',
            time: '07:00',
            items: [['havregryn', 1.5], ['mjolk', 2], ['apple', 1], ['fron', 1], ['agg', 2]],
          },
          {
            name: 'Lunch',
            time: '12:00',
            items: [['kyckling', 140], ['bulgur', 70], ['gronsaker', 200], ['hummus', 2]],
            note: 'Kyckling med bulgursallad och hummus.',
          },
          {
            name: 'Efter passet',
            time: '17:00',
            items: [['kvarg', 200], ['banan', 1]],
            trainingOnly: true,
          },
          {
            name: 'Middag',
            time: '19:00',
            items: [['notfars', 125], ['wrap', 2], ['gronsaker', 200], ['feta', 20]],
            note: 'Tacos med fullkornstortilla och mycket grönt.',
          },
          {
            name: 'Kvällsmål',
            time: '21:00',
            items: [['skyr', 150], ['bar', 1]],
          },
        ],
      },
    ],
  },

  // ---------------------------------------------------------- Löpning/uthållighet
  {
    id: 'uthallighet',
    name: 'Uthållighet',
    goal: 'Prestera',
    tagline: 'Kolhydrater för löpning och långa pass',
    about:
      'För dig som springer mycket. Mer kolhydrater ger fulla glykogenlager så att du orkar hålla tempot, och återhämtningen går snabbare. På dagar med långpass eller intervaller äter du mer, på vilodagar lite mindre.',
    kcal: { training: 250, rest: -150 },
    proteinPerKg: 1.6,
    fatShare: 0.25,
    fits: ['Du springer 3 gånger i veckan eller mer', 'Du tränar mot ett lopp', 'Du kör Julkalendern eller Ultraveckan'],
    tips: [
      'Ät 2–3 timmar före passet, eller en banan 30 min före.',
      'Pass över 75 min: 30–60 g kolhydrater i timmen (sportdryck, dadlar, gel).',
      'Ät kolhydrater och protein inom en timme efter hårda pass.',
      'Väg dig före och efter långpass: drick 1,5 liter per kilo du tappat.',
      'Dagen före ett lopp: lite mer ris, pasta och bröd, lite mindre fibrer.',
    ],
    menus: [
      {
        name: 'Dag A',
        meals: [
          {
            name: 'Frukost',
            time: '07:00',
            items: [['havregryn', 2], ['mjolk', 3], ['russin', 2], ['honung', 1], ['agg', 2]],
          },
          {
            name: 'Lunch',
            time: '12:00',
            items: [['kyckling', 140], ['pasta', 120], ['gronsaker', 150], ['olja', 1]],
            note: 'Pastasallad med kyckling.',
          },
          {
            name: 'Före löpningen',
            time: '16:00',
            items: [['banan', 1], ['dadlar', 3], ['brod', 1], ['honung', 0.5]],
            note: 'Lätt i magen. Under långpass: sportdryck.',
            trainingOnly: true,
          },
          {
            name: 'Efter löpningen',
            time: '18:00',
            items: [['mjolk', 4], ['protein', 1], ['banan', 1]],
            trainingOnly: true,
          },
          {
            name: 'Middag',
            time: '19:00',
            items: [['lax', 140], ['ris', 110], ['broccoli', 150]],
          },
          {
            name: 'Kvällsmål',
            time: '21:00',
            items: [['yoghurt', 2], ['musli', 1], ['bar', 1]],
          },
        ],
      },
      {
        name: 'Dag B',
        meals: [
          {
            name: 'Frukost',
            time: '07:00',
            items: [['brod', 3], ['ost', 3], ['agg', 2], ['banan', 1], ['mjolk', 2]],
          },
          {
            name: 'Lunch',
            time: '12:00',
            items: [['notfars', 125], ['potatis', 350], ['gronsaker', 150]],
            note: 'Biffar med potatis och sallad.',
          },
          {
            name: 'Före löpningen',
            time: '16:00',
            items: [['riskakor', 3], ['honung', 1], ['banan', 1]],
            trainingOnly: true,
          },
          {
            name: 'Efter löpningen',
            time: '18:00',
            items: [['kvarg', 200], ['bar', 2], ['musli', 1]],
            trainingOnly: true,
          },
          {
            name: 'Middag',
            time: '19:00',
            items: [['kyckling', 150], ['pasta', 120], ['krossade', 200], ['olja', 1]],
            note: 'Pasta med kyckling i tomatsås.',
          },
          {
            name: 'Kvällsmål',
            time: '21:00',
            items: [['havregryn', 1], ['mjolk', 2], ['apple', 1]],
          },
        ],
      },
    ],
  },

  // ---------------------------------------------------------------- Vegetarisk
  {
    id: 'vegan',
    name: 'Växtbaserad styrka',
    goal: 'Bygga',
    tagline: 'Helt vegansk, med nog protein',
    about:
      'Bygg muskler på växtbaserad kost. Baljväxter, soja och tofu står för proteinet, och genom att blanda olika proteinkällor får du alla aminosyror. Lite mer protein än vanligt kompenserar för att växtprotein tas upp något sämre.',
    kcal: { training: 250, rest: 100 },
    proteinPerKg: 1.9,
    fatShare: 0.28,
    fits: ['Du äter veganskt eller vegetariskt', 'Du vill bygga eller behålla muskler'],
    tips: [
      'Ta B12-tillskott, det finns inte naturligt i växtbaserad kost.',
      'Välj berikad sojadryck och sojayoghurt (kalcium, D-vitamin, jod).',
      'C-vitamin (frukt, paprika) till måltiden hjälper kroppen ta upp järn.',
      'Använd jodberikat salt.',
    ],
    menus: [
      {
        name: 'Dag A',
        meals: [
          {
            name: 'Frukost',
            time: '07:00',
            items: [['havregryn', 2], ['sojadryck', 3], ['veganprotein', 1], ['bar', 1], ['fron', 1]],
          },
          {
            name: 'Lunch',
            time: '12:00',
            items: [['tofu', 200], ['ris', 90], ['wokgront', 200], ['olja', 1]],
            note: 'Wok med stekt tofu och grönsaker.',
          },
          {
            name: 'Före passet',
            time: '15:30',
            items: [['brod', 2], ['hummus', 3], ['banan', 1]],
            trainingOnly: true,
          },
          {
            name: 'Middag',
            time: '18:30',
            items: [['sojafars', 175], ['pasta', 110], ['krossade', 200], ['gronsaker', 100]],
            note: 'Pasta med sojafärssås.',
          },
          {
            name: 'Kvällsmål',
            time: '21:00',
            items: [['sojayoghurt', 2], ['musli', 1], ['notter', 0.5]],
          },
        ],
      },
      {
        name: 'Dag B',
        meals: [
          {
            name: 'Frukost',
            time: '07:00',
            items: [['sojayoghurt', 2.5], ['musli', 1.5], ['bar', 1], ['brod', 1], ['hummus', 2]],
          },
          {
            name: 'Lunch',
            time: '12:00',
            items: [['linser', 90], ['ris', 70], ['krossade', 150], ['gronsaker', 150]],
            note: 'Linsdal med ris.',
          },
          {
            name: 'Före passet',
            time: '15:30',
            items: [['banan', 1], ['riskakor', 2]],
            trainingOnly: true,
          },
          {
            name: 'Mellanmål',
            time: '17:00',
            items: [['veganprotein', 1], ['sojadryck', 3], ['bar', 1]],
            note: 'Efter passet på träningsdagar.',
          },
          {
            name: 'Middag',
            time: '19:00',
            items: [['bonor', 200], ['kikartor', 100], ['wrap', 2], ['avokado', 0.5], ['gronsaker', 150]],
            note: 'Burritos med bönor, kikärtor och guacamole.',
          },
          {
            name: 'Kvällsmål',
            time: '21:30',
            items: [['knacke', 2], ['jordnotssmor', 1], ['sojadryck', 2]],
          },
        ],
      },
    ],
  },

  // ------------------------------------------------------------- SEAL-bränsle
  {
    id: 'seal',
    name: 'Bränsle för hård utbildning',
    goal: 'Prestera',
    tagline: 'Mycket energi för dubbelpass',
    about:
      'För perioder med mycket träning, som 8-veckorsprogrammet i Be a Navy SEAL eller Ultraveckan. Sex mål om dagen så att du hinner få i dig energin, med fokus på kolhydrater runt passen och protein till återhämtningen. Äter du för lite under en sådan period ökar risken för skador.',
    kcal: { training: 500, rest: 200 },
    proteinPerKg: 1.8,
    fatShare: 0.27,
    fits: ['Du tränar 8–12 pass i veckan', 'Du kör Be a Navy SEAL eller Ultraveckan', 'Du simmar, springer och styrketränar'],
    tips: [
      'Ha alltid ett mellanmål med dig: banan, nötter, smörgås.',
      'Ät något inom 30 minuter efter varje pass, särskilt mellan dubbelpass.',
      'Drick efter törst och kolla att urinen är ljus.',
      'Tappar du vikt eller orkar mindre två veckor i rad: ät mer.',
    ],
    menus: [
      {
        name: 'Dag A',
        meals: [
          {
            name: 'Frukost',
            time: '06:00',
            items: [['havregryn', 2.5], ['mjolk', 3], ['banan', 1], ['agg', 3], ['brod', 1]],
          },
          {
            name: 'Efter morgonpasset',
            time: '09:00',
            items: [['protein', 1], ['mjolk', 3], ['dadlar', 4]],
            trainingOnly: true,
          },
          {
            name: 'Lunch',
            time: '12:00',
            items: [['notfars', 175], ['ris', 120], ['gronsaker', 150], ['olja', 1]],
          },
          {
            name: 'Mellanmål',
            time: '15:00',
            items: [['brod', 2], ['jordnotssmor', 1.5], ['banan', 1]],
          },
          {
            name: 'Middag',
            time: '18:30',
            items: [['kyckling', 200], ['potatis', 400], ['broccoli', 150], ['olja', 1]],
          },
          {
            name: 'Kvällsmål',
            time: '21:00',
            items: [['kvarg', 250], ['musli', 1.5], ['bar', 1]],
          },
        ],
      },
      {
        name: 'Dag B',
        meals: [
          {
            name: 'Frukost',
            time: '06:00',
            items: [['brod', 3], ['agg', 3], ['ost', 3], ['mjolk', 3], ['apple', 1]],
          },
          {
            name: 'Efter morgonpasset',
            time: '09:00',
            items: [['skyr', 200], ['musli', 1], ['honung', 1]],
            trainingOnly: true,
          },
          {
            name: 'Lunch',
            time: '12:00',
            items: [['lax', 175], ['pasta', 120], ['gronsaker', 150]],
            note: 'Laxpasta.',
          },
          {
            name: 'Mellanmål',
            time: '15:00',
            items: [['notter', 1], ['dadlar', 4], ['banan', 1]],
          },
          {
            name: 'Middag',
            time: '18:30',
            items: [['kalkon', 175], ['ris', 110], ['bonor', 100], ['wokgront', 200], ['olja', 1]],
            note: 'Chili på kalkonfärs och bönor, med ris.',
          },
          {
            name: 'Kvällsmål',
            time: '21:00',
            items: [['brod', 2], ['palagg', 4], ['mjolk', 2]],
          },
        ],
      },
    ],
  },

  // -------------------------------------------------------- Periodisk fasta
  {
    id: 'fasta',
    name: 'Periodisk fasta 16:8',
    goal: 'Gå ner',
    tagline: 'Ät mellan 12 och 20',
    about:
      'All mat äts inom åtta timmar, mellan 12.00 och 20.00. Resten av dygnet dricker du vatten, kaffe eller te utan socker och mjölk. Det är inte fastan i sig som gör att du går ner, utan att det blir lättare att hålla ett litet underskott. Lägg gärna passet på eftermiddagen.',
    kcal: { training: -300, rest: -450 },
    proteinPerKg: 2.0,
    fatShare: 0.3,
    fits: ['Du är sällan hungrig på morgonen', 'Du tycker det är lättare med färre men större mål', 'Du vill gå ner i vikt'],
    tips: [
      'Inte för dig som har eller har haft ätstörningar, är gravid eller har diabetes.',
      'Börja med 12:12 och öka fönstret mot 16:8 under en vecka eller två.',
      'Första målet ska vara proteinrikt, det dämpar hungern resten av dagen.',
      'Tränar du på morgonen fastande: lugna pass går bra, tunga pass blir ofta sämre.',
    ],
    menus: [
      {
        name: 'Dag A',
        meals: [
          {
            name: 'Första målet',
            time: '12:00',
            items: [['agg', 3], ['brod', 2], ['ost', 2], ['gronsaker', 150], ['kvarg', 150], ['bar', 1]],
            note: 'Bryt fastan med protein och fibrer.',
          },
          {
            name: 'Före passet',
            time: '15:30',
            items: [['banan', 1], ['skyr', 150]],
            trainingOnly: true,
          },
          {
            name: 'Mellanmål',
            time: '16:00',
            items: [['apple', 1], ['notter', 0.5]],
          },
          {
            name: 'Middag',
            time: '18:00',
            items: [['kyckling', 200], ['potatis', 300], ['gronsaker', 200], ['olja', 1]],
          },
          {
            name: 'Sista målet',
            time: '19:45',
            items: [['keso', 200], ['bar', 1]],
            note: 'Därefter fasta till 12.00 i morgon.',
          },
        ],
      },
      {
        name: 'Dag B',
        meals: [
          {
            name: 'Första målet',
            time: '12:00',
            items: [['lax', 150], ['quinoa', 60], ['gronsaker', 200], ['avokado', 0.25]],
            note: 'Laxbowl med quinoa.',
          },
          {
            name: 'Efter passet',
            time: '16:30',
            items: [['protein', 1], ['mjolk', 2], ['banan', 1]],
            trainingOnly: true,
          },
          {
            name: 'Middag',
            time: '18:00',
            items: [['notfars', 150], ['ris', 70], ['wokgront', 250]],
            note: 'Köttfärswok.',
          },
          {
            name: 'Sista målet',
            time: '19:45',
            items: [['kvarg', 200], ['musli', 0.5], ['bar', 1]],
            note: 'Därefter fasta till 12.00 i morgon.',
          },
        ],
      },
    ],
  },

  // ================================================== Roliga dieter att testa

  // ---------------------------------------------------------------- Carnivore
  {
    id: 'carnivore',
    name: 'Carnivore',
    goal: 'Testa',
    tagline: 'Bara kött, fisk, ägg och smör',
    about:
      'Den mest extrema trenddieten: allt som kommer från djur och inget från växtriket. Inga grönsaker, ingen frukt, inget bröd. Fans lovar mindre sug och stabil energi, och det blir garanterat mycket protein. Kör det som ett experiment i 2–4 veckor och känn efter.',
    kcal: { training: 100, rest: -100 },
    proteinPerKg: 2.2,
    fatShare: 0.6,
    maxCarbs: 20,
    fits: ['Du vill testa något extremt', 'Du gillar kött och ägg', 'Du klarar dig utan bröd och pasta'],
    science:
      'Det finns nästan ingen forskning på carnivore. Utan växter får du inga fibrer och lite C-vitamin, folat och magnesium, och mycket mättat fett kan höja LDL-kolesterolet. Tunga intervaller och långa löppass blir ofta sämre utan kolhydrater. Kör det inte längre än några veckor, och inte alls om du har höga blodfetter eller njurproblem.',
    tips: [
      'De första 1–2 veckorna kan du känna dig trött och seg ("keto-influensa"). Salta maten ordentligt.',
      'Ät lever någon gång i veckan, den har vitaminer du annars missar.',
      'Fet fisk (lax, makrill) två gånger i veckan ger omega-3.',
      'Drick mycket vatten.',
    ],
    menus: [
      {
        name: 'Dag A',
        meals: [
          {
            name: 'Frukost',
            time: '08:00',
            items: [['agg', 4], ['bacon', 3], ['smor', 1]],
            note: 'Stekta ägg och bacon i smör.',
          },
          {
            name: 'Lunch',
            time: '12:30',
            items: [['notfars', 200], ['lagrad', 30]],
            note: 'Hamburgare utan bröd, med lagrad ost på.',
          },
          {
            name: 'Efter passet',
            time: '17:00',
            items: [['kvarg', 250]],
            note: 'Kvarg räknas: den kommer från kon.',
            trainingOnly: true,
          },
          {
            name: 'Middag',
            time: '19:00',
            items: [['entrecote', 250], ['smor', 1.5]],
            note: 'Stekt entrecote med smör. Inget mer behövs.',
          },
        ],
      },
      {
        name: 'Dag B',
        meals: [
          {
            name: 'Frukost',
            time: '08:00',
            items: [['agg', 4], ['lax', 100], ['smor', 1]],
            note: 'Äggröra med varmrökt lax.',
          },
          {
            name: 'Lunch',
            time: '12:30',
            items: [['kyckling', 200], ['lever', 75], ['smor', 1]],
            note: 'Kyckling och kycklinglever stekt i smör.',
          },
          {
            name: 'Efter passet',
            time: '17:00',
            items: [['agg', 3], ['lagrad', 30]],
            trainingOnly: true,
          },
          {
            name: 'Middag',
            time: '19:00',
            items: [['makrill', 200], ['flaskkott', 150]],
            note: 'Ugnsmakrill och en bit fläskkarré.',
          },
        ],
      },
    ],
  },

  // ---------------------------------------------------------------------- Keto
  {
    id: 'keto',
    name: 'Keto',
    goal: 'Testa',
    tagline: 'Fett som bränsle, under 30 g kolhydrater',
    about:
      'Så lite kolhydrater att kroppen går över till att bränna fett och bilda ketoner. Grönsaker som växer ovan jord, avokado, nötter, fisk, kött och ost. Många tycker att hungern blir lättare att hantera.',
    kcal: { training: 0, rest: -150 },
    proteinPerKg: 1.8,
    fatShare: 0.7,
    maxCarbs: 30,
    fits: ['Du vill testa att leva utan socker och bröd', 'Du tränar mest styrka och lugn kondition', 'Du tycker om fet mat'],
    science:
      'Keto fungerar bra för viktnedgång så länge du håller ett underskott, men inte bättre än annan kost med samma kalorier. Explosiv träning och intervaller blir ofta sämre. Den första tiden tappar du vätska, så vikten rasar snabbt i början.',
    tips: [
      'Räkna kolhydraterna de första veckorna, de smyger in i såser och mejeri.',
      'Salt, magnesium och vatten mot huvudvärk och trötthet i början.',
      'Ge det tre veckor innan du utvärderar träningen.',
    ],
    menus: [
      {
        name: 'Dag A',
        meals: [
          {
            name: 'Frukost',
            time: '07:30',
            items: [['agg', 3], ['avokado', 0.5], ['lagrad', 20], ['smor', 1]],
            note: 'Omelett med ost och avokado.',
          },
          {
            name: 'Lunch',
            time: '12:00',
            items: [['lax', 175], ['broccoli', 150], ['smor', 1]],
          },
          {
            name: 'Mellanmål',
            time: '15:30',
            items: [['notter', 1], ['lagrad', 20]],
          },
          {
            name: 'Middag',
            time: '19:00',
            items: [['kyckling', 175], ['gronsaker', 150], ['gradde', 0.5], ['olja', 1]],
            note: 'Kyckling i gräddsås med sallad.',
          },
        ],
      },
      {
        name: 'Dag B',
        meals: [
          {
            name: 'Frukost',
            time: '07:30',
            items: [['agg', 3], ['bacon', 2], ['gronsaker', 75]],
          },
          {
            name: 'Lunch',
            time: '12:00',
            items: [['notfars', 175], ['gronsaker', 150], ['feta', 40], ['oliver', 30], ['olja', 1]],
            note: 'Grekisk sallad med köttfärsbiffar.',
          },
          {
            name: 'Mellanmål',
            time: '15:30',
            items: [['kvarg', 150], ['fron', 1], ['bar', 0.5]],
          },
          {
            name: 'Middag',
            time: '19:00',
            items: [['makrill', 175], ['broccoli', 200], ['smor', 1]],
          },
        ],
      },
    ],
  },

  // ------------------------------------------------------------- Medelhavskost
  {
    id: 'medelhav',
    name: 'Medelhavskost',
    goal: 'Testa',
    tagline: 'Som på en grekisk ö',
    about:
      'Fisk, olivolja, baljväxter, grönsaker, nötter och lite fetaost. Långa luncher rekommenderas men är inte obligatoriska. Den trenddiet som har mest forskning bakom sig.',
    kcal: { training: 100, rest: -100 },
    proteinPerKg: 1.7,
    fatShare: 0.35,
    fits: ['Du vill äta gott och hälsosamt', 'Du gillar fisk och grönsaker', 'Du vill ha en kost att leva med länge'],
    science:
      'Medelhavskost är en av de mest studerade kosterna och kopplas till lägre risk för hjärt-kärlsjukdom. Den fungerar fint ihop med träning eftersom den har gott om både kolhydrater och protein.',
    tips: ['Olivolja som huvudsakligt fett.', 'Fisk minst två gånger i veckan.', 'En näve nötter om dagen.'],
    menus: [
      {
        name: 'Dag A',
        meals: [
          {
            name: 'Frukost',
            time: '07:30',
            items: [['yoghurt', 2], ['notter', 0.5], ['honung', 0.5], ['bar', 1]],
            note: 'Grekisk frukost: yoghurt, honung och valnötter.',
          },
          {
            name: 'Lunch',
            time: '12:30',
            items: [['kikartor', 150], ['bulgur', 60], ['gronsaker', 200], ['feta', 40], ['olja', 1]],
            note: 'Tabbouleh med kikärtor och feta.',
          },
          {
            name: 'Före passet',
            time: '16:00',
            items: [['brod', 1], ['hummus', 2], ['apple', 1]],
            trainingOnly: true,
          },
          {
            name: 'Middag',
            time: '19:30',
            items: [['lax', 175], ['potatis', 250], ['gronsaker', 150], ['oliver', 30], ['olja', 1]],
            note: 'Ugnslax med citron, potatis och oliver.',
          },
        ],
      },
      {
        name: 'Dag B',
        meals: [
          {
            name: 'Frukost',
            time: '07:30',
            items: [['agg', 2], ['brod', 2], ['gronsaker', 100], ['feta', 30]],
          },
          {
            name: 'Lunch',
            time: '12:30',
            items: [['rakor', 150], ['pasta', 90], ['krossade', 150], ['olja', 1]],
            note: 'Pasta med räkor, tomat och vitlök.',
          },
          {
            name: 'Efter passet',
            time: '17:30',
            items: [['yoghurt', 2], ['dadlar', 3]],
            trainingOnly: true,
          },
          {
            name: 'Middag',
            time: '19:30',
            items: [['kyckling', 175], ['quinoa', 60], ['gronsaker', 200], ['hummus', 2], ['notter', 0.5]],
            note: 'Kycklingsouvlaki med quinoasallad och hummus.',
          },
        ],
      },
    ],
  },

  // --------------------------------------------------------------------- Paleo
  {
    id: 'paleo',
    name: 'Stenålderskost',
    goal: 'Testa',
    tagline: 'Paleo: ät som en jägare',
    about:
      'Ät bara sådant som fanns före jordbruket: kött, fisk, ägg, grönsaker, rotfrukter, frukt, bär och nötter. Inget bröd, ingen pasta, inga mejeriprodukter och inget socker. Jaga gärna din egen lunch, men affären går också bra.',
    kcal: { training: 150, rest: -100 },
    proteinPerKg: 2.0,
    fatShare: 0.35,
    fits: ['Du vill äta mer obearbetad mat', 'Du klarar dig utan mjölk och bröd', 'Du gillar enkel mat'],
    science:
      'Paleo leder ofta till att man äter mindre processad mat och mer grönsaker, vilket är bra. Att utesluta mejeri gör det svårare att få kalcium, och att stenåldersfolk åt så här är en förenkling. Sötpotatis och frukt gör att du orkar träna hårt.',
    tips: ['Ät mycket rotfrukter på träningsdagar.', 'Utan mejeri: grönt, nötter och fisk med ben ger kalcium.'],
    menus: [
      {
        name: 'Dag A',
        meals: [
          {
            name: 'Frukost',
            time: '07:00',
            items: [['agg', 3], ['sotpotatis', 150], ['gronsaker', 100], ['olja', 0.5]],
            note: 'Ägg med stekt sötpotatis.',
          },
          {
            name: 'Lunch',
            time: '12:00',
            items: [['kyckling', 175], ['gronsaker', 200], ['avokado', 0.5], ['notter', 0.5]],
          },
          {
            name: 'Efter passet',
            time: '17:00',
            items: [['banan', 1], ['dadlar', 4], ['notter', 0.5]],
            trainingOnly: true,
          },
          {
            name: 'Middag',
            time: '19:00',
            items: [['entrecote', 200], ['potatis', 250], ['broccoli', 150], ['olja', 1]],
            note: 'Biff med ugnspotatis och broccoli.',
          },
        ],
      },
      {
        name: 'Dag B',
        meals: [
          {
            name: 'Frukost',
            time: '07:00',
            items: [['agg', 3], ['bar', 1.5], ['notter', 0.5]],
          },
          {
            name: 'Lunch',
            time: '12:00',
            items: [['lax', 175], ['sotpotatis', 200], ['gronsaker', 150]],
          },
          {
            name: 'Före passet',
            time: '15:30',
            items: [['apple', 1], ['banan', 1]],
            trainingOnly: true,
          },
          {
            name: 'Middag',
            time: '19:00',
            items: [['flaskkott', 200], ['wokgront', 250], ['olja', 1]],
            note: 'Fläskkarré med wokade grönsaker.',
          },
        ],
      },
    ],
  },

  // ---------------------------------------------------------- En måltid om dagen
  {
    id: 'omad',
    name: 'Krigardieten',
    goal: 'Testa',
    tagline: 'Småplock på dagen, en jättemåltid på kvällen',
    about:
      'Under dagen äter du bara lite frukt, kvarg eller ägg. På kvällen kommer en enda stor festmåltid där du äter dig mätt. Upplägget kommer från "Warrior Diet" och är inspirerat av hur krigare förr sägs ha ätit efter en dag i fält.',
    kcal: { training: -200, rest: -400 },
    proteinPerKg: 1.8,
    fatShare: 0.3,
    fits: ['Du vill ha en enkel dag utan matlådor', 'Du gillar att äta stora portioner', 'Du tränar på eftermiddagen'],
    science:
      'Det finns lite forskning på just krigardieten. Den fungerar som annan periodisk fasta: det är kalorierna som avgör. Det kan vara svårt att få i sig tillräckligt med protein på en enda måltid, och tunga morgonpass blir ofta jobbiga.',
    tips: [
      'Inte för dig som har eller har haft ätstörningar, är gravid eller har diabetes.',
      'Lägg passet sent på eftermiddagen, precis före festmåltiden.',
      'Börja festmåltiden med protein och grönsaker.',
    ],
    menus: [
      {
        name: 'Dag A',
        meals: [
          {
            name: 'Småplock',
            time: '10:00',
            items: [['apple', 1], ['kvarg', 200]],
          },
          {
            name: 'Småplock',
            time: '14:00',
            items: [['agg', 2], ['gronsaker', 100]],
          },
          {
            name: 'Före passet',
            time: '16:30',
            items: [['banan', 1]],
            trainingOnly: true,
          },
          {
            name: 'Festmåltid',
            time: '19:00',
            items: [['entrecote', 250], ['potatis', 400], ['gronsaker', 200], ['smor', 1], ['bar', 1.5], ['gradde', 0.5]],
            note: 'Biff med potatis och sallad, och bär med grädde till efterrätt.',
          },
        ],
      },
      {
        name: 'Dag B',
        meals: [
          {
            name: 'Småplock',
            time: '10:00',
            items: [['bar', 1], ['skyr', 150]],
          },
          {
            name: 'Småplock',
            time: '14:00',
            items: [['notter', 0.5], ['apple', 1]],
          },
          {
            name: 'Före passet',
            time: '16:30',
            items: [['dadlar', 3]],
            trainingOnly: true,
          },
          {
            name: 'Festmåltid',
            time: '19:00',
            items: [['kyckling', 250], ['ris', 120], ['wokgront', 300], ['olja', 1.5], ['kvarg', 150], ['honung', 0.5]],
            note: 'Stor kycklingwok, och kvarg med honung till efterrätt.',
          },
        ],
      },
    ],
  },
];

export function getDiet(id?: string | null): DietPlan | undefined {
  return diets.find((d) => d.id === id);
}
