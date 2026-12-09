import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Platform, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { RunButton } from '../../components/runUi';
import { Card, H1, H2, Muted } from '../../components/ui';
import { describeLength, getRunWorkout } from '../../data/runWorkouts';
import { formatPace, zoneNames, zonePace } from '../../lib/geo';
import { updateRunSettings, useRunStore } from '../../lib/runStore';
import { startRun, useTracker } from '../../lib/runTracker';
import { run as runColors, zoneColors } from '../../lib/runTheme';
import { colors } from '../../lib/theme';

export default function Upplagg() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const workout = getRunWorkout(id);
  const { settings } = useRunStore();
  const tracker = useTracker();
  const [error, setError] = useState<string | null>(null);
  const starting = tracker.status === 'starting';

  async function start() {
    setError(null);
    const res = await startRun(workout.id, settings);
    if (res.ok) router.replace('/lopning/aktiv');
    else setError(res.message);
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Stack.Screen options={{ title: workout.steps.length ? 'Pass' : 'Löptur' }} />
      <H1>{workout.name}</H1>
      <Muted>{workout.description}</Muted>

      {workout.steps.length > 0 && (
        <Card>
          <H2>Upplägg</H2>
          <View style={{ height: 8 }} />
          {workout.steps.map((s, i) => {
            const target = zonePace(s.zone, settings.fiveKPace);
            return (
              <View key={i} style={styles.step}>
                <View style={[styles.stepBar, { backgroundColor: zoneColors[s.zone] }]} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.stepLabel}>{s.label}</Text>
                  <Muted>
                    {zoneNames[s.zone]}
                    {target ? ` · ${formatPace(target[0])}–${formatPace(target[1])} /km` : ''}
                  </Muted>
                </View>
                <Text style={styles.stepLen}>{describeLength(s)}</Text>
              </View>
            );
          })}
        </Card>
      )}

      <Card>
        <View style={styles.switchRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.stepLabel}>Röstbesked</Text>
            <Muted>Säger tempo varje km och när det är dags att byta steg.</Muted>
          </View>
          <Switch
            value={settings.voice}
            onValueChange={(v) => updateRunSettings({ voice: v })}
            trackColor={{ true: runColors.accent, false: colors.cardAlt }}
          />
        </View>
      </Card>

      {Platform.OS === 'web' && (
        <Muted>GPS-spårning fungerar bäst i mobilen. I webbläsaren går det bara att testa.</Muted>
      )}
      {error && <Text style={styles.error}>{error}</Text>}

      <RunButton big title={starting ? 'Startar GPS…' : 'Starta'} onPress={start} disabled={starting || tracker.status !== 'idle'} />
      {tracker.status !== 'idle' && !starting && (
        <Muted>Du har redan en löptur igång. Avsluta den först.</Muted>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12, paddingBottom: 40 },
  step: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 },
  stepBar: { width: 4, alignSelf: 'stretch', borderRadius: 2 },
  stepLabel: { color: colors.text, fontSize: 15, fontWeight: '600' },
  stepLen: { color: colors.text, fontWeight: '600', fontVariant: ['tabular-nums'] },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  error: { color: colors.danger, fontSize: 15 },
});
