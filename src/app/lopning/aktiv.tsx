import { Redirect, router, Stack } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { RouteMap } from '../../components/RouteMap';
import { RunButton, Stat } from '../../components/runUi';
import { describeLength } from '../../data/runWorkouts';
import { formatClock, formatKm, formatPace, paceOf, zoneNames, zonePace } from '../../lib/geo';
import { discardRun, finishRun, pauseRun, resumeRun, setVoice, skipStep, TrackerState, useTracker } from '../../lib/runTracker';
import { run as runColors, zoneColors } from '../../lib/runTheme';
import { colors, fonts } from '../../lib/theme';

export default function Aktiv() {
  const t = useTracker();
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [saving, setSaving] = useState(false);

  if (t.status === 'idle' && !saving) return <Redirect href="/lopning" />;

  const avgPace = paceOf(t.distance, t.movingSeconds);
  const searching = t.route.flat().length === 0;
  const paused = t.status === 'paused';

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ title: t.workout?.name ?? 'Löptur' }} />
      <RouteMap route={t.route} live position={t.lastPosition} style={styles.map} />

      <ScrollView style={styles.panel} contentContainerStyle={styles.panelContent}>
        <View style={styles.statusRow}>
          <GpsBadge accuracy={t.accuracy} searching={searching} />
          {paused && <Text style={styles.paused}>PAUSAD</Text>}
          <Pressable onPress={() => setVoice(!t.voice)} hitSlop={8}>
            <Text style={styles.voice}>{t.voice ? 'Röst på' : 'Röst av'}</Text>
          </Pressable>
        </View>

        <Stat big value={formatKm(t.distance)} unit="km" label="Distans" />
        <View style={styles.statRow}>
          <Stat value={formatClock(t.movingSeconds)} label="Tid" />
          <Stat value={formatPace(t.currentPace)} label="Tempo nu /km" />
          <Stat value={formatPace(avgPace)} label="Snitt /km" />
        </View>

        {t.workout && t.workout.steps.length > 0 && <StepCard t={t} />}

        {t.mode === 'foreground' && (
          <Text style={styles.hint}>
            Håll appen öppen under passet, skärmen hålls tänd. (Med en egen app-build fortsätter spårningen även med
            låst skärm.)
          </Text>
        )}

        <View style={styles.controls}>
          {paused ? (
            <>
              <View style={styles.flex}>
                <RunButton big title="Fortsätt" variant="success" onPress={resumeRun} />
              </View>
              <View style={styles.flex}>
                <RunButton
                  big
                  title={saving ? 'Sparar…' : 'Spara'}
                  disabled={saving}
                  onPress={async () => {
                    setSaving(true);
                    const id = await finishRun();
                    router.replace({ pathname: '/lopning/runda/[id]', params: { id } });
                  }}
                />
              </View>
            </>
          ) : (
            <View style={styles.flex}>
              <RunButton big title="Pausa" variant="secondary" onPress={() => pauseRun()} disabled={t.status !== 'running'} />
            </View>
          )}
        </View>
        {paused && (
          <Pressable
            onPress={async () => {
              if (!confirmDiscard) return setConfirmDiscard(true);
              await discardRun();
            }}
            style={styles.discard}
          >
            <Text style={styles.discardText}>{confirmDiscard ? 'Tryck igen för att slänga passet' : 'Släng passet'}</Text>
          </Pressable>
        )}

        {t.splits.length > 0 && (
          <View style={styles.splits}>
            <Text style={styles.splitsHead}>Kilometertider</Text>
            {t.splits
              .map((sec, i) => ({ sec, km: i + 1 }))
              .reverse()
              .slice(0, 5)
              .map(({ sec, km }) => (
                <View key={km} style={styles.splitRow}>
                  <Text style={styles.splitKm}>Km {km}</Text>
                  <Text style={styles.splitPace}>{formatPace(sec)} /km</Text>
                </View>
              ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function StepCard({ t }: { t: TrackerState }) {
  const w = t.workout!;
  if (t.stepIndex >= w.steps.length) {
    return (
      <View style={[styles.stepCard, { borderColor: colors.success }]}>
        <Text style={styles.stepTitle}>Passet klart!</Text>
        <Text style={styles.stepSub}>Jogga lugnt och tryck på Pausa → Spara när du är klar.</Text>
      </View>
    );
  }
  const step = w.steps[t.stepIndex];
  const next = w.steps[t.stepIndex + 1];
  const target = zonePace(step.zone, t.fiveKPace);
  const zc = zoneColors[step.zone];

  let progress: number;
  let remaining: string;
  if (step.length.type === 'time') {
    const done = t.movingSeconds - t.stepStart.seconds;
    progress = done / step.length.seconds;
    remaining = formatClock(Math.max(0, step.length.seconds - done));
  } else {
    const done = t.distance - t.stepStart.distance;
    progress = done / step.length.meters;
    remaining = `${Math.max(0, Math.round(step.length.meters - done))} m`;
  }

  let feedback: { text: string; color: string } | null = null;
  if (target && t.currentPace) {
    if (t.currentPace < target[0]) feedback = { text: 'Lite för snabbt', color: '#2f80ed' };
    else if (t.currentPace > target[1]) feedback = { text: 'Öka lite', color: '#d98200' };
    else feedback = { text: 'Perfekt tempo', color: colors.success };
  }

  return (
    <View style={[styles.stepCard, { borderColor: zc }]}>
      <View style={styles.stepHead}>
        <View style={[styles.zonePill, { backgroundColor: zc }]}>
          <Text style={styles.zonePillText}>{zoneNames[step.zone]}</Text>
        </View>
        <Text style={styles.stepCount}>
          Steg {t.stepIndex + 1}/{w.steps.length}
        </Text>
      </View>
      <Text style={styles.stepTitle}>{step.label}</Text>
      <View style={styles.stepMain}>
        <View style={{ flex: 1 }}>
          <Text style={styles.remaining}>{remaining}</Text>
          <Text style={styles.stepSub}>kvar</Text>
        </View>
        {target && (
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={styles.target}>
              {formatPace(target[0])}–{formatPace(target[1])}
            </Text>
            <Text style={[styles.stepSub, feedback && { color: feedback.color, fontWeight: '700' }]}>
              {feedback ? feedback.text : 'mål /km'}
            </Text>
          </View>
        )}
      </View>
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${Math.min(100, progress * 100)}%`, backgroundColor: zc }]} />
      </View>
      <View style={styles.stepFoot}>
        <Text style={styles.stepSub}>{next ? `Sedan: ${next.label} · ${describeLength(next)}` : 'Sista steget'}</Text>
        <Pressable onPress={skipStep} hitSlop={8}>
          <Text style={styles.skip}>Nästa steg ›</Text>
        </Pressable>
      </View>
    </View>
  );
}

function GpsBadge({ accuracy, searching }: { accuracy: number | null; searching: boolean }) {
  let text = 'GPS bra';
  let color: string = colors.success;
  if (searching || accuracy == null) {
    text = 'Söker GPS…';
    color = '#d98200';
  } else if (accuracy > 30) {
    text = 'GPS svag';
    color = colors.danger;
  } else if (accuracy > 15) {
    text = 'GPS ok';
    color = '#d98200';
  }
  return (
    <View style={styles.gps}>
      <View style={[styles.gpsDot, { backgroundColor: color }]} />
      <Text style={styles.gpsText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  map: { height: '38%' },
  panel: { flex: 1 },
  panelContent: { padding: 16, gap: 14, paddingBottom: 40 },
  flex: { flex: 1 },
  statusRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  paused: { color: runColors.accent, fontWeight: '800', letterSpacing: 1 },
  voice: { color: colors.muted, fontWeight: '600' },
  gps: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  gpsDot: { width: 8, height: 8, borderRadius: 4 },
  gpsText: { color: colors.muted, fontSize: 13 },
  statRow: { flexDirection: 'row' },
  hint: { color: colors.muted, fontSize: 13, textAlign: 'center' },
  controls: { flexDirection: 'row', gap: 12 },
  discard: { alignItems: 'center', paddingVertical: 6 },
  discardText: { color: colors.danger, fontWeight: '600' },
  stepCard: { backgroundColor: colors.card, borderRadius: 14, padding: 14, borderWidth: 2, gap: 6 },
  stepHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  zonePill: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 10 },
  zonePillText: { color: '#ffffff', fontWeight: '800', fontSize: 12 },
  stepCount: { color: colors.muted, fontSize: 13 },
  stepTitle: { color: colors.text, fontSize: 20, fontWeight: '700' },
  stepMain: { flexDirection: 'row', alignItems: 'flex-end' },
  remaining: { color: colors.text, fontSize: 35, lineHeight: 38, fontFamily: fonts.displayHeavy, letterSpacing: -0.5, fontVariant: ['tabular-nums'] },
  target: { color: colors.text, fontSize: 20, fontWeight: '700', fontVariant: ['tabular-nums'] },
  stepSub: { color: colors.muted, fontSize: 13 },
  progressTrack: { height: 6, borderRadius: 3, backgroundColor: colors.cardAlt, overflow: 'hidden' },
  progressFill: { height: 6, borderRadius: 3 },
  stepFoot: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  skip: { color: runColors.accent, fontWeight: '700' },
  splits: { backgroundColor: colors.card, borderRadius: 12, padding: 12, gap: 4 },
  splitsHead: { color: colors.muted, fontSize: 13, marginBottom: 4 },
  splitRow: { flexDirection: 'row', justifyContent: 'space-between' },
  splitKm: { color: colors.text },
  splitPace: { color: colors.text, fontWeight: '600', fontVariant: ['tabular-nums'] },
});
