/**
 * Integritetspolicy och användarvillkor som visas i appen (/juridik/integritet och /juridik/villkor).
 *
 * UTKAST. Fyll i uppgifterna i LEGAL_OWNER nedan och låt gärna en jurist läsa igenom texterna
 * innan appen publiceras. Samma texter behöver också ligga på en webbsida, eftersom App Store och
 * Google Play vill ha en länk (se docs/publicering.md).
 */

export const LEGAL_OWNER = {
  /** Den som ansvarar för appen och personuppgifterna: ditt namn eller ditt företag. */
  name: 'Nordlund Athletics (Karl Nordlund)',
  /** Organisationsnummer, eller tomt om du driver appen som privatperson. */
  orgNumber: '',
  /** Mejladress för frågor om personuppgifter och support. */
  email: 'support@nordlundathletics.se',
  /** Postadress (krävs av GDPR för den som är personuppgiftsansvarig). */
  address: '',
  /** Webbsida där policyn och villkoren också publiceras. */
  website: 'https://nordlundathletics.se',
};

export const LEGAL_UPDATED = '2026-12-10';

/** Lägsta ålder för att skapa konto. */
export const MIN_AGE = 16;

export type LegalSection = { heading: string; paragraphs: string[] };
export type LegalDoc = { id: 'integritet' | 'villkor' | 'halsa'; title: string; intro: string; sections: LegalSection[] };

const contact = () =>
  [LEGAL_OWNER.name, LEGAL_OWNER.orgNumber && `org.nr ${LEGAL_OWNER.orgNumber}`, LEGAL_OWNER.address, LEGAL_OWNER.email]
    .filter(Boolean)
    .join(', ');

export const privacyPolicy: LegalDoc = {
  id: 'integritet',
  title: 'Integritetspolicy',
  intro: `Här beskriver vi vilka uppgifter Nordlund Athletics behandlar, varför, var de sparas och vilka rättigheter du har enligt dataskyddsförordningen (GDPR). Personuppgiftsansvarig är ${LEGAL_OWNER.name}.`,
  sections: [
    {
      heading: 'Uppgifter som bara sparas i din telefon',
      paragraphs: [
        'Det mesta du gör i appen sparas bara i din telefon och skickas inte till oss: styrkepass, löprundor med GPS-spår, utmaningar och testresultat, kostprofil (kön, ålder, längd, vikt och aktivitetsnivå), måltider, fastor, rehabprogram med smärtskattningar och dina träningsmål.',
        'Tar du bort appen försvinner de uppgifterna. Vi kan inte se dem och kan inte återställa dem.',
      ],
    },
    {
      heading: 'Uppgifter som sparas hos oss',
      paragraphs: [
        'Konto: namn, mejladress och lösenord (lagras krypterat och kan inte läsas av oss). Behövs för att du ska kunna logga in. Rättslig grund: avtal (användarvillkoren).',
        'Profil i Min träning: namn, beskrivning, mål, träningsformer, om profilen är offentlig eller privat, vilka du följer och en sammanfattning av din träning (t.ex. antal pass och kilometer). Sammanfattningen skickas bara om du själv väljer att visa den. Rättslig grund: avtal och, för träningsuppgifter, ditt uttryckliga samtycke.',
        'Forum: inlägg, svar, delade pass och anmälningar av inlägg. Det du skriver i forumet syns för alla som använder appen. Skriv inte känsliga uppgifter om din hälsa som du inte vill ska vara offentliga. Rättslig grund: avtal och berättigat intresse av att hålla forumet fritt från olämpligt innehåll.',
        'Premium: om du har Premium, och när din period tar slut. Själva betalningen sköts av Apple eller Google, vi får aldrig dina kortuppgifter. Rättslig grund: avtal och rättslig förpliktelse (bokföring).',
      ],
    },
    {
      heading: 'Hälsouppgifter',
      paragraphs: [
        'Uppgifter om träning, kropp, kost och skador kan vara hälsouppgifter, som är känsliga personuppgifter enligt GDPR. De flesta stannar i din telefon. Det som skickas till oss (en träningssammanfattning på en offentlig profil, och det du själv skriver i forumet) behandlar vi bara med ditt uttryckliga samtycke, som du ger när du skapar kontot. Du kan ta tillbaka samtycket när som helst genom att göra profilen privat, ta bort inlägg eller ta bort kontot.',
      ],
    },
    {
      heading: 'Plats (GPS)',
      paragraphs: [
        'Appen använder din plats bara när du startar en löprunda, för att mäta distans och tempo och rita kartan. Med din tillåtelse fortsätter mätningen när skärmen är låst. Platsen sparas i telefonen och skickas inte till oss. Delar du en runda i forumet skickas bara tider och distans, inte kartan.',
      ],
    },
    {
      heading: 'Vilka vi delar uppgifter med',
      paragraphs: [
        'Supabase (databas och inloggning). Servrarna finns inom EU. Supabase behandlar uppgifterna för vår räkning enligt ett personuppgiftsbiträdesavtal.',
        'Apple och Google, när du köper Premium. De är själva ansvariga för betalningen enligt sina villkor.',
        'Kartor visas av Apple Maps (iPhone) eller Google Maps (Android), som får veta vilket område kartan visar.',
        'Vi säljer aldrig dina uppgifter, och appen har ingen reklam och ingen spårning för reklam.',
      ],
    },
    {
      heading: 'Hur länge vi sparar uppgifterna',
      paragraphs: [
        'Så länge du har ett konto. Tar du bort kontot (Min träning → Konto → Ta bort mitt konto) raderas kontot, profilen, följningar och dina foruminlägg direkt. Uppgifter vi måste spara enligt bokföringslagen, som kvitton på köp, sparas i sju år.',
      ],
    },
    {
      heading: 'Dina rättigheter',
      paragraphs: [
        'Du har rätt att få veta vilka uppgifter vi har om dig, få dem rättade, raderade eller begränsade, få ut dem i ett maskinläsbart format och invända mot behandling. Du kan när som helst ta tillbaka ett samtycke.',
        `Kontakta oss på ${LEGAL_OWNER.email}. Är du inte nöjd kan du klaga hos Integritetsskyddsmyndigheten (IMY), imy.se.`,
      ],
    },
    {
      heading: 'Barn',
      paragraphs: [`Appen är till för dig som har fyllt ${MIN_AGE} år.`],
    },
    {
      heading: 'Kontakt',
      paragraphs: [contact()],
    },
  ],
};

