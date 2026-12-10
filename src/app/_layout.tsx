import { BarlowCondensed_700Bold } from '@expo-google-fonts/barlow-condensed/700Bold';
import { BarlowCondensed_800ExtraBold } from '@expo-google-fonts/barlow-condensed/800ExtraBold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { premiumScreenLayout } from '../components/premiumUi';
import { AuthProvider, useAuth } from '../lib/auth';
import { GoalsProvider, useGoals } from '../lib/goals';
import { PremiumProvider } from '../lib/premium';
import { StoreProvider } from '../lib/store';
// Löpdelens GPS-motor måste laddas vid start (bakgrundsuppgiften definieras där).
import '../lib/runTracker';
import { colors, fonts } from '../lib/theme';

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    [fonts.display]: BarlowCondensed_700Bold,
    [fonts.displayHeavy]: BarlowCondensed_800ExtraBold,
  });

  // Vänta på typsnitten (men starta ändå om de av någon anledning inte går att ladda).
  if (!fontsLoaded && !fontError) return <View style={{ flex: 1, backgroundColor: colors.bg }} />;

  return (
    <AuthProvider>
      <PremiumProvider>
        <StoreProvider>
          <GoalsProvider>
            <StatusBar style="light" />
            <RootStack />
          </GoalsProvider>
        </StoreProvider>
      </PremiumProvider>
    </AuthProvider>
  );
}

/**
 * Utloggad: bara inloggningsskärmarna (src/app/(auth)) går att nå.
 * Inloggad: resten av appen. Nya skärmar måste läggas till i det inloggade blocket nedan,
 * annars kan de nås utan inloggning.
 *
 * Nytt konto: först frågorna om träningsmål (mal.tsx). Resten av appen går inte att nå förrän
 * de är besvarade eller överhoppade (se src/lib/goals.tsx).
 *
 * Premium: skärmar under utmaningar/, kost/ och recovery/ (se PREMIUM_AREAS i src/data/premium.ts) låses
 * automatiskt av premiumScreenLayout och visar Premium-sidan för den som inte har Premium.
 * Flikarna låses på samma sätt i src/app/(tabs)/_layout.tsx.
 */
function RootStack() {
  const { ready, user } = useAuth();
  const goals = useGoals();
  if (!ready || !goals.ready) return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
  const signedIn = user !== null;

  return (
    <Stack
      screenLayout={premiumScreenLayout}
      screenOptions={{
        headerStyle: { backgroundColor: colors.bg },
        headerTintColor: colors.text,
        headerTitleStyle: { fontFamily: fonts.display, fontSize: 22 },
        headerShadowVisible: false,
        headerBackButtonDisplayMode: 'minimal',
        contentStyle: { backgroundColor: colors.bg },
      }}
    >
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="(auth)/logga-in" options={{ headerShown: false, title: 'Logga in' }} />
        <Stack.Screen name="(auth)/registrera" options={{ headerShown: false, title: 'Skapa konto' }} />
        <Stack.Screen name="(auth)/verifiera" options={{ headerShown: false, title: 'Ange koden' }} />
        <Stack.Screen name="(auth)/glomt-losenord" options={{ headerShown: false, title: 'Glömt lösenordet' }} />
        <Stack.Screen name="(auth)/nytt-losenord" options={{ headerShown: false, title: 'Nytt lösenord' }} />
      </Stack.Protected>

      <Stack.Protected guard={signedIn && !goals.needsGoals}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Hem' }} />
        <Stack.Screen name="splits" options={{ title: 'Välj split' }} />
        <Stack.Screen name="pass" options={{ title: 'Pass', gestureEnabled: false }} />
        <Stack.Screen name="historik" options={{ title: 'Historik' }} />
        <Stack.Screen name="pass-detalj/[id]" options={{ title: 'Pass' }} />
        <Stack.Screen name="lopning/upplagg" />
        <Stack.Screen name="lopning/aktiv" />
        <Stack.Screen name="lopning/runda/[id]" />
        <Stack.Screen name="utmaningar/[id]/index" />
        <Stack.Screen name="utmaningar/[id]/test" />
        <Stack.Screen name="utmaningar/[id]/pass/[workout]" />
        <Stack.Screen name="utmaningar/[id]/resultat/[attempt]" />
        <Stack.Screen name="kost/[id]" />
        <Stack.Screen name="kost/fasta" />
        <Stack.Screen name="kost/profil" />
        <Stack.Screen name="recovery/[id]/index" />
        <Stack.Screen name="recovery/[id]/pass" />
        <Stack.Screen name="forum/index" options={{ title: 'Forum' }} />
        <Stack.Screen name="forum/[forumId]" options={{ title: 'Forum' }} />
        <Stack.Screen name="forum/trad/[id]" options={{ title: 'Tråd' }} />
        <Stack.Screen name="forum/ny" options={{ title: 'Nytt inlägg' }} />
        <Stack.Screen name="profil/index" options={{ title: 'Min träning' }} />
        <Stack.Screen name="profil/redigera" options={{ title: 'Redigera profil' }} />
        <Stack.Screen name="profil/hitta" options={{ title: 'Hitta personer' }} />
        <Stack.Screen name="profil/folj" options={{ title: 'Följer' }} />
        <Stack.Screen name="profil/[id]" options={{ title: 'Profil' }} />
        <Stack.Screen name="premium" options={{ title: 'Premium' }} />
      </Stack.Protected>

      {/* Villkor och integritetspolicy går att läsa både in- och utloggad. */}
      <Stack.Screen name="juridik/[doc]" options={{ title: 'Villkor' }} />

      {/* Efter det inloggade blocket, så att en vanlig inloggning hamnar på startsidan och inte här. */}
      <Stack.Protected guard={signedIn}>
        <Stack.Screen name="mal" options={{ headerShown: false, title: 'Mina mål', gestureEnabled: !goals.needsGoals }} />
      </Stack.Protected>
    </Stack>
  );
}
