/**
 * Recovery: rehabprogram för vanliga träningsskador och besvär.
 *
 * Varje program har faser som bygger på varandra. Upplägget följer vanliga
 * fysioterapeutiska principer (belasta efter förmåga, smärtmonitorering,
 * gradvis ökning). Programmen ersätter inte en bedömning av vården.
 */

export type RehabExercise = {
  name: string;
  /** Dos, t.ex. "3 × 10" eller "3 × 30 s per sida". */
  dose: string;
  /** Kort instruktion om hur övningen görs. */
  how: string;
  /** Hålltid i sekunder: visar en timer i passet. */
  hold?: number;
};

export type RehabPhase = {
  name: string;
  /** Ungefärlig tid, t.ex. "Dag 1–14". */
  when: string;
  goal: string;
  frequency: string;
  /** När är det dags att gå vidare till nästa fas? */
  moveOn: string;
  exercises: RehabExercise[];
};

export type RehabArea = 'Rygg och nacke' | 'Axel' | 'Ben och fot';

export type RehabProgram = {
  id: string;
  name: string;
  area: RehabArea;
  tagline: string;
  about: string;
  /** Vanliga orsaker och tecken. */
  signs: string[];
  /** Sök vård om något av detta stämmer. */
  redFlags: string[];
  /** Hur mycket smärta som är okej under träningen. */
  painRule: string;
  tips: string[];
  phases: RehabPhase[];
};

const PAIN_GENERAL =
  'Lite obehag är okej, upp till 3–4 av 10. Smärtan ska ha lagt sig till nästa morgon och inte öka vecka för vecka. Blir det värre: backa till förra fasen eller gör färre set.';

const PAIN_TENDON =
  'Senor tål att det gör lite ont: upp till 5 av 10 under och direkt efter passet är okej. Smärtan ska vara tillbaka på din vanliga nivå nästa morgon. Är den värre: minska belastningen nästa pass.';

