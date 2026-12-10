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
import { colors } from '../lib/theme';

export default function RootLayout() {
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
        <Stack.Screen name="index" options={{ title: 'Träningsapp' }} />
        <Stack.Screen name="splits" options={{ title: 'Välj split' }} />
        <Stack.Screen name="pass" options={{ title: 'Pass', gestureEnabled: false }} />
        <Stack.Screen name="historik" options={{ title: 'Historik' }} />
        <Stack.Screen name="pass-detalj/[id]" options={{ title: 'Pass' }} />
        <Stack.Screen name="framsteg" options={{ title: 'Framsteg' }} />
        <Stack.Screen name="lopning/index" />
        <Stack.Screen name="lopning/upplagg" />
        <Stack.Screen name="lopning/aktiv" />
        <Stack.Screen name="lopning/runda/[id]" />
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

      {/* Efter det inloggade blocket, så att en vanlig inloggning hamnar på startsidan och inte här. */}
      <Stack.Protected guard={signedIn}>
        <Stack.Screen name="mal" options={{ headerShown: false, title: 'Mina mål', gestureEnabled: !goals.needsGoals }} />
      </Stack.Protected>
    </Stack>
  );
}
