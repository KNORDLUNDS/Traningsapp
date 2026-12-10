import { router, useLocalSearchParams } from 'expo-router';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, Card, H1, Muted } from '../../components/ui';
import { exerciseName } from '../../data/exercises';
import { estimated1RM, sessionVolume, useStore } from '../../lib/store';
import { colors, formatDate, formatDuration } from '../../lib/theme';

export default function PassDetalj() {
  const { id, nytt } = useLocalSearchParams<{ id: string; nytt?: string }>();
  const { sessions, deleteSession } = useStore();
  const session = sessions.find((s) => s.id === id);

  if (!session) {
    return (
      <View style={styles.container}>
        <Muted>Passet finns inte längre.</Muted>
      </View>
    );
  }

  // Personliga rekord: bästa uppskattade 1RM jämfört med alla tidigare pass
  const older = sessions.filter((s) => s.finishedAt < session.finishedAt);
  const prs = session.exercises
    .filter((e) => {
      const best = Math.max(0, ...e.sets.map((s) => estimated1RM(s.weight, s.reps)));
      const prevBest = Math.max(
        0,
        ...older.flatMap((s) =>
          s.exercises.filter((x) => x.exerciseId === e.exerciseId).flatMap((x) => x.sets.map((y) => estimated1RM(y.weight, y.reps))),
        ),
      );
      return best > 0 && prevBest > 0 && best > prevBest;
    })
    .map((e) => exerciseName(e.exerciseId));

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {nytt === '1' && <Text style={styles.saved}>Bra jobbat! Passet är sparat.</Text>}
      <Card>
        <H1>{session.dayName}</H1>
        <Muted>
          {formatDate(session.finishedAt)} · {formatDuration(session.startedAt, session.finishedAt)} ·{' '}
          {Math.round(sessionVolume(session)).toLocaleString('sv-SE')} kg totalt
        </Muted>
        {prs.length > 0 && <Text style={styles.pr}>Nytt rekord: {prs.join(', ')}</Text>}
      </Card>
      {session.exercises.map((e) => (
        <Card key={e.exerciseId}>
          <Text style={styles.exName}>{exerciseName(e.exerciseId)}</Text>
          {e.sets.map((s, i) => (
            <Text key={i} style={styles.set}>
              Set {i + 1}: {String(s.weight).replace('.', ',')} kg × {s.reps}
            </Text>
          ))}
        </Card>
      ))}
      <Button
        title="Dela i forumet"
        variant="secondary"
        onPress={() => router.push({ pathname: '/forum/ny', params: { styrka: session.id } })}
      />
      {nytt === '1' ? (
        <Button title="Till startsidan" onPress={() => router.dismissTo('/')} />
      ) : (
        <Button
          title="Ta bort pass"
          variant="danger"
          onPress={() =>
            Alert.alert('Ta bort passet?', 'Det går inte att ångra.', [
              { text: 'Avbryt', style: 'cancel' },
              {
                text: 'Ta bort',
                style: 'destructive',
                onPress: () => {
                  deleteSession(session.id);
                  router.back();
                },
              },
            ])
          }
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12 },
  saved: { color: colors.success, fontSize: 16, fontWeight: '600', textAlign: 'center' },
  pr: { color: colors.success, fontWeight: '600', marginTop: 8 },
  exName: { color: colors.text, fontSize: 16, fontWeight: '700', marginBottom: 6 },
  set: { color: colors.text, fontSize: 15, paddingVertical: 2 },
});