export const rehabPrograms: RehabProgram[] = [
  // ---------------------------------------------------------------- Ländrygg
  {
    id: 'landrygg',
    name: 'Ländrygg',
    area: 'Rygg och nacke',
    tagline: 'Ryggskott, stel och öm ländrygg',
    about:
      'Ont i ländryggen är det vanligaste besväret av alla och går nästan alltid över av sig själv inom några veckor. Det viktigaste är att hålla igång: vila i sängen gör det långsammare. Programmet går från lugn rörlighet till stabilitet och sedan tillbaka till tunga lyft.',
    signs: [
      'Plötslig smärta efter ett lyft eller en vridning (ryggskott)',
      'Stel och öm ländrygg, värst på morgonen eller efter långt sittande',
      'Smärta som kan stråla ner i skinkan',
    ],
    redFlags: [
      'Domning i underlivet eller "ridbyxområdet", eller svårt att kissa eller hålla tätt. Sök akut!',
      'Tilltagande svaghet i ett eller båda benen',
      'Feber, oförklarlig viktnedgång eller tidigare cancer',
      'Konstant smärta som inte ändras med rörelse eller vila, även på natten',
      'Efter ett fall eller en olycka',
      'Smärta som strålar ner under knät och inte blir bättre på några veckor',
    ],
    painRule:
      'Lite obehag är okej, upp till 3–4 av 10. Om smärtan börjar stråla längre ner i benet under en övning: sluta med just den övningen. Smärta som flyttar sig in mot ryggen är däremot ett gott tecken.',
    tips: [
      'Gå promenader varje dag, gärna flera korta.',
      'Byt ställning ofta. Sitt inte längre än 30–45 minuter i taget.',
      'Värme kan lindra den första tiden.',
    ],
    phases: [
      {
        name: 'Lugna ner',
        when: 'Dag 1–14',
        goal: 'Hålla igång och minska smärtan med lugna rörelser.',
        frequency: '1–2 gånger per dag + promenader',
        moveOn: 'Du kan gå 20 minuter och böja dig framåt utan att smärtan ökar.',
        exercises: [
          { name: 'Promenad', dose: '10–20 min', how: 'Gå i lugnt tempo. Hellre flera korta promenader än en lång.' },
          { name: 'Katt och ko', dose: '2 × 10', how: 'På alla fyra: runda ryggen upp mot taket, sänk sedan magen mot golvet. Långsamt, i ett smärtfritt rörelseomfång.' },
          { name: 'Bäckentippning', dose: '2 × 10', how: 'Ligg på rygg med böjda knän. Tryck ländryggen mot golvet genom att tippa bäckenet, slappna sedan av.' },
          { name: 'Knä mot bröst', dose: '3 × 20 s per sida', how: 'Ligg på rygg och dra ett knä i taget mot bröstet med händerna. Andas lugnt.', hold: 20 },
          { name: 'Knärullning', dose: '2 × 10', how: 'Ligg på rygg med böjda knän och fötterna i golvet. Låt knäna falla långsamt från sida till sida.' },
          { name: 'Barnets position', dose: '3 × 30 s', how: 'Sitt på hälarna och sträck armarna framåt i golvet. Andas ner i magen.', hold: 30 },
        ],
      },
      {
        name: 'Stabilitet',
        when: 'Vecka 2–6',
        goal: 'Bygga uthållighet i bålen och sätesmusklerna.',
        frequency: '3–4 gånger per vecka',
        moveOn: 'Du klarar sidoplankan på knä 3 × 30 s per sida och vardagen fungerar utan att ryggen gör sig påmind.',
        exercises: [
          { name: 'Fågelhund', dose: '3 × 8 per sida, håll 5 s', how: 'På alla fyra: sträck ut motsatt arm och ben. Håll ryggen stilla som ett bord, som om ett glas vatten stod på den.' },
          { name: 'Dead bug', dose: '3 × 8 per sida', how: 'Ligg på rygg, armar mot taket, knän i 90°. Sänk motsatt arm och ben långsamt mot golvet med ländryggen kvar i golvet.' },
          { name: 'Höftlyft', dose: '3 × 12', how: 'Ligg på rygg med böjda knän. Lyft höften genom att spänna rumpan, inte genom att svanka.' },
          { name: 'McGill curl-up', dose: '3 × 6, håll 8 s', how: 'Ligg på rygg med ena knät böjt och händerna under ländryggen. Lyft huvud och axlar några centimeter utan att böja nacken.' },
          { name: 'Sidoplanka på knä', dose: '3 × 20 s per sida', how: 'Stöd på armbågen och knät, rak linje från huvud till knä.', hold: 20 },
          { name: 'Höftböjarstretch', dose: '2 × 30 s per sida', how: 'Stå på ett knä i utfallsställning. Spänn rumpan och skjut höften framåt tills det sträcker framsida höft.', hold: 30 },
        ],
      },
      {
        name: 'Tillbaka till träning',
        when: 'Vecka 6 och framåt',
        goal: 'Lära ryggen att tåla tunga lyft igen.',
        frequency: '2–3 gånger per vecka',
        moveOn: 'Du lyfter som vanligt igen. Öka vikterna i marklyft och knäböj gradvis, max 5–10 % i veckan.',
        exercises: [
          { name: 'Höftfällning med käpp', dose: '3 × 10', how: 'Håll en käpp längs ryggen (bakhuvud, bröstrygg, svanskota). Fäll i höften med lätt böjda knän utan att käppen släpper.' },
          { name: 'Rumänsk marklyft', dose: '3 × 10, lätt vikt', how: 'Hantlar eller stång. Samma rörelse som höftfällningen: rak rygg, vikten nära benen.' },
          { name: 'Goblet squat', dose: '3 × 10', how: 'Håll en hantel mot bröstet och sätt dig djupt mellan hälarna med rak rygg.' },
          { name: 'Resväskebär', dose: '4 × 20 m per sida', how: 'Bär en tung hantel i ena handen. Stå rak, luta inte åt sidan.' },
          { name: 'Sidoplanka', dose: '3 × 30 s per sida', how: 'Stöd på armbåge och fötter, rak linje från huvud till fot.', hold: 30 },
          { name: 'Planka', dose: '3 × 45 s', how: 'Stöd på underarmarna. Spänn rumpa och mage, svanka inte.', hold: 45 },
        ],
      },
    ],
  },

  // ---------------------------------------------------------------- Bröstrygg
  {
    id: 'brostrygg',
    name: 'Bröstrygg',
    area: 'Rygg och nacke',
    tagline: 'Stel övre rygg, låsning mellan skulderbladen',
    about:
      'Bröstryggen är den del av ryggen som roterar mest, men som snabbt blir stel av mycket sittande och framåtlutad hållning. Det kan kännas som en låsning eller molande värk mellan skulderbladen. Programmet börjar med rörlighet och bygger sedan styrka i musklerna som håller dig upprätt.',
    signs: [
      'Molande värk eller "knut" mellan skulderbladen',
      'Det hugger till när du andas djupt eller vrider dig',
      'Stelhet efter långa dagar vid skrivbord eller i bil',
    ],
    redFlags: [
      'Smärta i bröstet med andfåddhet, kallsvett eller utstrålning mot arm eller käke. Ring 112!',
      'Feber, oförklarlig viktnedgång eller tidigare cancer',
      'Konstant smärta som inte ändras med rörelse, även på natten',
      'Efter ett fall eller en olycka',
      'Domningar eller svaghet i benen',
    ],
    painRule: PAIN_GENERAL,
    tips: [
      'Res dig och rör på dig var 30–45 minut när du sitter.',
      'Höj skärmen så att du tittar rakt fram.',
      'Rörlighetsövningarna fungerar bra som paus mitt på dagen.',
    ],
    phases: [
      {
        name: 'Rörlighet',
        when: 'Vecka 1–2',
        goal: 'Lösa upp låsningen och få tillbaka rotation och extension.',
        frequency: 'Varje dag',
        moveOn: 'Du roterar lika långt åt båda hållen och stelheten är borta inom en timme på morgonen.',
        exercises: [
          { name: 'Extension över foamroller', dose: '2 × 10', how: 'Ligg med rullen tvärs under bröstryggen och händerna bakom huvudet. Luta dig bakåt över rullen. Flytta den några cm och upprepa.' },
          { name: 'Bokuppslaget', dose: '2 × 8 per sida', how: 'Ligg på sidan med böjda knän och armarna raka framåt. Öppna översta armen i en båge mot golvet bakom dig och följ handen med blicken.' },
          { name: 'Trä nålen', dose: '2 × 8 per sida', how: 'På alla fyra: för ena armen in under kroppen så långt det går, öppna den sedan upp mot taket.' },
          { name: 'Katt och ko', dose: '2 × 10', how: 'På alla fyra: runda ryggen, sänk sedan bröstet mot golvet. Fokusera på övre delen av ryggen.' },
          { name: 'Bröststretch i dörr', dose: '3 × 30 s', how: 'Lägg underarmarna mot dörrkarmen och kliv framåt tills det sträcker över bröstet.', hold: 30 },
          { name: 'Djupandning', dose: '10 andetag', how: 'I barnets position: andas djupt in mot ryggen så att du känner revbenen vidgas bakåt.' },
        ],
      },
      {
        name: 'Hållning och styrka',
        when: 'Vecka 2–6',
        goal: 'Stärka musklerna mellan och runt skulderbladen så att du orkar sitta och stå upprätt.',
        frequency: '3 gånger per vecka, rörligheten gärna varje dag',
        moveOn: 'Inga besvär i vardagen. Behåll 1–2 pass i veckan med ryggövningar i din vanliga träning.',
        exercises: [
          { name: 'Väggänglar', dose: '3 × 10', how: 'Stå med rygg, bakhuvud och armar mot väggen. Glid armarna upp och ner utan att tappa kontakten.' },
          { name: 'Y-T-W liggande', dose: '3 × 8 av varje', how: 'Ligg på mage. Lyft armarna i ett Y, sedan T, sedan W. Kläm ihop skulderbladen, lyft inte axlarna mot öronen.' },
          { name: 'Band pull-apart', dose: '3 × 15', how: 'Håll ett gummiband framför dig med raka armar och dra isär det till bröstet.' },
          { name: 'Face pull', dose: '3 × 15', how: 'Med kabel eller band i ansiktshöjd: dra mot pannan med armbågarna högt och vrid ut händerna.' },
          { name: 'Hantelrodd', dose: '3 × 12 per sida', how: 'Stöd mot en bänk. Dra hanteln mot höften och sänk långsamt.' },
          { name: 'Extension över foamroller', dose: '1 × 10', how: 'Avsluta med rörlighet för att behålla det du vunnit.' },
        ],
      },
    ],
  },

  // ---------------------------------------------------------------- Nacke
  {
    id: 'nacke',
    name: 'Nacke',
    area: 'Rygg och nacke',
    tagline: 'Stel och spänd nacke, nackspärr',
    about:
      'Nackspärr och spänd nacke kommer ofta efter en natt i fel ställning, stress eller långa dagar vid skärmen. Besvären brukar gå över på några dagar till veckor. Rörelse hjälper, att hålla nacken stilla gör den stelare.',
    signs: [
      'Svårt att vrida huvudet åt ena hållet',
      'Spänd och öm i nacken och upp mot skallbasen',
      'Huvudvärk som sitter i nacken',
    ],
    redFlags: [
      'Yrsel, dubbelseende, svårt att tala eller svälja. Ring 112!',
      'Efter en olycka, ett fall eller en tackling',
      'Domningar eller svaghet i båda armarna eller i händerna',
      'Feber och stel nacke tillsammans med huvudvärk',
      'Smärta som strålar ut i armen och inte blir bättre',
    ],
    painRule: PAIN_GENERAL,
    tips: [
      'Värme på nacken lindrar ofta.',
      'Höj skärmen och dra in hakan lätt när du sitter.',
      'Gör hakindragningar flera gånger om dagen.',
    ],
    phases: [
      {
        name: 'Rörlighet',
        when: 'Dag 1–14',
        goal: 'Få tillbaka rörelsen och minska spänningen.',
        frequency: 'Varje dag, gärna 2 gånger',
        moveOn: 'Du kan vrida huvudet nästan lika långt åt båda hållen.',
        exercises: [
          { name: 'Hakindragning', dose: '3 × 10, håll 5 s', how: 'Sitt rak och dra hakan rakt bakåt, som om du gör en dubbelhaka. Blicken rakt fram.' },
          { name: 'Nackrotation', dose: '2 × 10', how: 'Vrid huvudet långsamt åt ena sidan så långt det går utan smärta, sedan åt andra.' },
          { name: 'Skulderbladsindragning', dose: '3 × 10', how: 'Dra ihop skulderbladen bakåt och nedåt, håll 3 s och släpp.' },
          { name: 'Stretch övre nacke', dose: '3 × 30 s per sida', how: 'Luta örat mot axeln. Håll i stolen med andra handen för att förstärka.', hold: 30 },
          { name: 'Stretch nackens baksida', dose: '3 × 30 s per sida', how: 'Vrid huvudet 45° och titta ner mot armhålan. Dra försiktigt med handen.', hold: 30 },
        ],
      },
      {
        name: 'Styrka',
        when: 'Vecka 2–6',
        goal: 'Stärka de djupa nackmusklerna och skuldrorna.',
        frequency: '3 gånger per vecka',
        moveOn: 'Inga besvär i vardagen. Fortsätt gärna med hakindragningar och isometrisk nacke 1–2 gånger i veckan.',
        exercises: [
          { name: 'Isometrisk nacke', dose: '5 × 10 s åt varje håll', how: 'Tryck huvudet mot handen framåt, bakåt och åt sidorna utan att huvudet rör sig. Ca halv kraft.', hold: 10 },
          { name: 'Hakindragning liggande', dose: '3 × 8', how: 'Ligg på rygg, dra in hakan och lyft huvudet en centimeter från underlaget. Håll 5 s.' },
          { name: 'Prone Y', dose: '3 × 10', how: 'Ligg på mage och lyft armarna i ett Y med tummarna upp.' },
          { name: 'Band pull-apart', dose: '3 × 15', how: 'Dra isär ett gummiband framför bröstet med raka armar.' },
          { name: 'Axelryckning', dose: '3 × 12', how: 'Håll hantlar och lyft axlarna rakt upp mot öronen, sänk långsamt.' },
        ],
      },
    ],
  },

  // ---------------------------------------------------------------- Axel
  {
    id: 'axel',
    name: 'Axel',
    area: 'Axel',
    tagline: 'Ont vid armlyft, rotatorkuff, impingement',
    about:
      'Ont i axeln när du lyfter armen ovanför huvudet eller pressar är vanligt bland styrketränande. Oftast är det senorna i rotatorkuffen som är irriterade av för mycket belastning för snabbt. Programmet lugnar ner med isometri och bygger sedan upp rotatorkuffen och skulderbladets muskler.',
    signs: [
      'Smärta på utsidan av överarmen när du lyfter armen åt sidan',
      'Ont vid bänkpress, militärpress eller dips',
      'Svårt att ligga på den onda axeln',
    ],
    redFlags: [
      'Efter ett fall: du kan inte lyfta armen alls eller axeln ser felställd ut',
      'Plötslig kraftlöshet i armen',
      'Svullnad, rodnad, värme eller feber',
      'Domningar eller stickningar ner i armen och handen',
      'Kraftig nattlig smärta som inte går över',
    ],
    painRule: PAIN_TENDON,
    tips: [
      'Pausa övningar som gör ont (ofta press över huvudet och dips), men träna resten av kroppen som vanligt.',
      'Isometriska övningar kan lindra smärtan direkt och går att göra flera gånger om dagen.',
    ],
    phases: [
      {
        name: 'Lugna ner',
        when: 'Vecka 1–2',
        goal: 'Minska smärtan och hålla igång rörelsen.',
        frequency: 'Varje dag',
        moveOn: 'Du kan lyfta armen över huvudet med högst lätt obehag.',
        exercises: [
          { name: 'Pendling', dose: '2 × 30 s', how: 'Luta dig fram med stöd av andra armen och låt den onda armen hänga och pendla i små cirklar.', hold: 30 },
          { name: 'Isometrisk utåtrotation', dose: '5 × 30 s', how: 'Stå med armbågen i 90° mot sidan, tryck handens utsida mot en vägg. Ca halv kraft.', hold: 30 },
          { name: 'Isometrisk inåtrotation', dose: '5 × 30 s', how: 'Samma position men tryck handflatan mot en dörrkarm.', hold: 30 },
          { name: 'Skulderbladsindragning', dose: '3 × 10', how: 'Dra skulderbladen bakåt och nedåt, håll 3 s.' },
          { name: 'Vägglyft', dose: '2 × 10', how: 'Låt underarmarna glida uppåt längs väggen så långt det går utan smärta.' },
        ],
      },
      {
        name: 'Styrka',
        when: 'Vecka 2–6',
        goal: 'Bygga upp rotatorkuffen och musklerna runt skulderbladet.',
        frequency: '3 gånger per vecka',
        moveOn: 'Övningarna är smärtfria och du har samma styrka i utåtrotation på båda sidor.',
        exercises: [
          { name: 'Utåtrotation med band', dose: '3 × 15', how: 'Armbågen mot sidan i 90°, rotera ut handen mot bandets motstånd. Långsamt tillbaka.' },
          { name: 'Sidliggande utåtrotation', dose: '3 × 12', how: 'Ligg på sidan med en lätt hantel, armbågen mot kroppen. Rotera upp handen mot taket.' },
          { name: 'Lyft i Y-vinkel', dose: '3 × 12', how: 'Lätta hantlar, tummarna upp. Lyft armarna snett framåt till axelhöjd.' },
          { name: 'Face pull', dose: '3 × 15', how: 'Band eller kabel i ansiktshöjd: dra mot pannan med höga armbågar och vrid ut händerna.' },
          { name: 'Armhävning plus mot vägg', dose: '3 × 12', how: 'Gör en armhävning mot väggen och tryck sedan ifrån extra så att skulderbladen glider isär.' },
          { name: 'Stretch baksida axel', dose: '3 × 30 s', how: 'Dra armen tvärs över bröstet med andra handen.', hold: 30 },
        ],
      },
      {
        name: 'Tillbaka till pressar',
        when: 'Vecka 6 och framåt',
        goal: 'Återgå till press och dragövningar med full vikt.',
        frequency: '2–3 gånger per vecka',
        moveOn: 'Du pressar som vanligt. Öka vikterna gradvis och behåll rotatorkuffövningarna som uppvärmning.',
        exercises: [
          { name: 'Landminepress', dose: '3 × 10 per sida', how: 'Pressa stångänden snett uppåt framåt. Skonsammare för axeln än rak press.' },
          { name: 'Lutande hantelpress', dose: '3 × 10', how: 'Lätt vikt först. Armbågarna ca 45° från kroppen.' },
          { name: 'Hantelrodd', dose: '3 × 10 per sida', how: 'Dra hanteln mot höften, sänk långsamt.' },
          { name: 'Utåtrotation 90/90', dose: '3 × 12', how: 'Armen ut åt sidan i axelhöjd, armbågen i 90°. Rotera upp handen mot bandets motstånd.' },
          { name: 'Kettlebellbär upp och ner', dose: '3 × 20 m per sida', how: 'Håll kettlebellen upp och ner vid axelhöjd och gå. Tränar stabiliteten.' },
          { name: 'Armhävningar', dose: '3 × 8–15', how: 'Kontrollerat tempo, full rörelse.' },
        ],
      },
    ],
  },

  // ---------------------------------------------------------------- Knä
  {
    id: 'kna',
    name: 'Knä',
    area: 'Ben och fot',
    tagline: 'Löparknä, ont framtill i knät',
    about:
      'Ont runt eller bakom knäskålen (främre knäsmärta, "löparknä") är vanligt hos löpare och den som ökar träningen snabbt. Knät behöver inte vila helt, utan rätt dos belastning. Starka lår- och sätesmuskler är det som hjälper mest.',
    signs: [
      'Molande smärta runt eller bakom knäskålen',
      'Ont i trappor (särskilt nedför), djupa knäböj eller efter långt sittande',
      'Ont i knät under eller efter löprundor',
    ],
    redFlags: [
      'Knät låser sig eller viker sig',
      'Kraftig svullnad direkt efter en skada eller vridning',
      'Du kan inte belasta benet eller sträcka ut knät helt',
      'Rodnad, värme och feber',
    ],
    painRule: PAIN_GENERAL,
    tips: [
      'Minska löpmängden i stället för att sluta helt, om det går med högst lätt obehag.',
      'Öka löpningen max 10 % per vecka när du är tillbaka.',
      'Kortare steg (högre stegfrekvens) avlastar knät när du springer.',
    ],
    phases: [
      {
        name: 'Avlasta och aktivera',
        when: 'Vecka 1–2',
        goal: 'Lugna ner knät och väcka lår- och sätesmuskler.',
        frequency: 'Varje dag',
        moveOn: 'Du kan gå i trappor och göra väggsittningen utan att det gör mer än lite ont.',
        exercises: [
          { name: 'Väggsittning', dose: '5 × 30 s', how: 'Rygg mot väggen, knäna i en vinkel som inte gör ont (ofta 45–60°).', hold: 30 },
          { name: 'Raka benlyft', dose: '3 × 12 per ben', how: 'Ligg på rygg, spänn låret och lyft det raka benet till andra knäts höjd.' },
          { name: 'Musslan', dose: '3 × 15 per sida', how: 'Ligg på sidan med böjda knän. Öppna översta knät utan att rulla bakåt med höften.' },
          { name: 'Sidliggande benlyft', dose: '3 × 12 per sida', how: 'Ligg på sidan och lyft det översta raka benet snett bakåt-uppåt.' },
          { name: 'Höftlyft', dose: '3 × 12', how: 'Ligg på rygg med böjda knän och lyft höften genom att spänna rumpan.' },
          { name: 'Stretch framsida lår', dose: '3 × 30 s per ben', how: 'Stå på ett ben och dra hälen mot rumpan.', hold: 30 },
        ],
      },
      {
        name: 'Styrka',
        when: 'Vecka 2–6',
        goal: 'Bygga styrka i lår och säte så att knät tål belastning.',
        frequency: '3 gånger per vecka',
        moveOn: 'Du klarar 10 kontrollerade step-downs per ben där knät håller linjen och inte faller inåt.',
        exercises: [
          { name: 'Spansk knäböj', dose: '4 × 45 s', how: 'Ett tjockt band runt en stolpe och bakom knäna. Luta dig bakåt och sjunk ner med raka skenben.', hold: 45 },
          { name: 'Step-down', dose: '3 × 10 per ben', how: 'Stå på en låda och sänk andra hälen långsamt mot golvet. Knät pekar över tårna.' },
          { name: 'Goblet squat', dose: '3 × 10', how: 'Hantel mot bröstet, sätt dig så djupt som går utan smärta.' },
          { name: 'Enbens höftlyft', dose: '3 × 10 per ben', how: 'Som höftlyft men med ett ben sträckt.' },
          { name: 'Monster walk', dose: '3 × 15 steg åt varje håll', how: 'Band runt knäna eller fotlederna, halvböjda knän, gå åt sidan.' },
          { name: 'Tåhävning', dose: '3 × 15', how: 'Långsamt upp och ner på ett trappsteg.' },
        ],
      },
      {
        name: 'Tillbaka till löpning',
        when: 'Vecka 6 och framåt',
        goal: 'Tåla hopp, löpning och tung benträning igen.',
        frequency: '2–3 styrkepass per vecka + gradvis löpning',
        moveOn: 'Du springer som vanligt. Behåll 1–2 benpass i veckan.',
        exercises: [
          { name: 'Bulgarisk utfallsböj', dose: '3 × 8 per ben', how: 'Bakre foten på en bänk. Sjunk rakt ner med kontroll.' },
          { name: 'Enbensknäböj till bänk', dose: '3 × 8 per ben', how: 'Sätt dig långsamt ner på en bänk på ett ben och res dig igen.' },
          { name: 'Pogohopp', dose: '3 × 20', how: 'Små snabba hopp på stället med nästan raka knän.' },
          { name: 'Gå–spring-intervaller', dose: '10 × (1 min jogg + 1 min gång)', how: 'Öka joggen med en halv minut per pass så länge knät känns bra nästa dag.' },
        ],
      },
    ],
  },

  // ---------------------------------------------------------------- Hälsena
  {
    id: 'halsena',
    name: 'Hälsena',
    area: 'Ben och fot',
    tagline: 'Ont i hälsenan, akillestendinopati',
    about:
      'Ont i hälsenan kommer oftast av att belastningen ökat för snabbt, t.ex. mer löpning, backar eller hopp. Senor blir bättre av tung, långsam belastning, inte av vila. Räkna med 3–6 månader, men de flesta märker skillnad efter några veckor.',
    signs: [
      'Stel och öm hälsena på morgonen eller när du börjar springa',
      'Förtjockning eller ömhet några cm ovanför hälen',
      'Smärtan blir bättre när du är uppvärmd men värre efteråt',
    ],
    redFlags: [
      'Plötslig smäll eller känsla av en spark i vaden, och du kan inte stå på tå. Sök akut (kan vara en hälseneruptur)!',
      'Kraftig svullnad, rodnad eller värme',
      'Domningar i foten',
    ],
    painRule: PAIN_TENDON,
    tips: [
      'Byt löpning mot cykel eller simning om det gör mer ont än 5 av 10.',
      'Undvik att stretcha hälsenan hårt den första tiden.',
      'Gör tåhävningarna varannan dag. Senan behöver vila mellan passen.',
    ],
    phases: [
      {
        name: 'Isometri',
        when: 'Vecka 1–2',
        goal: 'Lindra smärtan och börja belasta senan.',
        frequency: 'Varje dag',
        moveOn: 'Du kan göra 15 tåhävningar på två ben utan att det gör mer än 3 av 10.',
        exercises: [
          { name: 'Isometrisk tåhävning', dose: '5 × 45 s', how: 'Stå på båda fötterna, gå upp halvvägs på tå och håll. Ta stöd mot en vägg.', hold: 45 },
          { name: 'Sittande isometrisk vadpress', dose: '5 × 30 s', how: 'Sitt med en tung vikt på knäna och tryck upp hälarna en bit från golvet. Håll.', hold: 30 },
          { name: 'Cykel eller gång', dose: '20–30 min', how: 'Håll konditionen uppe på ett sätt som inte gör mer än lite ont.' },
        ],
      },
      {
        name: 'Tung och långsam styrka',
        when: 'Vecka 2–12',
        goal: 'Göra senan starkare. Detta är den viktigaste fasen.',
        frequency: 'Varannan dag',
        moveOn: 'Du klarar 25 enbens tåhävningar på den onda sidan, nästan lika många som på den friska.',
        exercises: [
          { name: 'Tåhävning raka ben', dose: '3 × 15', how: '3 s upp, 3 s ner. Börja på två ben, gå över till ett ben, lägg sedan till vikt.' },
          { name: 'Sittande tåhävning med vikt', dose: '3 × 15', how: 'Sitt med vikt på knäna och gör tåhävningar. Tränar den djupa vadmuskeln.' },
          { name: 'Excentrisk tåhävning', dose: '3 × 15 per ben', how: 'Gå upp på tå med båda fötterna på ett trappsteg, sänk långsamt ner på bara det onda benet.' },
          { name: 'Enbens höftlyft', dose: '3 × 10 per ben', how: 'Ligg på rygg med ena benet sträckt och lyft höften.' },
        ],
      },
      {
        name: 'Spänst och löpning',
        when: 'När fas 2 sitter',
        goal: 'Tåla snabba belastningar: löpning och hopp.',
        frequency: '2–3 gånger per vecka',
        moveOn: 'Du springer din vanliga mängd. Behåll tunga tåhävningar 2 gånger i veckan i minst 3 månader.',
        exercises: [
          { name: 'Enbens tåhävning med vikt', dose: '3 × 10 per ben', how: 'Hantel i handen, 3 s upp och 3 s ner.' },
          { name: 'Pogohopp', dose: '3 × 20', how: 'Små snabba hopp på stället. Börja på två ben.' },
          { name: 'Hopprep', dose: '3 × 30 s', how: 'Lätta studsar på framfoten.', hold: 30 },
          { name: 'Gå–spring-intervaller', dose: '10 × (1 min jogg + 1 min gång)', how: 'Öka successivt. Undvik backar och intervaller tills du springer 30 min utan besvär.' },
        ],
      },
    ],
  },

  // ---------------------------------------------------------------- Fotled
  {
    id: 'fotled',
    name: 'Fotled',
    area: 'Ben och fot',
    tagline: 'Stukad fot, vrickning',
    about:
      'Att stuka foten är den vanligaste idrottsskadan. Det mesta läker på 2–6 veckor, men utan balansträning är risken stor att du stukar dig igen. Belasta foten så snart det går och träna balans även när det inte gör ont längre.',
    signs: [
      'Du vrickade foten inåt och det svullnade på utsidan',
      'Blåmärke och ömhet runt yttre fotknölen',
      'Foten känns ostadig',
    ],
    redFlags: [
      'Du kunde inte ta fyra steg direkt efter skadan eller på mottagningen',
      'Ömt att trycka på bakkanten av fotknölen eller på utsidan av mellanfoten (kan vara brott, röntga)',
      'Foten är felställd, kall eller domnar',
      'Foten känns fortsatt mycket ostadig efter 6 veckor',
    ],
    painRule: PAIN_GENERAL,
    tips: [
      'Första dygnen: högläge och kompression minskar svullnaden.',
      'Tejp eller fotledsskydd kan ge stöd när du börjar springa igen.',
      'Balansträning minskar risken för en ny stukning med ungefär hälften.',
    ],
    phases: [
      {
        name: 'Skydda och röra',
        when: 'Dag 1–7',
        goal: 'Minska svullnaden och behålla rörelsen.',
        frequency: '2–3 gånger per dag',
        moveOn: 'Du kan gå normalt utan att halta.',
        exercises: [
          { name: 'Fotledspump', dose: '3 × 20', how: 'Med foten i högläge: peka med tårna upp och ner.' },
          { name: 'Alfabetet', dose: '2 varv', how: 'Rita bokstäverna A–Ö i luften med stortån.' },
          { name: 'Gång', dose: 'Så mycket det går', how: 'Gå så normalt som möjligt, gärna med stödskydd. Halta inte, ta hellre kortare steg.' },
          { name: 'Vadstretch mot vägg', dose: '3 × 30 s', how: 'Händerna mot väggen, onda foten bak med hälen i golvet.', hold: 30 },
        ],
      },
      {
        name: 'Balans och styrka',
        when: 'Vecka 1–4',
        goal: 'Återfå styrka och balans i foten.',
        frequency: 'Varje dag, gärna i flera korta stunder',
        moveOn: 'Du står 30 s på det onda benet med slutna ögon lika bra som på det friska.',
        exercises: [
          { name: 'Enbensstående', dose: '3 × 30 s', how: 'Stå på det onda benet. Svårare: blunda eller stå på en kudde.', hold: 30 },
          { name: 'Tåhävning', dose: '3 × 15', how: 'Två ben först, sedan ett ben.' },
          { name: 'Band utåt', dose: '3 × 15', how: 'Sitt med ett band runt framfoten och vrid foten utåt mot motståndet.' },
          { name: 'Band uppåt', dose: '3 × 15', how: 'Dra upp foten mot dig mot bandets motstånd.' },
          { name: 'Sidosteg med band', dose: '3 × 10 åt varje håll', how: 'Band runt fotlederna, gå åt sidan med halvböjda knän.' },
        ],
      },
      {
        name: 'Spänst',
        when: 'Vecka 3–6',
        goal: 'Tåla hopp, löpning och snabba riktningsförändringar.',
        frequency: '3 gånger per vecka',
        moveOn: 'Du hoppar och byter riktning utan smärta eller osäkerhet. Fortsätt med balansträning 2 gånger i veckan i 3 månader.',
        exercises: [
          { name: 'Enbenshopp', dose: '3 × 10 per ben', how: 'Hoppa på stället på ett ben, landa mjukt.' },
          { name: 'Sidohopp över linje', dose: '3 × 20', how: 'Hoppa snabbt fram och tillbaka över en linje, först på två ben, sedan ett.' },
          { name: 'Stjärnräckvidd', dose: '3 × 5 åt varje håll', how: 'Stå på det onda benet och sträck andra foten så långt som möjligt framåt, åt sidan och bakåt.' },
          { name: 'Löpning med riktningsbyten', dose: '10–20 min', how: 'Jogga rakt fram, lägg sedan till svängar, åttor och sidledsförflyttningar.' },
        ],
      },
    ],
  },

  // ---------------------------------------------------------------- Hälsporre
  {
    id: 'halsporre',
    name: 'Hälsporre',
    area: 'Ben och fot',
    tagline: 'Ont under hälen, plantar fasciit',
    about:
      'Hälsporre (plantar fasciit) ger ont under hälen, särskilt de första stegen på morgonen. Det är vanligt hos löpare och de som står mycket. Senplattan under foten blir bättre av tung belastning och stretch. Det tar ofta några månader, men de flesta blir helt bra.',
    signs: [
      'Ont under hälen de första stegen på morgonen',
      'Ont efter att ha suttit en stund och sedan reser dig',
      'Ömt att trycka på insidan av hälen under foten',
    ],
    redFlags: [
      'Domningar eller stickningar i foten',
      'Svullnad, rodnad och värme',
      'Smärta efter ett fall eller hopp från höjd',
      'Kraftig smärta även när du ligger stilla på natten',
    ],
    painRule: PAIN_TENDON,
    tips: [
      'Gör fotsulestretchen innan du kliver upp på morgonen.',
      'Använd skor med bra dämpning, undvik att gå barfota på hårda golv.',
      'Minska löpmängden om det gör ont mer än 5 av 10.',
    ],
    phases: [
      {
        name: 'Lindra',
        when: 'Vecka 1–2',
        goal: 'Minska morgonsmärtan och mjuka upp fot och vad.',
        frequency: 'Varje dag, stretchen gärna flera gånger',
        moveOn: 'Morgonsmärtan har börjat minska.',
        exercises: [
          { name: 'Fotsulestretch', dose: '3 × 30 s', how: 'Sitt med foten över knät och dra tårna bakåt mot smalbenet tills det sträcker under foten.', hold: 30 },
          { name: 'Vadstretch', dose: '3 × 30 s per variant', how: 'Mot väggen, först med rakt knä, sedan med böjt knä.', hold: 30 },
          { name: 'Rulla foten på boll', dose: '2 min', how: 'Rulla fotsulan över en tennisboll eller en frusen vattenflaska.', hold: 120 },
          { name: 'Handduksplock', dose: '3 × 15', how: 'Dra ihop en handduk på golvet med tårna.' },
        ],
      },
      {
        name: 'Tung belastning',
        when: 'Vecka 2–12',
        goal: 'Göra senplattan starkare. Den här övningen har bäst stöd i forskningen.',
        frequency: 'Varannan dag',
        moveOn: 'Du klarar 5 × 8 enbens tåhävningar med ryggsäck och vikt, och morgonsmärtan är borta.',
        exercises: [
          { name: 'Tåhävning med handduk', dose: '3 × 12', how: 'Stå på ett ben på ett trappsteg med en upprullad handduk under tårna. 3 s upp, 2 s paus, 3 s ner. Lägg till vikt i ryggsäck efter hand (4 × 10, sedan 5 × 8).' },
          { name: 'Sittande tåhävning med vikt', dose: '3 × 15', how: 'Sitt med vikt på knäna och gör tåhävningar.' },
          { name: 'Fotvalvslyft', dose: '3 × 10, håll 5 s', how: 'Stå och "dra ihop" foten så att fotvalvet höjs, utan att krulla tårna.' },
          { name: 'Enbensstående', dose: '3 × 30 s', how: 'Stå på det onda benet, barfota.', hold: 30 },
        ],
      },
    ],
  },
];

export const rehabAreas: RehabArea[] = ['Rygg och nacke', 'Axel', 'Ben och fot'];

export function getRehabProgram(id: string | undefined): RehabProgram | undefined {
  return rehabPrograms.find((p) => p.id === id);
}
