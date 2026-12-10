# NORDLUND ATHLETICS

Mobilapp (React Native + Expo) för styrketräning och löpning. Appen innehåller:

- **Splits:** Helkropp, Överkropp/underkropp och Push/pull/ben med färdiga pass.
- **Passloggning:** vikt och reps per set, "förra gången" visas, vikter förifylls, vilotimer startar när du bockar av ett set.
- **Historik:** alla pass med datum, tid, antal set och total volym. Nya personliga rekord markeras.
- **Framsteg:** stapeldiagram per övning med tyngsta set per pass och uppskattat max (1RM).

### Löpning (GPS)

- **GPS-spårning** av löprundor med karta (Apple Maps på iPhone, Google Maps på Android), distans, tid, aktuellt tempo och snittempo.
- **Kilometertider** räknas automatiskt, med röst och vibration vid varje km.
- **Pass med tempo:** lugn distans, tempopass, intervaller (6 × 400 m, 5 × 1000 m, pyramid) och fartlek. Appen visar vilket steg du är på, hur mycket som är kvar, målintervall för tempot och säger till när det är dags att byta.
- **Ditt 5 km-tempo** styr målen i alla pass (lugnt, distans, tempo, intervall). Ändra det när du blir snabbare.
- **Historik och detaljer:** alla rundor med ruttbild, karta, tempo per km, höjdmeter och hur väl du träffade målen i varje del.
- **Rekord:** snabbaste km, 5 km, 10 km och längsta runda.
- Pausa/fortsätt, och om appen stängs mitt i ett pass kan du spara det i efterhand.

### Utmaningar

- **Be a Navy SEAL:** träna mot antagningstestet PST (500 yards simning, armhävningar och situps på 2 min, pull-ups, 1,5 miles löpning) med de officiella kraven för **Godkänd** och **Elit**.
- **Guidat test:** appen tar dig genom momenten i rätt ordning med tidtagning, repsräknare, 2-minutersnedräkning och vila emellan. Resultat kan också fyllas i direkt.
- **8-veckorsprogram** med styrka, löpning och simning, test vecka 1, 4 och 8. Reps och måltempo räknas från ditt senaste test.
- **Julkalendern:** 1 km den 1 december, 2 km den 2 december och så vidare till 24 km på julafton (300 km totalt). En lucka per dag, dagens GPS-rundor räknas in automatiskt (flera rundor samma dag läggs ihop), och luckor kan bockas av för hand vid löpband. Visar km klart, antal luckor och dagar i rad.
- Nya utmaningar läggs till i `src/data/challenges.ts`.

### Recovery (rehab)

- **8 rehabprogram** för vanliga besvär: ländrygg, bröstrygg, nacke, axel, knä (löparknä), hälsena, fotled (stukning) och hälsporre.
- Varje program har **faser** (t.ex. Lugna ner → Stabilitet → Tillbaka till träning) med övningar, dos, instruktioner och när du kan gå vidare.
- **Varningstecken** ("Sök vård om") och en smärtregel för hur ont det får göra.
- **Pass med checklista** och timer för övningar med hålltid. Skatta smärtan 0–10 före och efter, och följ kurvan över tid.
- Programmen ersätter inte vården.

### Kost

- **Sju kostscheman:** Bygga muskler, Växtbaserad styrka, Gå ner i fett, Periodisk fasta 16:8, Balans, Uthållighet och Bränsle för hård utbildning (för Be a Navy SEAL och Ultraveckan).
- **Roliga dieter att testa:** Carnivore, Keto, Medelhavskost, Stenålderskost (paleo) och Krigardieten, var och en med en ärlig ruta om vad forskningen säger.
- **Fasta:** fastetimer med tio längder, från 12:12 och 16:8 till OMAD, 24, 36, 48 och 72 timmar. Visar tid kvar, vad som händer i kroppen just nu och vad som kommer härnäst, varningar för långa fastor och historik över dina fastor. Startsidan visar timern när en fasta pågår.
- **Ditt energibehov:** fyll i kön, ålder, längd, vikt och aktivitetsnivå. Appen räknar ut underhållsbehovet (Mifflin–St Jeor) och anpassar alla scheman.
- **Träningsdag och vilodag:** mer energi och mat runt passet på träningsdagar, lite mindre på vilodagar.
- **Riktig mat i gram och dl:** två menyer per schema (dag A och dag B) som växlar. Portionerna skalas så att dagen hamnar på ditt mål i kcal och protein.
- **Idag:** följ ett schema och bocka av måltiderna. Startsidan visar hur mycket du ätit av dagens kcal och protein.

