import { router } from 'expo-router';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { PremiumCard } from '../components/premiumUi';
import { RunHomeCard } from '../components/runUi';
import { Button, Card, H1, H2, Muted } from '../components/ui';
import { exerciseName } from '../data/exercises';
import { daysLabel, goalHeadline, mainGoal } from '../data/goals';
import { getSplit } from '../data/splits';
import { useGoals } from '../lib/goals';
import { usePremium } from '../lib/premium';
import { nextDayIndex, useStore } from '../lib/store';
import { colors, formatDate } from '../lib/theme';

export default function Home() {
  const { ready, sessions, activeSplitId } = useStore();
  const premium = usePremium();

  if (!ready) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  const split = getSplit(activeSplitId ?? undefined);
  const thisWeek = sessions.filter((s) => isThisWeek(s.finishedAt)).length;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {!split ? (
        <Card>
          <H1>Välkommen!</H1>
          <View style={{ height: 8 }} />
          <Muted>Börja med att välja ett träningsupplägg (split). Du kan byta när du vill.</Muted>
          <View style={{ height: 16 }} />
          <Button title="Välj split" onPress={() => router.push('/splits')} />
        </Card>
      ) : (
        <NextWorkout splitId={split.id} />
      )}

      <GoalsCard />

      <RunHomeCard />

      {!premium.active && <PremiumCard />}

      <View style={styles.row}>
        <Card style={styles.stat}>
          <Text style={styles.statValue}>{thisWeek}</Text>
          <Muted>pass denna vecka</Muted>
        </Card>
        <Card style={styles.stat}>
          <Text style={styles.statValue}>{sessions.length}</Text>
          <Muted>pass totalt</Muted>
        </Card>
      </View>

      <Button title="Min träning" variant="secondary" onPress={() => router.push('/profil')} />
      <Button title="Forum" variant="secondary" onPress={() => router.push('/forum')} />
      {premium.active && <Button title="Premium" variant="secondary" onPress={() => router.push('/premium')} />}
      <Button title="Historik" variant="secondary" onPress={() => router.push('/historik')} />
      <Button title="Framsteg per övning" variant="secondary" onPress={() => router.push('/framsteg')} />
      {split && <Button title="Byt split" variant="secondary" onPress={() => router.push('/splits')} />}

      {sessions[0] && (
        <Muted>
          Senaste pass: {sessions[0].dayName}, {formatDate(sessions[0].finishedAt)}
        </Muted>
      )}
    </ScrollView>
  );
}

/** Mina mål: svaren från frågorna efter att kontot skapades. Går att ändra här. */
function GoalsCard() {
  const { goals } = useGoals();
  if (!goals) {
    return (
      <Card>
        <H2>Vad vill du uppnå?</H2>
        <View style={{ height: 6 }} />
        <Muted>Svara på några frågor om dina mål så föreslår appen ett upplägg.</Muted>
        <View style={{ height: 12 }} />
        <Button title="Sätt mina mål" variant="secondary" onPress={() => router.push('/mal')} />
      </Card>
    );
  }
  const g = mainGoal(goals.main);
  return (
    <Card>
      <View style={styles.goalRow}>
        <Text style={{ fontSize: 26 }}>{g.icon}</Text>
        <View style={{ flex: 1, gap: 2 }}>
          <Muted>Mitt mål</Muted>
          <Text style={styles.goalTitle}>{goalHeadline(goals)}</Text>
          <Muted>
            {daysLabel(goals.daysPerWeek)} pass i veckan · {goals.minutesPerSession} min
          </Muted>
        </View>
        <Text style={styles.goalEdit} onPress={() => router.push('/mal')} accessibilityRole="button">
          Ändra
        </Text>
      </View>
    </Card>
  );
}

function NextWorkout({ splitId }: { splitId: string }) {
  const { sessions } = useStore();
  const split = getSplit(splitId)!;
  const dayIndex = nextDayIndex(sessions, split.id, split.days.length);
  const day = split.days[dayIndex];

  return (
    <Card>
      <Muted>{split.name} · nästa pass</Muted>
      <View style={{ height: 4 }} />
      <H1>{day.name}</H1>
      <View style={{ height: 12 }} />
      {day.exercises.map((e) => (
        <Text key={e.exerciseId} style={styles.exLine}>
          {exerciseName(e.exerciseId)} <Text style={{ color: colors.muted }}>· {e.sets} × {e.reps}</Text>
        </Text>
      ))}
      <View style={{ height: 16 }} />
      <Button
        title="Starta pass"
        onPress={() => router.push({ pathname: '/pass', params: { splitId: split.id, dayIndex: String(dayIndex) } })}
      />
      {split.days.length > 1 && (
        <>
          <View style={{ height: 12 }} />
          <H2>Eller välj ett annat pass</H2>
          <View style={{ height: 8 }} />
          <View style={styles.chips}>
            {split.days.map((d, i) =>
              i === dayIndex ? null : (
                <Text
                  key={d.name}
                  style={styles.chip}
                  onPress={() =>
                    router.push({ pathname: '/pass', params: { splitId: split.id, dayIndex: String(i) } })
                  }
                >
                  {d.name}
                </Text>
              ),
            )}
          </View>
        </>
      )}
    </Card>
  );
}

function isThisWeek(iso: string): boolean {
  const now = new Date();
  const monday = new Date(now);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  return new Date(iso) >= monday;
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  container: { padding: 16, gap: 12 },
  row: { flexDirection: 'row', gap: 12 },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { color: colors.text, fontSize: 28, fontWeight: '700' },
  exLine: { color: colors.text, fontSize: 15, paddingVertical: 3 },
  goalRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  goalTitle: { color: colors.text, fontSize: 17, fontWeight: '700' },
  goalEdit: { color: colors.accent, fontSize: 15, fontWeight: '600', padding: 4 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    color: colors.text,
    backgroundColor: colors.cardAlt,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    overflow: 'hidden',
  },
});
