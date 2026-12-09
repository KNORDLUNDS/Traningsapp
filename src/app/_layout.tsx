import { BarlowCondensed_700Bold } from '@expo-google-fonts/barlow-condensed/700Bold';
import { BarlowCondensed_800ExtraBold } from '@expo-google-fonts/barlow-condensed/800ExtraBold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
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
    <StoreProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.bg },
          headerTintColor: colors.text,
          headerTitleStyle: { fontFamily: fonts.display, fontSize: 22 },
          headerShadowVisible: false,
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: colors.bg },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Hem' }} />
        <Stack.Screen name="splits" options={{ title: 'Välj split' }} />
        <Stack.Screen name="pass" options={{ title: 'Pass', gestureEnabled: false }} />
        <Stack.Screen name="historik" options={{ title: 'Historik' }} />
        <Stack.Screen name="pass-detalj/[id]" options={{ title: 'Pass' }} />
      </Stack>
    </StoreProvider>
  );
}
