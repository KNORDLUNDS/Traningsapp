import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Challenge } from '../data/challenges';
import { buildDoors, Door, doorKey, summarize } from '../lib/advent';
import { setWorkoutDone, startChallenge, useChallengeStore } from '../lib/challengeStore';
import { formatKm } from '../lib/geo';
import { useRunStore } from '../lib/runStore';
import { useTracker } from '../lib/runTracker';
import { colors, fonts, formatDate } from '../lib/theme';
import { gold } from './challengeUi';
import { BigNumber, Button, Card, H2, Muted } from './ui';

const green = colors.success;

/** Utmaningssidan för Julkalendern: 24 luckor, en km mer varje dag. */
export function AdventCalendar({ challenge: c }: { challenge: Challenge }) {
  const { runs } = useRunStore();
  const { progress } = useChallengeStore();
  const tracker = useTracker();
  const now = new Date();
  const p = progress[c.id];
  const doors = buildDoors(c, runs, p?.done ?? {}, now);
  const sum = summarize(c, doors, now);
  const [selected, setSelected] = useState<number>(sum.today?.day ?? 1);
  const door = doors.find((d) => d.day === selected) ?? doors[0];
  const running = tracker.status === 'running' || tracker.status === 'paused';

  const startRun = () => {
    startChallenge(c.id);
    if (running) router.push('/lopning/aktiv');
    else router.push({ pathname: '/lopning/upplagg', params: { id: 'fri' } });
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Stack.Screen options={{ title: c.name }} />

      <View style={styles.hero}>
        <Text style={styles.heroKicker}>❄ UTMANING</Text>
        <Text style={styles.heroTitle}>{c.name}</Text>
        <Text style={styles.heroText}>{c.intro}</Text>
      </View>

      {sum.today && (
        <Card style={{ borderColor: sum.today.state === 'done' ? green : gold, borderWidth: 1 }}>
          <Muted>
            Lucka {sum.today.day} · {formatDate(sum.today.date.toISOString())}
          </Muted>
          <View style={{ height: 2 }} />
          <Text style={styles.todayTitle}>
            {sum.today.state === 'done' ? `Klart! ${sum.today.day} km` : `Spring ${sum.today.day} km idag`}
          </Text>
          <Muted>
            {sum.today.ran > 0
              ? `Du har sprungit ${formatKm(sum.today.ran, 1)} km idag.` +
                (sum.today.state === 'done' ? '' : ` ${formatKm(sum.today.target - sum.today.ran, 1)} km kvar.`)
              : 'Starta en löptur så räknas den in i luckan automatiskt.'}
          </Muted>
          {sum.today.state !== 'done' && (
            <>
              <View style={{ height: 14 }} />
              <Button title={running ? 'Visa löptur' : 'Starta löptur'} onPress={startRun} />
            </>
          )}
        </Card>
      )}

      {!sum.today && !sum.over && (
        <Card>
          <H2>{sum.daysUntilStart === 1 ? 'Startar i morgon' : `Startar om ${sum.daysUntilStart} dagar`}</H2>
          <View style={{ height: 4 }} />
          <Muted>Första luckan öppnas 1 december. {c.programIntro}</Muted>
        </Card>
      )}

      {sum.over && (
        <Card style={{ borderColor: gold, borderWidth: 1 }}>
          <H2>{sum.doneCount === doors.length ? 'God jul! Du klarade hela kalendern 🎄' : 'Julkalendern är slut för i år'}</H2>
          <View style={{ height: 4 }} />
          <Muted>
            {sum.doneCount} av {doors.length} luckor och {sum.kmDone} av {sum.kmTotal} km. Nästa kalender öppnas 1 december.
          </Muted>
        </Card>
      )}

      <View style={styles.stats}>
        <View style={styles.stat}>
          <BigNumber value={sum.kmDone} unit={`/ ${sum.kmTotal} km`} color={colors.accent} />
          <Muted>klart</Muted>
        </View>
        <View style={styles.stat}>
          <BigNumber value={sum.doneCount} unit={`/ ${doors.length}`} />
          <Muted>luckor</Muted>
        </View>
        <View style={styles.stat}>
          <BigNumber value={sum.streak} unit="i rad" />
          <Muted>dagar</Muted>
        </View>
      </View>
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${(sum.kmDone / sum.kmTotal) * 100}%` }]} />
      </View>

      <View style={styles.grid}>
        {doors.map((d) => (
          <DoorTile key={d.day} door={d} selected={d.day === selected} onPress={() => setSelected(d.day)} />
        ))}
      </View>

      <DoorDetail door={door} challenge={c} year={sum.year} onStartRun={startRun} running={running} />

      {c.warning && (
        <Card style={styles.warning}>
          <Text style={styles.warningTitle}>⚠ Tänk på</Text>
          <View style={{ height: 6 }} />
          {c.warning.map((w) => (
            <Text key={w} style={styles.warningText}>
              • {w}
            </Text>
          ))}
        </Card>
      )}
    </ScrollView>
  );
}

function DoorTile({ door: d, selected, onPress }: { door: Door; selected: boolean; onPress: () => void }) {
  const locked = d.state === 'locked';
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.door,
        d.state === 'done' && styles.doorDone,
        d.state === 'today' && styles.doorToday,
        d.state === 'missed' && styles.doorMissed,
        selected && styles.doorSelected,
        pressed && { opacity: 0.8 },
      ]}
    >
      <Text style={[styles.doorNum, locked && { color: colors.muted }]}>{d.day}</Text>
      <Text style={[styles.doorSub, d.state === 'done' && { color: green }, d.state === 'missed' && { color: colors.danger }]}>
        {d.state === 'done' ? '✓' : locked ? '🔒' : `${d.target / 1000} km`}
      </Text>
    </Pressable>
  );
}

function DoorDetail({
  door: d,
  challenge: c,
  year,
  onStartRun,
  running,
}: {
  door: Door;
  challenge: Challenge;
  year: number;
  onStartRun: () => void;
  running: boolean;
}) {
  const key = doorKey(year, d.day);
  const statusText =
    d.state === 'done'
      ? d.manual && d.ran < d.target * 0.99
        ? 'Avbockad för hand.'
        : 'Klar!'
      : d.state === 'today'
        ? 'Dagens lucka.'
        : d.state === 'missed'
          ? 'Missad. Sprang du utan appen kan du bocka av den ändå.'
          : 'Öppnas ' + formatDate(d.date.toISOString()) + '.';

  return (
    <Card>
      <View style={styles.detailHead}>
        <H2>Lucka {d.day}</H2>
        <Muted>{formatDate(d.date.toISOString())}</Muted>
      </View>
      <View style={{ height: 6 }} />
      <BigNumber value={d.target / 1000} unit="km" color={d.state === 'done' ? green : colors.text} />
      <Muted>{statusText}</Muted>
      {d.runs.length > 0 && (
        <View style={{ marginTop: 10, gap: 6 }}>
          {d.runs.map((r) => (
            <Pressable
              key={r.id}
              onPress={() => router.push({ pathname: '/lopning/runda/[id]', params: { id: r.id } })}
              style={styles.runRow}
            >
              <Text style={styles.runText}>{r.workoutName}</Text>
              <Text style={styles.runKm}>{formatKm(r.distance, 2)} km ›</Text>
            </Pressable>
          ))}
          {d.runs.length > 1 && <Muted>Totalt {formatKm(d.ran, 2)} km.</Muted>}
        </View>
      )}
      {d.state !== 'locked' && (
        <View style={{ marginTop: 14, gap: 10 }}>
          {d.state === 'today' && <Button title={running ? 'Visa löptur' : 'Starta löptur'} onPress={onStartRun} />}
          {d.manual ? (
            <Button title="Ta bort avbockning" variant="secondary" onPress={() => setWorkoutDone(c.id, key, false)} />
          ) : d.state !== 'done' ? (
            <Button
              title="Bocka av för hand"
              variant="secondary"
              onPress={() =>
                Alert.alert(`Bocka av lucka ${d.day}?`, `Bara om du sprungit ${d.target / 1000} km utan appen, t.ex. på löpband.`, [
                  { text: 'Avbryt', style: 'cancel' },
                  { text: 'Bocka av', onPress: () => setWorkoutDone(c.id, key, true) },
                ])
              }
            />
          ) : null}
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12, paddingBottom: 40 },
  hero: { backgroundColor: colors.card, borderRadius: 22, padding: 18 },
  heroKicker: { color: gold, fontSize: 12, fontWeight: '800', letterSpacing: 2 },
  heroTitle: {
    color: colors.text,
    fontSize: 38,
    lineHeight: 40,
    fontFamily: fonts.displayHeavy,
    textTransform: 'uppercase',
    marginTop: 4,
    marginBottom: 8,
  },
  heroText: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  todayTitle: { color: colors.text, fontSize: 34, lineHeight: 38, fontFamily: fonts.displayHeavy, textTransform: 'uppercase' },
  stats: { flexDirection: 'row', gap: 8 },
  stat: { flex: 1, backgroundColor: colors.card, borderRadius: 16, padding: 12 },
  progressTrack: { height: 8, borderRadius: 4, backgroundColor: colors.cardAlt, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: colors.accent, borderRadius: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 8 },
  door: {
    width: '15.5%',
    aspectRatio: 1,
    borderRadius: 12,
    backgroundColor: colors.card,
    borderWidth: 2,
    borderColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doorDone: { backgroundColor: 'rgba(47,191,113,0.14)', borderColor: 'rgba(47,191,113,0.14)' },
  doorToday: { backgroundColor: colors.accentSoft, borderColor: colors.accent },
  doorMissed: { backgroundColor: 'rgba(255,92,92,0.08)', borderColor: 'rgba(255,92,92,0.08)' },
  doorSelected: { borderColor: gold },
  doorNum: { color: colors.text, fontSize: 24, lineHeight: 26, fontFamily: fonts.displayHeavy },
  doorSub: { color: colors.muted, fontSize: 11, fontWeight: '700' },
  detailHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  runRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: colors.cardAlt,
    borderRadius: 10,
    padding: 12,
  },
  runText: { color: colors.text, fontSize: 14 },
  runKm: { color: colors.accent, fontSize: 14, fontWeight: '700' },
  warning: { borderColor: colors.danger, borderWidth: 1, backgroundColor: 'rgba(255,92,92,0.08)' },
  warningTitle: { color: colors.danger, fontSize: 16, fontWeight: '800' },
  warningText: { color: colors.text, fontSize: 14, lineHeight: 20, marginBottom: 4 },
});
