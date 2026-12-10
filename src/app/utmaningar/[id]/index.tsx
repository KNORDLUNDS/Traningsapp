import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AdventCalendar } from '../../../components/AdventCalendar';
import { AttemptRow, EventTable, GradeBadge, gold } from '../../../components/challengeUi';
import { HealthNotice } from '../../../components/HealthNotice';
import { Button, Card, H1, H2, Muted } from '../../../components/ui';
import { Challenge, getChallenge, ProgramWorkout } from '../../../data/challenges';
import {
  attemptsFor,
  bestResults,
  gradeAttempt,
  resetChallenge,
  setWorkoutDone,
  startChallenge,
  useChallengeStore,
} from '../../../lib/challengeStore';
import { colors, fonts } from '../../../lib/theme';

export default function ChallengeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const c = getChallenge(id);
  const { ready, attempts, progress } = useChallengeStore();
  if (!c || !ready) return <Stack.Screen options={{ title: 'Utmaning' }} />;
  if (c.advent) return <AdventCalendar challenge={c} />;

  const mine = attemptsFor(attempts, c.id);
  const latest = mine[0];
  const best = bestResults(c, mine);
  const p = progress[c.id];
  const done = p?.done ?? {};
  const next = nextWorkout(c, done);

  const openWorkout = (w: ProgramWorkout) => {
    if (w.kind === 'test') router.push({ pathname: '/utmaningar/[id]/test', params: { id: c.id, workout: w.id } });
    else router.push({ pathname: '/utmaningar/[id]/pass/[workout]', params: { id: c.id, workout: w.id } });
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Stack.Screen options={{ title: c.name }} />

      <View style={styles.hero}>
        <Text style={styles.heroKicker}>UTMANING</Text>
        <Text style={styles.heroTitle}>{c.name}</Text>
        <Text style={styles.heroText}>{c.intro}</Text>
        {latest && (
          <View style={styles.heroStatus}>
            <Muted>Senaste test:</Muted>
            <GradeBadge grade={gradeAttempt(c, latest)} small />
          </View>
        )}
      </View>

      <HealthNotice topic="utmaning" />

      {c.warning && (
        <Card style={styles.warning}>
          <Text style={styles.warningTitle}>⚠ Säkerhetsvarning</Text>
          <View style={{ height: 6 }} />
          {c.warning.map((w) => (
            <Text key={w} style={styles.warningText}>
              • {w}
            </Text>
          ))}
        </Card>
      )}

      <Card>
        <H2>{c.testName}: kraven</H2>
        <View style={{ height: 4 }} />
        <Muted>
          {mine.length ? 'Dina bästa resultat. Strecket är godkänt, full stapel är elit.' : 'Gör starttestet för att se var du ligger.'}
        </Muted>
        <View style={{ height: 14 }} />
        <EventTable challenge={c} results={best} />
        <View style={{ height: 16 }} />
        <Button
          title={mine.length ? `Gör ${c.testName}-testet` : 'Gör starttestet'}
          onPress={() => router.push({ pathname: '/utmaningar/[id]/test', params: { id: c.id } })}
        />
      </Card>

      {!p ? (
        <Card>
          <H2>
            Träningsprogram, {c.program.length} {c.periodLabel === 'Dag' ? 'dagar' : 'veckor'}
          </H2>
          <View style={{ height: 4 }} />
          <Muted>{c.programIntro}</Muted>
          <View style={{ height: 14 }} />
          <Button title="Starta programmet" onPress={() => startChallenge(c.id)} />
        </Card>
      ) : (
        <>
          {next ? (
            <Card style={{ borderColor: gold }}>
              <Muted>
                {c.periodLabel} {next.week} · {next.focus} · nästa pass
              </Muted>
              <View style={{ height: 4 }} />
              <H1>{next.workout.name}</H1>
              <View style={{ height: 14 }} />
              <Button title={next.workout.kind === 'test' ? 'Starta testet' : 'Öppna passet'} onPress={() => openWorkout(next.workout)} />
            </Card>
          ) : (
            <Card style={{ borderColor: gold }}>
              <H1>Programmet är klart!</H1>
              <View style={{ height: 4 }} />
              <Muted>Alla pass är avbockade. Gör om testet när du vill, eller börja om programmet.</Muted>
            </Card>
          )}

          {c.program.map((week) => (
            <Card key={week.week}>
              <View style={styles.weekHead}>
                <H2>
                  {c.periodLabel} {week.week}
                </H2>
                <Muted>{week.focus}</Muted>
              </View>
              <View style={{ height: 8 }} />
              {week.workouts.map((w) => {
                const isDone = !!done[w.id];
                return (
                  <View key={w.id} style={styles.wRow}>
                    <Pressable
                      onPress={() => setWorkoutDone(c.id, w.id, !isDone)}
                      hitSlop={8}
                      style={[styles.check, isDone && styles.checkDone]}
                    >
                      {isDone && <Text style={styles.checkMark}>✓</Text>}
                    </Pressable>
                    <Pressable style={{ flex: 1 }} onPress={() => openWorkout(w)}>
                      <Text style={[styles.wName, isDone && { color: colors.muted }]}>
                        {w.kind === 'test' ? '★ ' : ''}
                        {w.name}
                      </Text>
                    </Pressable>
                    <Text style={styles.chev} onPress={() => openWorkout(w)}>
                      ›
                    </Text>
                  </View>
                );
              })}
            </Card>
          ))}

          <Button
            title="Börja om programmet"
            variant="secondary"
            onPress={() =>
              Alert.alert('Börja om programmet?', 'Avbockade pass nollställs. Dina testresultat sparas.', [
                { text: 'Avbryt', style: 'cancel' },
                { text: 'Börja om', style: 'destructive', onPress: () => resetChallenge(c.id) },
              ])
            }
          />
        </>
      )}

      {mine.length > 0 && (
        <Card>
          <H2>Dina test</H2>
          <View style={{ height: 10 }} />
          <View style={{ gap: 8 }}>
            {mine.map((a) => (
              <AttemptRow
                key={a.id}
                challenge={c}
                attempt={a}
                onPress={() =>
                  router.push({ pathname: '/utmaningar/[id]/resultat/[attempt]', params: { id: c.id, attempt: a.id } })
                }
              />
            ))}
          </View>
        </Card>
      )}

      <Card>
        <H2>Om testet</H2>
        <View style={{ height: 8 }} />
        {c.events.map((e, i) => (
          <View key={e.id} style={{ marginBottom: 10 }}>
            <Text style={styles.evName}>
              {i + 1}. {e.name}
            </Text>
            <Muted>{e.how}</Muted>
            {e.restAfter ? <Muted>Vila efteråt: {e.restAfter / 60} min.</Muted> : null}
          </View>
        ))}
        {c.otherRequirements.length > 0 && (
          <>
            <View style={{ height: 6 }} />
            <H2>Övriga krav</H2>
            <View style={{ height: 6 }} />
            {c.otherRequirements.map((r) => (
              <Muted key={r}>• {r}</Muted>
            ))}
          </>
        )}
        <View style={{ height: 12 }} />
        <Muted>Källor:</Muted>
        {c.sources.map((s) => (
          <Text key={s.url} style={styles.link} onPress={() => Linking.openURL(s.url)}>
            {s.title}
          </Text>
        ))}
      </Card>
    </ScrollView>
  );
}

