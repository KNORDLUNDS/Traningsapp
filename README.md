# Träningsapp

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

### Forum

- **Ett forum per träningstyp:** Allmänt, Löpning, Styrketräning, Utmaningar, Kost och återhämtning.
- **Rehabforum per kroppsdel:** Ländrygg, Knä, Axel, Nacke och övre rygg, Höft och ljumske, Fot, vad och hälsena.
- **Trådar och svar:** starta en tråd med rubrik och text, och svara i andras trådar.
- **Dela träningspass:** knappen *Dela i forumet* finns på varje styrkepass och löprunda. Passet visas som ett kort med tid, volym eller tempo och övningar/kilometertider. Du kan också bifoga ett pass när du skriver.
- Nya forum läggs till i `src/data/forums.ts`.

Träningsdata sparas lokalt i telefonen. Forumet delas mellan användare när det är kopplat till Supabase (se nedan), annars sparas det också bara i telefonen.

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

Alla kan läsa och skriva, men ingen kan ändra eller ta bort andras inlägg via appen. Moderering (ta bort inlägg) görs i Supabase under **Table Editor → forum_posts**. Inloggning och rapportering av inlägg är nästa steg om appen ska ut till fler.

## Min träning (profil och följare)

Under **Min träning** på startsidan sammanfattar du dig själv: namn, om mig, mål just nu och vad du tränar. Appen lägger till statistik, personliga rekord och senaste passen automatiskt.

- **Offentlig:** alla kan hitta dig under *Hitta personer*, se profilen och följa dig.
- **Privat:** bara du ser profilen och ingen kan följa dig (befintliga följare tas bort). Statistiken skickas inte till servern. Du kan fortfarande följa andra.

Profilerna använder samma Supabase-projekt som forumet. Kör `supabase/profiles.sql` i SQL Editor efter `forum.sql`. Utan Supabase körs profilerna i testläge i telefonen, med några exempelpersoner att följa.

Det finns ingen inloggning än. Telefonen skapar ett eget id och en hemlig nyckel, och servern kräver nyckeln för att ändra profilen eller följa någon. Byter man telefon följer profilen inte med, det löses när inloggning kommer.

## Struktur

- `src/app/` – skärmar (Expo Router)
- `src/data/` – övningar och splits
- `src/lib/` – typer, lagring och hjälpfunktioner
- `src/app/lopning/` – löpskärmar (översikt, upplägg, pågående runda, detaljer)
- `src/lib/runTracker.ts` – GPS-motorn (filtrering, km-tider, intervallsteg, röst)
- `src/data/runWorkouts.ts` – löppassen (lägg till egna här)
- `src/app/forum/` – forumskärmar (översikt, trådar, tråd, nytt inlägg)
- `src/data/forums.ts` – vilka forum som finns
- `src/lib/forumApi.ts` – forumets lagring (Supabase eller lokalt)
- `supabase/forum.sql` – databastabellen för forumet
