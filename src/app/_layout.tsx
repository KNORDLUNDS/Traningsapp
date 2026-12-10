import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StoreProvider } from '../lib/store';
// Löpdelens GPS-motor måste laddas vid start (bakgrundsuppgiften definieras där).
import '../lib/runTracker';
import { colors } from '../lib/theme';

export default function RootLayout() {
  return (
    <StoreProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.bg },
          headerTintColor: colors.text,
          contentStyle: { backgroundColor: colors.bg },
        }}
      >
        <Stack.Screen name="index" options={{ title: 'Träningsapp' }} />
        <Stack.Screen name="splits" options={{ title: 'Välj split' }} />
        <Stack.Screen name="pass" options={{ title: 'Pass', gestureEnabled: false }} />
        <Stack.Screen name="historik" options={{ title: 'Historik' }} />
        <Stack.Screen name="pass-detalj/[id]" options={{ title: 'Pass' }} />
        <Stack.Screen name="framsteg" options={{ title: 'Framsteg' }} />
        <Stack.Screen name="forum/index" options={{ title: 'Forum' }} />
        <Stack.Screen name="forum/[forumId]" options={{ title: 'Forum' }} />
        <Stack.Screen name="forum/trad/[id]" options={{ title: 'Tråd' }} />
        <Stack.Screen name="forum/ny" options={{ title: 'Nytt inlägg' }} />
        <Stack.Screen name="profil/index" options={{ title: 'Min träning' }} />
        <Stack.Screen name="profil/redigera" options={{ title: 'Redigera profil' }} />
        <Stack.Screen name="profil/hitta" options={{ title: 'Hitta personer' }} />
        <Stack.Screen name="profil/folj" options={{ title: 'Följer' }} />
        <Stack.Screen name="profil/[id]" options={{ title: 'Profil' }} />
      </Stack>
    </StoreProvider>
  );
}