export const termsOfUse: LegalDoc = {
  id: 'villkor',
  title: 'Användarvillkor',
  intro: `Villkoren gäller när du använder appen Nordlund Athletics, som tillhandahålls av ${LEGAL_OWNER.name}. Genom att skapa ett konto godkänner du dem.`,
  sections: [
    {
      heading: 'Konto',
      paragraphs: [
        `Du måste ha fyllt ${MIN_AGE} år. Du ansvarar för att dina inloggningsuppgifter hålls hemliga. Du kan när som helst ta bort ditt konto i appen.`,
      ],
    },
    {
      heading: 'Träning och hälsa',
      paragraphs: [
        'Appen ger allmän information och träningsupplägg. Den är inte sjukvård och ersätter inte råd från läkare, fysioterapeut eller dietist. Du tränar, fastar och följer program på eget ansvar.',
        'Rådfråga vården innan du börjar om du har en sjukdom, skada, är gravid, tar läkemedel, har eller har haft en ätstörning, eller är osäker på om du tål hård träning eller fasta.',
        'Avbryt direkt och sök vård vid bröstsmärta, svimningskänsla, andnöd som inte går över, kraftig smärta eller andra oroande symtom.',
        'Utmaningarna (t.ex. Be a Navy SEAL och Ultraveckan) är mycket krävande och är bara för friska vuxna som redan tränar regelbundet.',
      ],
    },
    {
      heading: 'Premium',
      paragraphs: [
        'Premium kostar 99 kr per månad och köps som en prenumeration i App Store eller Google Play. Den förnyas automatiskt varje månad tills du säger upp den. Betalningen dras från ditt Apple- eller Google-konto när du bekräftar köpet.',
        'Du säger upp Premium i inställningarna för prenumerationer på ditt Apple- eller Google-konto, senast 24 timmar innan perioden tar slut. Premium gäller perioden ut. Återbetalning hanteras av Apple eller Google enligt deras regler.',
        'Vi kan ändra priset. Ett nytt pris gäller först från nästa period och du får veta det i förväg av Apple eller Google.',
      ],
    },
    {
      heading: 'Forum och innehåll från användare',
      paragraphs: [
        'Du ansvarar för det du skriver och delar. Vi har nolltolerans mot kränkande, hatiskt, sexuellt, olagligt eller farligt innehåll, trakasserier, spam och reklam.',
        'Du kan anmäla inlägg och blockera personer i forumet. Vi granskar anmälningar inom 24 timmar, tar bort innehåll som bryter mot villkoren och kan stänga av konton som gör det.',
        'Råd från andra i forumet är inte granskade av vården. Följ dem på eget ansvar.',
        'Du behåller rätten till det du skriver, men ger oss rätt att visa det i appen.',
      ],
    },
    {
      heading: 'Ansvar',
      paragraphs: [
        'Vi gör vårt bästa för att appen ska fungera och att innehållet ska vara korrekt, men kan inte garantera det. Vi ansvarar inte för skador som uppstår av att du följer träningsprogram, kostscheman, fastor eller råd i appen, utom där lagen säger annat. Dina rättigheter som konsument enligt svensk lag påverkas inte.',
      ],
    },
    {
      heading: 'Ändringar',
      paragraphs: [
        'Vi kan ändra villkoren. Vid större ändringar får du veta det i appen innan de börjar gälla.',
      ],
    },
    {
      heading: 'Lag och tvister',
      paragraphs: [
        'Svensk lag gäller. Tvister kan prövas av Allmänna reklamationsnämnden (arn.se) eller svensk domstol.',
        `Kontakt: ${contact()}.`,
      ],
    },
  ],
};

