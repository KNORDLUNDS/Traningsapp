import { router, Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { RunButton, RunRow } from '../../components/runUi';
import { Card, H2, Muted } from '../../components/ui';
import { categoryNames, runWorkouts, workoutSummary } from '../../data/runWorkouts';
import { formatClock, formatKm, formatPace, zonePace } from '../../lib/geo';
import { personalRecords, runsThisWeek, updateRunSettings, useRunStore, weeklyKm } from '../../lib/runStore';
import { discardDraft, loadDraft, saveDraftAsRun, useTracker } from '../../lib/runTracker';
import { run as runColors, zoneColors } from '../../lib/runTheme';
import { Run } from '../../lib/runTypes';
import { colors, formatDate } from '../../lib/theme';

export default function Lopning() {
  const { runs, settings } = useRunStore();
  const tracker = useTracker();
  const [draft, setDraft] = useState<Run | null>(null);

  useEffect(() => {
    loadDraft().then(setDraft);
  }, []);

  const week = runsThisWeek(runs);
  const weekKm = week.reduce((s, r) => s + r.distance, 0);
  const weekTime = week.reduce((s, r) => s + r.movingTime, 0);
  const bars = weeklyKm(runs);
  const maxBar = Math.max(1, ...bars.map((b) => b.km));
  const rec = personalRecords(runs);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Stack.Screen options={{ title: 'Löpning' }} />

      {draft && (
        <Card style={{ borderColor: runColors.accent }}>
          <H2>Ett pass avbröts</H2>
          <Muted>
            {draft.workoutName}, {formatDate(draft.startedAt)} · {formatKm(draft.distance)} km ·{' '}
            {formatClock(draft.movingTime)}
          </Muted>
          <View style={{ height: 12 }} />
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <RunButton
                title="Spara"
                onPress={async () => {
                  await saveDraftAsRun(draft);
                  setDraft(null);
                }}
              />
            </View>
            <View style={{ flex: 1 }}>
              <RunButton
                title="Släng"
                variant="secondary"
                onPress={async () => {
                  await discardDraft();
                  setDraft(null);
                }}
              />
            </View>
          </View>
        </Card>
      )}

      {tracker.status !== 'idle' ? (
        <Card style={{ borderColor: runColors.accent }}>
          <Muted>Pågår nu</Muted>
          <H2>
            {tracker.workout?.name} · {formatKm(tracker.distance)} km · {formatClock(tracker.movingSeconds)}
          </H2>
          <View style={{ height: 12 }} />
          <RunButton title="Visa löptur" onPress={() => router.push('/lopning/aktiv')} />
        </Card>
      ) : (
        <RunButton big title="Starta löptur" onPress={() => router.push({ pathname: '/lopning/upplagg', params: { id: 'fri' } })} />
      )}

      {/* Veckan */}
      <Card>
        <View style={styles.row}>
          <View style={styles.weekStat}>
            <Text style={styles.weekValue}>{formatKm(weekKm, 1)}</Text>
            <Muted>km i veckan</Muted>
          </View>
          <View style={styles.weekStat}>
            <Text style={styles.weekValue}>{week.length}</Text>
            <Muted>rundor</Muted>
          </View>
          <View style={styles.weekStat}>
            <Text style={styles.weekValue}>{formatClock(weekTime)}</Text>
            <Muted>tid</Muted>
          </View>
        </View>
        <View style={{ height: 16 }} />
        <View style={styles.bars}>
          {bars.map((b, i) => (
            <View key={b.label} style={styles.barCol}>
              <Text style={styles.barValue}>{b.km > 0 ? Math.round(b.km) : ''}</Text>
              <View
                style={[
                  styles.bar,
                  {
                    height: Math.max(3, (b.km / maxBar) * 70),
                    backgroundColor: i === bars.length - 1 ? runColors.accent : colors.cardAlt,
                  },
                ]}
              />
              <Text style={styles.barLabel}>{b.label}</Text>
            </View>
          ))}
        </View>
      </Card>

      {/* Pass */}
      <H2>Pass med tempo</H2>
      {runWorkouts
        .filter((w) => w.steps.length > 0)
        .map((w) => {
          const mainZone = (w.steps.find((s) => s.kind === 'work') ?? w.steps[0]).zone;
          return (
            <Pressable
              key={w.id}
              onPress={() => router.push({ pathname: '/lopning/upplagg', params: { id: w.id } })}
              style={({ pressed }) => [styles.workout, pressed && { opacity: 0.8 }]}
            >
              <View style={[styles.zoneStripe, { backgroundColor: zoneColors[mainZone] }]} />
              <View style={{ flex: 1 }}>
                <Text style={styles.workoutName}>{w.name}</Text>
                <Muted>
                  {categoryNames[w.category]} · {workoutSummary(w)}
                </Muted>
              </View>
              <Text style={styles.chevron}>›</Text>
            </Pressable>
          );
        })}

      {/* Tempo-inställning */}
      <Card>
        <H2>Ditt 5 km-tempo</H2>
        <Muted>Målen i passen räknas ut från det här. Ändra när du blir snabbare.</Muted>
        <View style={{ height: 12 }} />
        <View style={styles.paceRow}>
          <PaceStep label="−5 s" onPress={() => updateRunSettings({ fiveKPace: Math.max(150, settings.fiveKPace - 5) })} />
          <View style={{ alignItems: 'center', flex: 1 }}>
            <Text style={styles.paceValue}>{formatPace(settings.fiveKPace)}</Text>
            <Muted>min/km · 5 km på {formatClock(settings.fiveKPace * 5)}</Muted>
          </View>
          <PaceStep label="+5 s" onPress={() => updateRunSettings({ fiveKPace: Math.min(600, settings.fiveKPace + 5) })} />
        </View>
        <View style={{ height: 12 }} />
        <View style={styles.zones}>
          {(['easy', 'steady', 'tempo', 'interval'] as const).map((z) => {
            const p = zonePace(z, settings.fiveKPace)!;
            return (
              <View key={z} style={styles.zone}>
                <View style={[styles.zoneDot, { backgroundColor: zoneColors[z] }]} />
                <Text style={styles.zoneName}>{zoneLabel[z]}</Text>
                <Text style={styles.zonePace}>
                  {formatPace(p[0])}–{formatPace(p[1])}
                </Text>
              </View>
            );
          })}
        </View>
      </Card>

      {/* Rekord */}
      {runs.length > 0 && (
        <Card>
          <H2>Personliga rekord</H2>
          <View style={{ height: 8 }} />
          <Record label="Snabbaste km" value={rec.fastestKm ? formatClock(rec.fastestKm.seconds) : '–'} id={rec.fastestKm?.runId} />
          <Record label="Snabbaste 5 km" value={rec.fastest5k ? formatClock(rec.fastest5k.seconds) : '–'} id={rec.fastest5k?.runId} />
          <Record label="Snabbaste 10 km" value={rec.fastest10k ? formatClock(rec.fastest10k.seconds) : '–'} id={rec.fastest10k?.runId} />
          <Record label="Längsta runda" value={rec.longest ? `${formatKm(rec.longest.meters)} km` : '–'} id={rec.longest?.runId} />
        </Card>
      )}

      {/* Historik */}
      <H2>Löprundor</H2>
      {runs.length === 0 ? (
        <Muted>Inga löprundor än. Tryck på "Starta löptur" när du är ute.</Muted>
      ) : (
        runs.map((r) => <RunRow key={r.id} item={r} />)
      )}
    </ScrollView>
  );
}

