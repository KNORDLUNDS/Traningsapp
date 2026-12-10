# Publicera Nordlund Athletics i App Store och Google Play

Det här är det du själv behöver göra. Koden är förberedd: `app.json`, `eas.json`, `app.config.js`, villkor, integritetspolicy, hälsovarningar och anmäl/blockera i forumet finns redan.

Ungefärlig ordning. Steg 1–3 kan göras samma dag, butiksgranskningen tar oftast 1–3 dagar.

## 1. Konton (cirka 1 timme + väntetid)

- [ ] **Apple Developer Program**, 99 USD/år: <https://developer.apple.com/programs/enroll/>. Som privatperson går det direkt med BankID-liknande verifiering. Som företag behövs ett D-U-N-S-nummer (gratis, tar några dagar).
- [ ] **Google Play Console**, 25 USD en gång: <https://play.google.com/console/signup>. Nya privatkonton måste testa appen med **minst 12 testare i 14 dagar** innan den får publiceras. Ett företagskonto slipper det kravet.
- [ ] **Expo-konto** (gratis): <https://expo.dev/signup>. Kör sedan i projektmappen:
  ```bash
  npx eas-cli@latest login
  npx eas-cli@latest init
  ```

## 2. Databas (Supabase, gratis) (cirka 30 minuter)

- [ ] Skapa ett projekt på <https://supabase.com>. **Välj en region i EU** (t.ex. Stockholm eller Frankfurt), integritetspolicyn lovar det.
- [ ] Kör filerna i SQL Editor i den här ordningen: `supabase/forum.sql`, `supabase/profiles.sql`, `supabase/premium.sql`, `supabase/moderation.sql`.
- [ ] Ställ in inloggning med mejlkod enligt README, avsnittet *Slå på inloggning i Supabase*.
- [ ] Lägg in en egen SMTP-tjänst för mejlen (Supabase inbyggda klarar bara några mejl i timmen). Gratis: Resend eller Brevo.
- [ ] Lägg in nycklarna i EAS så att de kommer med i bygget:
  ```bash
  npx eas-cli@latest env:create --name EXPO_PUBLIC_SUPABASE_URL --value https://<projekt>.supabase.co --environment production --visibility plaintext
  npx eas-cli@latest env:create --name EXPO_PUBLIC_SUPABASE_KEY --value sb_publishable_... --environment production --visibility plaintext
  ```
- [ ] Teckna Supabase personuppgiftsbiträdesavtal (DPA). Det finns under *Settings → Legal* i Supabase.

## 3. Uppgifter i appen

- [ ] Fyll i `LEGAL_OWNER` i `src/data/legal.ts`: ditt namn eller företag, organisationsnummer, adress och en mejladress som du läser.
- [ ] Byt `bundleIdentifier` och `package` i `app.json` om du vill ha ett annat id än `se.nordlundathletics.app`. Det går **inte** att ändra efter första publiceringen.
- [ ] Låt gärna en jurist läsa villkoren och integritetspolicyn (`src/data/legal.ts`). De är utkast.
- [ ] Publicera samma texter på en webbsida (t.ex. gratis med GitHub Pages, Notion eller Carrd). Butikerna kräver en länk till integritetspolicyn, och Apple vill ha en länk till villkoren för prenumerationer.

## 4. Granskning av innehållet

- [ ] **Recovery:** låt en legitimerad fysioterapeut läsa igenom rehabprogrammen (`src/data/recovery.ts`), särskilt varningstecknen och doserna.
- [ ] **Fasta och kost:** gärna en dietist för fastorna över 24 timmar och kostschemana.
- [ ] Bestäm vem som läser forumanmälningar. Butikerna vill att anmält innehåll granskas inom 24 timmar. Anmälningarna syns i Supabase med `select * from public.forum_reported;` (se `supabase/moderation.sql`).

## 5. Google Maps för Android (cirka 15 minuter)

Kartan i löpdelen behöver en nyckel på Android (iPhone använder Apple Maps).

- [ ] Skapa ett projekt i Google Cloud Console, aktivera **Maps SDK for Android** och skapa en API-nyckel. Begränsa den till Android-appen `se.nordlundathletics.app`.
- [ ] Lägg in den:
  ```bash
  npx eas-cli@latest env:create --name GOOGLE_MAPS_ANDROID_API_KEY --value <nyckel> --environment production --visibility secret
  ```

## 6. Premium, 99 kr/månad

Köp är i testläge i appen tills detta är gjort.

- [ ] Apple: skriv under **Paid Apps Agreement** och fyll i bank- och skatteuppgifter i App Store Connect (*Business*).
- [ ] Apple: skapa en prenumerationsgrupp "Premium" och en automatiskt förnyad prenumeration med produkt-id `premium_monthly`, 1 månad, 99 kr.
- [ ] Google: fyll i betalprofilen och skapa en prenumeration med produkt-id `premium_monthly`, månadsvis, 99 kr.
- [ ] Ansök om **Small Business Program** hos Apple och 15 %-nivån hos Google, så tar butikerna 15 % i stället för 30 %.
- [ ] Skapa ett gratis konto på RevenueCat och koppla båda butikerna. Sedan behövs en kodändring (be mig): installera `react-native-purchases`, koppla *Starta Premium* och *Återställ köp* till RevenueCat, lägg in webhooken som skriver till tabellen `subscriptions` och sätt `billingTestMode = false` i `src/lib/premium.tsx`.

