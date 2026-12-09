# Träningsapp

Mobilapp (React Native + Expo) för styrketräning. Första versionen innehåller:

- **Splits:** Helkropp, Överkropp/underkropp och Push/pull/ben med färdiga pass.
- **Passloggning:** vikt och reps per set, "förra gången" visas, vikter förifylls, vilotimer startar när du bockar av ett set.
- **Historik:** alla pass med datum, tid, antal set och total volym. Nya personliga rekord markeras.
- **Framsteg:** stapeldiagram per övning med tyngsta set per pass och uppskattat max (1RM).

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

## Struktur

- `src/app/` – skärmar (Expo Router)
- `src/data/` – övningar och splits
- `src/lib/` – typer, lagring och hjälpfunktioner