const zoneLabel = { easy: 'Lugnt', steady: 'Distans', tempo: 'Tempo', interval: 'Intervall' };

function PaceStep({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.paceBtn, pressed && { opacity: 0.7 }]}>
      <Text style={styles.paceBtnText}>{label}</Text>
    </Pressable>
  );
}

function Record({ label, value, id }: { label: string; value: string; id?: string }) {
  return (
    <Pressable
      disabled={!id}
      onPress={() => id && router.push({ pathname: '/lopning/runda/[id]', params: { id } })}
      style={styles.record}
    >
      <Text style={styles.recordLabel}>{label}</Text>
      <Text style={styles.recordValue}>{value}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12, paddingBottom: 40 },
  row: { flexDirection: 'row', gap: 12 },
  weekStat: { flex: 1, alignItems: 'center' },
  weekValue: { color: colors.text, fontSize: 24, fontWeight: '700' },
  bars: { flexDirection: 'row', alignItems: 'flex-end', gap: 6 },
  barCol: { flex: 1, alignItems: 'center' },
  bar: { width: '100%', borderRadius: 4 },
  barValue: { color: colors.muted, fontSize: 11, marginBottom: 2 },
  barLabel: { color: colors.muted, fontSize: 10, marginTop: 4 },
  workout: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 14,
    paddingLeft: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  zoneStripe: { width: 5, alignSelf: 'stretch', borderRadius: 3, marginLeft: 8 },
  workoutName: { color: colors.text, fontSize: 16, fontWeight: '600' },
  chevron: { color: colors.muted, fontSize: 26 },
  paceRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  paceValue: { color: colors.text, fontSize: 34, fontWeight: '800' },
  paceBtn: { backgroundColor: colors.cardAlt, borderRadius: 10, paddingVertical: 12, paddingHorizontal: 14 },
  paceBtnText: { color: colors.text, fontWeight: '700' },
  zones: { gap: 6 },
  zone: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  zoneDot: { width: 10, height: 10, borderRadius: 5 },
  zoneName: { color: colors.text, flex: 1 },
  zonePace: { color: colors.muted, fontVariant: ['tabular-nums'] },
  record: { flexDirection: 'row', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.border },
  recordLabel: { color: colors.muted, flex: 1 },
  recordValue: { color: colors.text, fontWeight: '700', fontVariant: ['tabular-nums'] },
});
