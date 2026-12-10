import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { RouteMap } from '../../../components/RouteMap';
import { RunButton, Stat } from '../../../components/runUi';
import { Card, H1, H2, Muted } from '../../../components/ui';
import { formatClock, formatKm, formatPace, paceOf, zoneNames } from '../../../lib/geo';
import { deleteRun, useRunStore } from '../../../lib/runStore';
import { run as runColors, zoneColors } from '../../../lib/runTheme';
import { colors, formatDate } from '../../../lib/theme';

export default function Runda() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { runs, ready } = useRunStore();
  const [confirm, setConfirm] = useState(false);
  const r = runs.find((x) => x.id === id);

  if (!r) {
    return (
      <View style={{ padding: 24 }}>
        <Stack.Screen options={{ title: 'Löptur' }} />
        <Muted>{ready ? 'Löpturen hittades inte.' : 'Laddar…'}</Muted>
      </View>
    );
  }

  const avg = paceOf(r.distance, r.movingTime);
  const fullKm = r.splits.length;
  const restMeters = r.distance - fullKm * 1000;
  const restSec = r.movingTime - r.splits.reduce((a, b) => a + b, 0);
  const rows = r.splits.map((sec, i) => ({ label: String(i + 1), pace: sec }));
  if (restMeters >= 50 && restSec > 0) rows.push({ label: formatKm(fullKm * 1000 + restMeters, 2), pace: restSec / (restMeters / 1000) });
  const fastest = Math.min(...rows.map((x) => x.pace));
  const slowest = Math.max(...rows.map((x) => x.pace));
  const start = new Date(r.startedAt);
  const time = `${String(start.getHours()).padStart(2, '0')}:${String(start.getMinutes()).padStart(2, '0')}`;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Stack.Screen options={{ title: 'Löptur' }} />
      {r.route.flat().length > 1 ? (
        <RouteMap route={r.route} style={styles.map} />
      ) : (
        <View style={[styles.map, styles.noMap]}>
          <Muted>Ingen GPS-rutt sparades</Muted>
        </View>
      )}

      <View>
        <H1>{r.workoutName}</H1>
        <Muted>
          {formatDate(r.startedAt)} kl {time}
        </Muted>
      </View>

      <Card>
        <View style={styles.statRow}>
          <Stat value={formatKm(r.distance)} unit="km" label="Distans" />
          <Stat value={formatClock(r.movingTime)} label="Tid" />
        </View>
        <View style={{ height: 14 }} />
        <View style={styles.statRow}>
          <Stat value={formatPace(avg)} unit="/km" label="Snittempo" />
          <Stat value={`${r.elevationGain}`} unit="m" label="Höjdmeter" />
        </View>
      </Card>

      {r.steps.length > 0 && (
        <Card>
          <H2>Passets delar</H2>
          <View style={{ height: 8 }} />
          {r.steps.filter((s) => s.meters >= 10 || s.seconds >= 15).map((s, i) => {
            const pace = paceOf(s.meters, s.seconds);
            let hit: string | null = null;
            let hitColor: string = colors.muted;
            if (s.targetPace && pace) {
              if (pace < s.targetPace[0]) [hit, hitColor] = ['snabbare än mål', '#2f80ed'];
              else if (pace > s.targetPace[1]) [hit, hitColor] = ['långsammare än mål', '#d98200'];
              else [hit, hitColor] = ['i mål', colors.success];
            }
            return (
              <View key={i} style={styles.stepRow}>
                <View style={[styles.stepBar, { backgroundColor: zoneColors[s.zone] }]} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.stepLabel}>{s.label}</Text>
                  <Text style={styles.muted}>
                    {zoneNames[s.zone]}
                    {s.targetPace ? ` · mål ${formatPace(s.targetPace[0])}–${formatPace(s.targetPace[1])}` : ''}
                  </Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={styles.stepValue}>
                    {formatPace(pace)} /km
                  </Text>
                  <Text style={[styles.muted, hit ? { color: hitColor } : null]}>
                    {Math.round(s.meters)} m · {formatClock(s.seconds)}
                    {hit ? ` · ${hit}` : ''}
                  </Text>
                </View>
              </View>
            );
          })}
        </Card>
      )}

      {rows.length > 0 && (
        <Card>
          <H2>Tempo per km</H2>
          <View style={{ height: 8 }} />
          {rows.map((row) => {
            // Snabbare km = längre stapel
            const span = Math.max(1, slowest - fastest);
            const width = 35 + 65 * ((slowest - row.pace) / span);
            return (
              <View key={row.label} style={styles.splitRow}>
                <Text style={styles.splitKm}>{row.label}</Text>
                <View style={styles.splitTrack}>
                  <View
                    style={[
                      styles.splitBar,
                      { width: `${rows.length === 1 ? 100 : width}%` },
                      row.pace === fastest && rows.length > 1 && { backgroundColor: runColors.accent },
                    ]}
                  />
                </View>
                <Text style={styles.splitPace}>{formatPace(row.pace)}</Text>
              </View>
            );
          })}
        </Card>
      )}

      <RunButton
        title="Dela i forumet"
        variant="secondary"
        onPress={() => router.push({ pathname: '/forum/ny', params: { lopning: r.id } })}
      />

      <Pressable
        onPress={async () => {
          if (!confirm) return setConfirm(true);
          await deleteRun(r.id);
          router.back();
        }}
        style={styles.delete}
      >
        <Text style={styles.deleteText}>{confirm ? 'Tryck igen för att radera' : 'Radera löptur'}</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12, paddingBottom: 40 },
  map: { height: 260, borderRadius: 14 },
  noMap: { backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center' },
  statRow: { flexDirection: 'row' },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 7 },
  stepBar: { width: 4, alignSelf: 'stretch', borderRadius: 2 },
  stepLabel: { color: colors.text, fontWeight: '600' },
  stepValue: { color: colors.text, fontWeight: '700', fontVariant: ['tabular-nums'] },
  muted: { color: colors.muted, fontSize: 12 },
  splitRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 4 },
  splitKm: { color: colors.muted, width: 40, fontVariant: ['tabular-nums'] },
  splitTrack: { flex: 1, height: 14 },
  splitBar: { height: 14, borderRadius: 4, backgroundColor: colors.cardAlt },
  splitPace: { color: colors.text, width: 48, textAlign: 'right', fontWeight: '600', fontVariant: ['tabular-nums'] },
  delete: { alignItems: 'center', paddingVertical: 12 },
  deleteText: { color: colors.danger, fontWeight: '600' },
});