### Gratis och Premium

- **Gratis:** styrketräning, löpning, forum, Min träning och utmaningen Julkalendern.
- **Premium, 99 kr/månad:** allt, inklusive **utmaningar** (Be a Navy SEAL, Ultraveckan), **kost** (kostscheman och fasta) och **recovery** (rehabprogram).

Vad som ingår i Premium styrs på ett ställe, `src/data/premium.ts`. Se avsnittet *Premium* längre ner.

### Forum

- **Ett forum per träningstyp:** Allmänt, Löpning, Styrketräning, Utmaningar, Kost och återhämtning.
- **Rehabforum per kroppsdel:** Ländrygg, Knä, Axel, Nacke och övre rygg, Höft och ljumske, Fot, vad och hälsena.
- **Trådar och svar:** starta en tråd med rubrik och text, och svara i andras trådar.
- **Dela träningspass:** knappen *Dela i forumet* finns på varje styrkepass och löprunda. Passet visas som ett kort med tid, volym eller tempo och övningar/kilometertider. Du kan också bifoga ett pass när du skriver.
- Nya forum läggs till i `src/data/forums.ts`.

Träningsdata sparas lokalt i telefonen. Forumet delas mellan användare när det är kopplat till Supabase (se nedan), annars sparas det också bara i telefonen.

## Publicera i App Store och Google Play

Allt som behövs för att publicera appen, i ordning, står i [docs/publicering.md](docs/publicering.md). Villkor, integritetspolicy och hälsotexter finns i `src/data/legal.ts`.

## Köra appen i mobilen