function nextWorkout(c: Challenge, done: Record<string, string>) {
  for (const week of c.program) {
    const workout = week.workouts.find((w) => !done[w.id]);
    if (workout) return { week: week.week, focus: week.focus, workout };
  }
  return null;
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12, paddingBottom: 40 },
  hero: { backgroundColor: colors.card, borderRadius: 22, padding: 18 },
  heroKicker: { color: gold, fontSize: 12, fontWeight: '800', letterSpacing: 2 },
  heroTitle: { color: colors.text, fontSize: 38, lineHeight: 40, fontFamily: fonts.displayHeavy, textTransform: 'uppercase', marginTop: 4, marginBottom: 8 },
  heroText: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  heroStatus: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12 },
  weekHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  wRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  check: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkDone: { backgroundColor: colors.success, borderColor: colors.success },
  checkMark: { color: '#fff', fontWeight: '900' },
  wName: { color: colors.text, fontSize: 15 },
  chev: { color: colors.muted, fontSize: 22, paddingHorizontal: 4 },
  evName: { color: colors.text, fontSize: 15, fontWeight: '600', marginBottom: 2 },
  warning: { borderColor: colors.danger, backgroundColor: 'rgba(255,92,92,0.08)' },
  warningTitle: { color: colors.danger, fontSize: 16, fontWeight: '800' },
  warningText: { color: colors.text, fontSize: 14, lineHeight: 20, marginBottom: 4 },
  link: { color: colors.accent, fontSize: 14, paddingVertical: 3 },
});
