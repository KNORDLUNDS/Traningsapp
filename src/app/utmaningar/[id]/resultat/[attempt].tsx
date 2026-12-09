import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { EventTable, GradeBadge, gold } from '../../../../components/challengeUi';
import { Button, Card, Muted } from '../../../../components/ui';
import { getChallenge } from '../../../../data/challenges';
import { deleteAttempt, gradeAttempt, gradeEvent, useChallengeStore } from '../../../../lib/challengeStore';
import { colors, formatDate } from '../../../../lib/theme';

const headline = {
  elite: 'Elitnivå! Du klarar de konkurrenskraftiga kraven i alla moment.',
  pass: 'Godkänd! Du klarar minimikraven. Nästa mål: elit i alla moment.',
  fail: 'Inte godkänd än. Fortsätt med programmet, du är på väg.',
  none: 'Testet är ofullständigt. Alla moment behövs för ett betyg.',
};

export default function AttemptScreen() {
  const { id, attempt: attemptId, nytt } = useLocalSearchParams<{ id: string; attempt: string; nytt?: string }>();
  const c = getChallenge(id);
  const { attempts } = useChallengeStore();
  const a = attempts.find((x) => x.id === attemptId);
  if (!c || !a) return <Stack.Screen options={{ title: 'Resultat' }} />;

  const grade = gradeAttempt(c, a);
  const missingElite = c.events.filter((e) => gradeEvent(e, a.results[e.id]) !== 'elite');

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Stack.Screen options={{ title: `${c.testName} ${formatDate(a.date)}` }} />
      <View style={styles.hero}>
        {nytt ? <Text style={styles.kicker}>TESTET ÄR SPARAT</Text> : null}
        <GradeBadge grade={grade} />
        <Text style={styles.headline}>{headline[grade]}</Text>
      </View>

      <Card>
        <EventTable challenge={c} results={a.results} />
      </Card>

      {grade !== 'elite' && missingElite.length > 0 && (
        <Card>
          <Muted>Kvar till elit: {missingElite.map((e) => e.name.toLowerCase()).join(', ')}.</Muted>
        </Card>
      )}

      <Button title={`Till ${c.name}`} onPress={() => router.dismissTo({ pathname: '/utmaningar/[id]', params: { id: c.id } })} />
      <Button
        title="Ta bort testet"
        variant="secondary"
        onPress={() =>
          Alert.alert('Ta bort testet?', 'Det går inte att ångra.', [
            { text: 'Avbryt', style: 'cancel' },
            {
              text: 'Ta bort',
              style: 'destructive',
              onPress: async () => {
                await deleteAttempt(a.id);
                router.back();
              },
            },
          ])
        }
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12, paddingBottom: 40 },
  hero: { alignItems: 'center', gap: 12, paddingVertical: 16 },
  kicker: { color: gold, fontSize: 12, fontWeight: '800', letterSpacing: 2 },
  headline: { color: colors.text, fontSize: 18, fontWeight: '700', textAlign: 'center' },
});