1. Installera [Node.js](https://nodejs.org) (LTS) på datorn.
2. Installera appen **Expo Go** i mobilen (App Store / Google Play).
3. I projektmappen på datorn:
   ```bash
   npm install
   npx expo start
   ```
4. Skanna QR-koden som visas med kameran (iPhone) eller Expo Go (Android).

### GPS med låst skärm

I **Expo Go** fungerar löpningen fullt ut, men appen måste vara öppen under passet (skärmen hålls tänd automatiskt).
För att spårningen ska fortsätta med **låst skärm** behövs en egen build av appen, eftersom Expo Go inte tillåter bakgrunds-GPS:

```bash
npx eas-cli@latest build --profile development --platform ios   # eller android
```

Appen väljer själv: i en egen build körs GPS i bakgrunden (med en notis på Android), annars används läget "håll appen öppen".

> För Android-builds utanför Expo Go behöver Google Maps en API-nyckel. Lägg in den i `app.json` under pluginet `react-native-maps` som `{ "androidGoogleMapsApiKey": "DIN_NYCKEL" }`.

## Koppla forumet till Supabase (gratis)

För att alla som har appen ska se samma forum behövs en databas. [Supabase](https://supabase.com) har en gratisnivå som räcker gott.

1. Skapa ett konto och ett nytt projekt på supabase.com.
2. Öppna **SQL Editor**, klistra in innehållet i `supabase/forum.sql` och tryck **Run**.
3. Gå till **Project Settings → API Keys** och kopiera *Project URL* och *Publishable key*.
4. Skapa filen `.env` i projektmappen (utgå från `.env.example`):
   ```
   EXPO_PUBLIC_SUPABASE_URL=https://ditt-projekt.supabase.co
   EXPO_PUBLIC_SUPABASE_KEY=sb_publishable_...
   ```
5. Starta om `npx expo start`. Den gula rutan om testläge försvinner när forumet är kopplat.

Alla kan läsa och skriva, men ingen kan ändra eller ta bort andras inlägg via appen. Moderering (ta bort inlägg) görs i Supabase under **Table Editor → forum_posts**. Rapportering av inlägg är nästa steg om appen ska ut till fler.

## Min träning (profil och följare)

Under **Min träning** på startsidan sammanfattar du dig själv: namn, om mig, mål just nu och vad du tränar. Appen lägger till statistik, personliga rekord och senaste passen automatiskt.

- **Offentlig:** alla kan hitta dig under *Hitta personer*, se profilen och följa dig.
- **Privat:** bara du ser profilen och ingen kan följa dig (befintliga följare tas bort). Statistiken skickas inte till servern. Du kan fortfarande följa andra.

Profilerna använder samma Supabase-projekt som forumet. Kör `supabase/profiles.sql` i SQL Editor efter `forum.sql`. Utan Supabase körs profilerna i testläge i telefonen, med några exempelpersoner att följa.

Profilen hör till ditt konto. Loggar du in i en ny telefon följer profilen med.

## Struktur

- `src/app/` – skärmar (Expo Router)
- `src/data/` – övningar och splits
- `src/lib/` – typer, lagring och hjälpfunktioner
- `src/app/lopning/` – löpskärmar (översikt, upplägg, pågående runda, detaljer)
- `src/lib/runTracker.ts` – GPS-motorn (filtrering, km-tider, intervallsteg, röst)
- `src/data/runWorkouts.ts` – löppassen (lägg till egna här)
- `src/data/diets.ts` och `src/data/foods.ts` – kostscheman och livsmedel (lägg till egna här)
- `src/lib/nutrition.ts` – energibehov, makron och portionsskalning
- `src/data/recovery.ts` – rehabprogrammen i Recovery (lägg till egna här)
- `src/app/forum/` – forumskärmar (översikt, trådar, tråd, nytt inlägg)
- `src/data/forums.ts` – vilka forum som finns
- `src/lib/forumApi.ts` – forumets lagring (Supabase eller lokalt)
- `supabase/forum.sql` – databastabellen för forumet
- `src/data/premium.ts` – vad som är gratis och vad som kräver Premium
- `src/lib/premium.tsx`, `src/components/premiumUi.tsx` – Premium-status, Premium-sidan och låset
- `supabase/premium.sql` – prenumerationerna
- `supabase/moderation.sql` – anmälan av foruminlägg och att bara inloggade får skriva
- `src/data/legal.ts` – villkor, integritetspolicy och hälsa och säkerhet

## Inloggning med mejl

Appen börjar med en inloggningssida. Man skapar konto med **mejladress** och ett lösenord (minst 8 tecken, bokstäver och siffror). En kod skickas med mejl för att bekräfta att adressen är din.

- **Logga in** med mejl och lösenord.
- **Glömt lösenordet?** skickar en kod, och sedan väljer man ett nytt lösenord.
- **Logga ut** och **Ta bort mitt konto** finns under Min träning.
- Du förblir inloggad när appen startas om. Förnyelsenyckeln sparas i telefonens säkra lagring (Keychain/Keystore).
- Träningspassen sparas fortfarande i telefonen. Kontot styr profilen, följare och forumet.

### Frågor om träningsmål efter nytt konto

Direkt när kontot är bekräftat får man sex snabba frågor (`src/app/mal.tsx`): främsta mål, vad man mer vill få ut, hur van man är, pass i veckan och minuter per pass, vad man vill träna och ett konkret mål med egna ord. Sedan visas ett förslag på upplägg, t.ex. vilken split som passar och hur passen fördelas mellan styrka och löpning, och splitten kan väljas med ett tryck.

- Frågorna går att hoppa över. Resten av appen går inte att nå förrän man svarat eller hoppat över.
- Svaren syns som **Mitt mål** på startsidan och går att ändra där. De fyller i "Mitt mål just nu" och träningsformerna i Min träning.
- Svaren sparas i telefonen per konto. Frågorna och förslagen finns i `src/data/goals.ts`.

Utan Supabase körs inloggningen i **testläge**: kontot finns bara i telefonen och koden visas på skärmen i stället för att skickas.

### Slå på inloggning i Supabase

Inloggningen använder Supabase Auth i samma projekt som forumet.

1. Kör `supabase/profiles.sql` igen i SQL Editor (den kopplar profilerna till kontona). Profiler som skapades innan inloggningen fanns tas bort, de skapas igen när man loggat in.
2. Under **Authentication → Sign In / Providers → Email** ska *Enable Email provider* och *Confirm email* vara på. Under **Authentication → Emails → Confirm signup** och **Reset password**, byt mallen så att den visar koden i stället för en länk, t.ex. `<p>Din kod: <strong>{{ .Token }}</strong></p>`. Supabase inbyggda mejl räcker för test (några få mejl i timmen). För riktig drift, lägg in en egen SMTP under **Authentication → Emails → SMTP Settings**.
3. Starta om `npx expo start`. Den gula testlägesrutan på inloggningssidan försvinner när servern är kopplad.

## Premium (99 kr/månad)

Skärmar under `utmaningar/`, `kost/` och `recovery/` låses automatiskt för den som inte har Premium och visar Premium-sidan i stället. Det görs av `premiumScreenLayout` i `src/app/_layout.tsx`. Har appen flikar (`src/app/(tabs)/_layout.tsx`), lägg till samma rad där: `<Tabs screenLayout={premiumScreenLayout} ...>`.

- **Premium-sidan** (`/premium`) visar pris, vad som ingår och vad som alltid är gratis. Den nås från startsidan och från *Min träning → Konto*.
- **Flytta något mellan gratis och Premium:** ändra `PREMIUM_AREAS` i `src/data/premium.ts`.
- **Julkalendern är gratis** som smakprov på utmaningarna (`freeIds` i `PREMIUM_AREAS`). Översikten över utmaningar är också öppen, så man ser vad som finns. Visa ett lås på de andra i listan med `isFreeInArea('utmaningar', id)`.
- **Vem som har Premium** står i tabellen `subscriptions` i Supabase. Kör `supabase/premium.sql` i SQL Editor efter `profiles.sql`. Appen kan bara läsa sin egen rad, ingen kan ge sig själv Premium från appen.
- **Ge någon Premium för hand** (t.ex. testare): se kommentaren längst ner i `supabase/premium.sql`.

### Testläge

Betalning är inte inkopplad än (`billingTestMode` i `src/lib/premium.tsx`). Tills dess startar knappen *Starta Premium* en gratis testprenumeration som bara sparas i telefonen, och den kan avslutas igen på Premium-sidan. En gul ruta på Premium-sidan visar att det är testläge.

### Koppla på riktig betalning

Apple och Google kräver att prenumerationer på innehåll i appen köps via App Store och Google Play (butikerna tar 15 % av priset för mindre utvecklare). Det som behövs:

1. Konto i **Apple Developer Program** och **Google Play Console**.
2. Skapa en automatiskt förnyad prenumeration med id `premium_monthly` för 99 kr/månad i båda butikerna.
3. Ett köpbibliotek i appen, t.ex. RevenueCat (`react-native-purchases`), som sköter köp, kvitton och förnyelser i båda butikerna. Det kräver en egen build (inte Expo Go).
4. En webhook från RevenueCat (eller butikerna) som skriver till `subscriptions` med service role-nyckeln.
5. Sätt `billingTestMode = false` och låt `subscribe` i `src/lib/premium.tsx` starta köpet.
