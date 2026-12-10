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

All data sparas lokalt i telefonen.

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
