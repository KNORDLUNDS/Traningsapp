import { router, Stack } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { GradeBadge } from '../../components/challengeUi';
import { Muted } from '../../components/ui';
import { challenges } from '../../data/challenges';
import { attemptsFor, gradeAttempt, useChallengeStore } from '../../lib/challengeStore';
import { colors } from '../../lib/theme';

export default function Challenges() {
  const { attempts } = useChallengeStore();
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Stack.Screen options={{ title: 'Utmaningar' }} />
      <Muted>Träna mot riktiga antagningskrav. Fler utmaningar kommer.</Muted>
      {challenges.map((c) => {
        const latest = attemptsFor(attempts, c.id)[0];
        return (
          <Pressable
            key={c.id}
            onPress={() => router.push({ pathname: '/utmaningar/[id]', params: { id: c.id } })}
            style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>{c.name}</Text>
              <Muted>{c.tagline}</Muted>
            </View>
            {latest && <GradeBadge grade={gradeAttempt(c, latest)} small />}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#14233a',
    borderColor: '#1f3a5f',
    borderWidth: 1,
    borderRadius: 14,
    padding: 18,
  },
  title: { color: colors.text, fontSize: 20, fontWeight: '800', marginBottom: 4 },
});
