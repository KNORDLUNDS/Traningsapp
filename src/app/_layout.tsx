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
      </Stack>
    </StoreProvider>
  );
}
