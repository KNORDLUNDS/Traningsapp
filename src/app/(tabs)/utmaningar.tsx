import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { GradeBadge } from '../../components/challengeUi';
import { Muted } from '../../components/ui';
import { challenges } from '../../data/challenges';
import { attemptsFor, gradeAttempt, useChallengeStore } from '../../lib/challengeStore';
import { colors, fonts } from '../../lib/theme';

export default function Challenges() {
  const { attempts } = useChallengeStore();
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Muted>Träna mot riktiga antagningskrav eller testa dig själv en extrem vecka.</Muted>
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
    backgroundColor: colors.card,
    borderRadius: 22,
    padding: 18,
  },
  title: { color: colors.text, fontSize: 30, lineHeight: 32, fontFamily: fonts.displayHeavy, textTransform: 'uppercase', marginBottom: 4 },
});