export const healthInfo: LegalDoc = {
  id: 'halsa',
  title: 'Hälsa och säkerhet',
  intro: 'Nordlund Athletics ger allmän information om träning, kost och rehab. Appen är inte sjukvård och ersätter inte en bedömning av läkare, fysioterapeut eller dietist.',
  sections: [
    {
      heading: 'Innan du börjar',
      paragraphs: [
        'Rådfråga vården först om du har hjärt- eller kärlsjukdom, högt blodtryck, diabetes, en skada, är gravid eller nyförlöst, tar läkemedel, eller länge har varit otränad.',
      ],
    },
    {
      heading: 'Avbryt och sök vård',
      paragraphs: [
        'Vid bröstsmärta, tryck över bröstet, svimning eller yrsel, andnöd som inte går över, hjärtklappning, plötslig kraftig smärta, domningar eller svaghet i armar eller ben. Ring 112 vid akuta symtom, annars 1177.',
      ],
    },
    {
      heading: 'Fasta',
      paragraphs: [
        'Fasta passar inte om du är under 18, gravid eller ammar, har diabetes, har eller har haft en ätstörning, har lågt BMI, eller tar läkemedel som påverkas av mat. Fastor över 24 timmar bör du bara göra efter att ha pratat med vården.',
      ],
    },
    {
      heading: 'Kost',
      paragraphs: [
        'Kostschemana är generella och räknas fram från uppgifterna du fyller i. De passar inte vid sjukdom, allergier, graviditet eller ätstörning. Prata med en dietist om du behöver en anpassad kost.',
      ],
    },
    {
      heading: 'Recovery (rehab)',
      paragraphs: [
        'Rehabprogrammen är för vanliga, lindriga besvär. Låt en läkare eller fysioterapeut bedöma skadan om den är ny, kraftig, inte blir bättre inom några veckor, eller om du har något av varningstecknen i programmet.',
      ],
    },
    {
      heading: 'Utmaningar',
      paragraphs: [
        'Be a Navy SEAL och Ultraveckan är mycket krävande. De är bara för friska vuxna som redan tränar regelbundet. Bygg upp dig gradvis, ät och drick ordentligt och vila om kroppen säger ifrån.',
      ],
    },
  ],
};

export const legalDocs: Record<LegalDoc['id'], LegalDoc> = {
  integritet: privacyPolicy,
  villkor: termsOfUse,
  halsa: healthInfo,
};