## 7. Bygga och skicka in

```bash
npx eas-cli@latest build --platform all --profile production
npx eas-cli@latest submit --platform ios --latest
npx eas-cli@latest submit --platform android --latest
```

Första gången frågar EAS om certifikat och nycklar. Svara ja så sköter EAS dem. För Android behöver du ladda upp den första filen (.aab) för hand i Play Console, sedan går `submit` automatiskt (det kräver en servicekontonyckel, EAS förklarar hur).

## 8. Butikssidorna

**Båda butikerna**

- [ ] Namn: *Nordlund Athletics*. Undertitel/kort beskrivning, t.ex. "Styrka, löpning och utmaningar".
- [ ] Beskrivning (förslag längre ner).
- [ ] Skärmbilder: iPhone 6,9" (1320 × 2868) minst 3 st, Android telefon minst 2 st. Appen är bara för telefon (`supportsTablet: false`), så iPad-bilder behövs inte.
- [ ] Länk till integritetspolicy och supportsida/mejl.
- [ ] Kategori: *Hälsa och träning*.
- [ ] Testkonto till granskarna (mejl och lösenord, gärna med Premium påslaget för hand, se slutet av `supabase/premium.sql`).

**App Store Connect**

- [ ] *App Privacy*: ange att appen samlar in **Kontaktinfo (mejl, namn)**, **Användarinnehåll (foruminlägg)** och **Hälsa och träning (träningssammanfattning på offentlig profil)**, kopplat till användaren, inte för spårning.
- [ ] Åldersgräns: svara på frågeformuläret ärligt (användarinnehåll, medicinsk information). Räkna med 12+ eller 17+ beroende på svaren.
- [ ] Granskningsanteckning: förklara att GPS i bakgrunden används för att mäta löprundor när skärmen är låst.

**Google Play Console**

- [ ] *Data safety*: samma uppgifter som Apple ovan. Data krypteras vid överföring, användaren kan begära radering (i appen).
- [ ] *Health apps declaration*: appen är en träningsapp, inte en medicinteknisk produkt.
- [ ] *Location permissions*: bakgrundsplats kräver en deklaration och en kort video (30 s) som visar en löprunda med låst skärm.
- [ ] *Content rating* (IARC-formuläret) och *Target audience*: 16 år och äldre.
- [ ] Ange kontot-radering: länk eller beskrivning (Min träning → Konto → Ta bort mitt konto).

### Förslag på beskrivning

> Nordlund Athletics är träningsappen för dig som vill ha allt på ett ställe.
>
> STYRKA: Färdiga splits, logga vikt och reps, se förra gången och följ dina framsteg.
> LÖPNING: GPS med karta, kilometertider, tempopass och intervaller med röstcoach.
> UTMANINGAR: Träna mot antagningstestet i Be a Navy SEAL, klara Ultraveckan eller spring Julkalendern.
> KOST: Kostscheman anpassade efter dig, måltider i gram och en fastetimer.
> RECOVERY: Rehabprogram för vanliga besvär i rygg, nacke, axel, knä och fot.
> FORUM: Dela pass, ställ frågor och följ andra.
>
> Styrka, löpning, forum och Julkalendern är gratis. Premium (99 kr/månad) låser upp utmaningar, kost och recovery.
>
> Appen ersätter inte vården. Rådfråga läkare innan du börjar om du har en sjukdom eller skada.

## Vad som redan är gjort i koden

- `app.json`: namn, bundle-id/paket-id, versionsnummer, mörk splash, inga krypteringsfrågor (`usesNonExemptEncryption: false`), bara telefon, blockerade onödiga Android-behörigheter.
- `eas.json`: profiler för `preview` (testa på egen telefon) och `production` (butikerna) med automatiska byggnummer.
- `app.config.js`: lägger in Google Maps-nyckeln från EAS utan att den hamnar i git.
- Villkor, integritetspolicy och *Hälsa och säkerhet* i appen (`/juridik/...`), länkade från registreringen, Premium-sidan och kontorutan.
- Samtycke vid registrering: ålder, villkor och uttryckligt samtycke till hälsouppgifter (GDPR artikel 9).
- Hälsovarningar på Kost, Fasta, utmaningarna och testet. Recovery hade redan varningstecken per program.
- Forum: anmäl inlägg, blockera personer, bara inloggade får skriva, och egna inlägg raderas med kontot.
- Premium-sidan: pris, förnyelsevillkor, *Återställ köp* och länkar till villkoren, som Apple kräver.
- Ta bort konto i appen (krav från båda butikerna) fanns redan.
