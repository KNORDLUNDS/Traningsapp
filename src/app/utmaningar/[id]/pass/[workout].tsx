import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, Card, H1, Muted } from '../../../../components/ui';
import { findWorkout, getChallenge } from '../../../../data/challenges';
import { attemptsFor, describeItem, latestResults, setWorkoutDone, useChallengeStore } from '../../../../lib/challengeStore';
import { colors } from '../../../../lib/theme';

export default function ChallengeWorkout() {
  const { id, workout: workoutId } = useLocalSearchParams<{ id: string; workout: string }>();
  const c = getChallenge(id);
  const { attempts, progress } = useChallengeStore();
  const [checked, setChecked] = useState<Record<number, boolean>>({});
  const found = c && findWorkout(c, workoutId);
  if (!c || !found) return <Stack.Screen options={{ title: 'Pass' }} />;

  const { week, workout } = found;
  const latest = latestResults(c, attemptsFor(attempts, c.id));
  const tested = Object.values(latest).some((v) => v != null);
  const alreadyDone = !!progress[c.id]?.done[workout.id];

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Stack.Screen options={{ title: `${c.periodLabel} ${week.week}` }} />
      <View>
        <Muted>
          {c.periodLabel} {week.week} · {week.focus}
        </Muted>
        <H1>{workout.name}</H1>
      </View>
      {!tested && (
        <Card>
          <Muted>
            Du har inte gjort något test än, så målen nedan utgår från minimikraven. Gör starttestet för mål som passar
            dig.
          </Muted>
        </Card>
      )}

      {workout.items.map((item, i) => {
        const d = describeItem(c, item, latest);
        const on = !!checked[i];
        return (
          <Pressable
            key={i}
            onPress={() => setChecked({ ...checked, [i]: !on })}
            style={[styles.item, on && styles.itemDone]}
          >
            <View style={[styles.check, on && styles.checkOn]}>{on && <Text style={styles.checkMark}>✓</Text>}</View>
            <View style={{ flex: 1 }}>
              <Text style={styles.itemTitle}>{d.title}</Text>
              {d.detail ? <Muted>{d.detail}</Muted> : null}
            </View>
          </Pressable>
        );
      })}

      <View style={{ height: 8 }} />
      {alreadyDone ? (
        <Button title="Markera som inte klart" variant="secondary" onPress={() => setWorkoutDone(c.id, workout.id, false)} />
      ) : (
        <Button
          title="Klart med passet"
          onPress={async () => {
            await setWorkoutDone(c.id, workout.id, true);
            router.back();
          }}
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12, paddingBottom: 40 },
  item: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
  },
  itemDone: { backgroundColor: 'rgba(47,191,113,0.12)', borderColor: colors.success },
  itemTitle: { color: colors.text, fontSize: 16, fontWeight: '700', marginBottom: 2 },
  check: {
    width: 30,
    height: 30,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkOn: { backgroundColor: colors.success, borderColor: colors.success },
  checkMark: { color: '#fff', fontWeight: '900' },
});
