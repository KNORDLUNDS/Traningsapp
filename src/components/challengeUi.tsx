import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Challenge, challenges } from '../data/challenges';
import {
  attemptsFor,
  formatResult,
  Grade,
  gradeAttempt,
  gradeEvent,
  gradeLabel,
  progressToward,
  TestAttempt,
  useChallengeStore,
} from '../lib/challengeStore';
import { colors } from '../lib/theme';
import { Card, H2, Muted } from './ui';

export const gold = '#e0b33a';

export const gradeColor: Record<Grade, string> = {
  elite: gold,
  pass: colors.success,
  fail: colors.danger,
  none: colors.muted,
};

export function GradeBadge({ grade, small }: { grade: Grade; small?: boolean }) {
  return (
    <View style={[styles.badge, { borderColor: gradeColor[grade] }, small && styles.badgeSmall]}>
      <Text style={[styles.badgeText, { color: gradeColor[grade] }, small && { fontSize: 12 }]}>
        {gradeLabel[grade]}
      </Text>
    </View>
  );
}

/** Kort på startsidan. */
export function ChallengeHomeCard() {
  const { attempts, progress } = useChallengeStore();
  const c = challenges[0];
  const mine = attemptsFor(attempts, c.id);
  const latest = mine[0];
  const p = progress[c.id];
  const total = c.program.reduce((s, w) => s + w.workouts.length, 0);
  const done = p ? Object.keys(p.done).length : 0;

  return (
    <Card>
      <View style={styles.homeHead}>
        <View style={{ flex: 1 }}>
          <Muted>Utmaning</Muted>
          <H2>{c.name}</H2>
        </View>
        {latest && <GradeBadge grade={gradeAttempt(c, latest)} small />}
      </View>
      <View style={{ height: 4 }} />
      <Muted>{p ? `${done} av ${total} pass klara i programmet` : c.tagline}</Muted>
      <View style={{ height: 12 }} />
      <Pressable
        onPress={() => router.push('/utmaningar')}
        style={({ pressed }) => [styles.button, { opacity: pressed ? 0.75 : 1 }]}
      >
        <Text style={styles.buttonText}>Gå till utmaningar</Text>
      </Pressable>
    </Card>
  );
}

/** Tabell med dina resultat mot godkänt och elit, med en stapel per moment. */
export function EventTable({ challenge, results }: { challenge: Challenge; results: Record<string, number | null> }) {
  return (
    <View style={{ gap: 14 }}>
      {challenge.events.map((e) => {
        const v = results[e.id];
        const g = gradeEvent(e, v);
        const toElite = progressToward(e, v, e.elite);
        const minMark = progressToward(e, e.min, e.elite);
        return (
          <View key={e.id}>
            <View style={styles.evHead}>
              <Text style={styles.evName}>{e.name}</Text>
              <Text style={[styles.evValue, { color: gradeColor[g] }]}>{formatResult(e, v)}</Text>
            </View>
            <View style={styles.bar}>
              <View style={[styles.barFill, { width: `${toElite * 100}%`, backgroundColor: gradeColor[g] }]} />
              <View style={[styles.barMark, { left: `${minMark * 100}%` }]} />
            </View>
            <Text style={styles.evLimits}>
              Godkänt {formatResult(e, e.min)} · Elit {formatResult(e, e.elite)}
              {e.kind === 'reps' && e.timeLimit ? ' (på 2 min)' : ''}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

export function AttemptRow({ challenge, attempt, onPress }: { challenge: Challenge; attempt: TestAttempt; onPress: () => void }) {
  const d = new Date(attempt.date);
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.row, pressed && { opacity: 0.8 }]}>
      <View style={{ flex: 1 }}>
        <Text style={styles.rowTitle}>
          {d.getDate()}/{d.getMonth() + 1} {d.getFullYear()}
        </Text>
        <Muted>
          {challenge.events.map((e) => formatResult(e, attempt.results[e.id])).join(' · ')}
        </Muted>
      </View>
      <GradeBadge grade={gradeAttempt(challenge, attempt)} small />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  homeHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  badge: { borderWidth: 2, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 4 },
  badgeSmall: { borderWidth: 1.5, paddingHorizontal: 8, paddingVertical: 2 },
  badgeText: { fontWeight: '800', fontSize: 14 },
  button: { backgroundColor: colors.cardAlt, paddingVertical: 14, borderRadius: 14, alignItems: 'center' },
  buttonText: { color: '#ffffff', fontSize: 16, fontWeight: '700' },
  evHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  evName: { color: colors.text, fontSize: 15, fontWeight: '600' },
  evValue: { fontSize: 18, fontWeight: '800', fontVariant: ['tabular-nums'] },
  bar: { height: 8, borderRadius: 4, backgroundColor: colors.cardAlt, marginTop: 6, overflow: 'hidden' },
  barFill: { height: 8, borderRadius: 4 },
  barMark: { position: 'absolute', top: 0, bottom: 0, width: 2, backgroundColor: colors.text, opacity: 0.6 },
  evLimits: { color: colors.muted, fontSize: 12, marginTop: 4 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.cardAlt,
    borderRadius: 10,
    padding: 12,
  },
  rowTitle: { color: colors.text, fontSize: 15, fontWeight: '600' },
});
