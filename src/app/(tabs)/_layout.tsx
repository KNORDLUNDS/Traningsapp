import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import { ComponentProps } from 'react';
import { ColorValue, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { premiumScreenLayout } from '../../components/premiumUi';
import { colors, fonts } from '../../lib/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

function icon(name: IconName, active: IconName) {
  return ({ color, focused }: { color: ColorValue; focused: boolean }) => (
    <Ionicons name={focused ? active : name} size={22} color={color as string} />
  );
}

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  return (
    // Kost och Recovery visar Premium-sidan för gratiskonton (se src/data/premium.ts).
    <Tabs
      screenLayout={premiumScreenLayout}
      screenOptions={{
        headerStyle: { backgroundColor: colors.bg },
        headerTintColor: colors.text,
        headerTitleStyle: { fontFamily: fonts.displayHeavy, fontSize: 28, textTransform: 'uppercase' },
        headerTitleAlign: 'left',
        headerShadowVisible: false,
        sceneStyle: { backgroundColor: colors.bg },
        tabBarStyle: {
          backgroundColor: colors.bg,
          borderTopColor: colors.border,
          height: 60 + insets.bottom,
        },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: '#5f646e',
        // Sju flikar: etiketten får vara lite bredare än fliken så att den inte kapas på smala telefoner.
        tabBarLabel: ({ color, children }) => (
          <Text numberOfLines={1} style={{ color, width: 52, minWidth: 52, textAlign: 'center', fontSize: 10, lineHeight: 14, fontWeight: '600' }}>
            {children}
          </Text>
        ),
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Hem', headerShown: false, tabBarIcon: icon('home-outline', 'home') }} />
      <Tabs.Screen name="styrka" options={{ title: 'Styrka', tabBarIcon: icon('barbell-outline', 'barbell') }} />
      <Tabs.Screen name="lopning" options={{ title: 'Löpning', tabBarIcon: icon('walk-outline', 'walk') }} />
      <Tabs.Screen name="utmaningar" options={{ title: 'Utmaning', tabBarIcon: icon('flag-outline', 'flag') }} />
      <Tabs.Screen name="kost" options={{ title: 'Kost', tabBarIcon: icon('nutrition-outline', 'nutrition') }} />
      <Tabs.Screen name="recovery" options={{ title: 'Recovery', tabBarIcon: icon('bandage-outline', 'bandage') }} />
      <Tabs.Screen name="framsteg" options={{ title: 'Framsteg', tabBarIcon: icon('stats-chart-outline', 'stats-chart') }} />
    </Tabs>
  );
}
