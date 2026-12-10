import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { GradeBadge } from '../../components/challengeUi';
import { Muted } from '../../components/ui';
import { challenges } from '../../data/challenges';
import { isFreeInArea } from '../../data/premium';
import { buildDoors, summarize } from '../../lib/advent';
import { attemptsFor, gradeAttempt, useChallengeStore } from '../../lib/challengeStore';
import { usePremium } from '../../lib/premium';
import { useRunStore } from '../../lib/runStore';
import { colors, fonts } from '../../lib/theme';

export default function Challenges() {
  const { attempts, progress } = useChallengeStore();
  const { runs } = useRunStore();
  const premium = usePremium();
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Muted>Träna mot riktiga antagningskrav, testa dig själv en extrem vecka eller spring julkalendern.</Muted>
      {challenges.map((c) => {
        const latest = attemptsFor(attempts, c.id)[0];
        const advent = c.advent ? summarize(c, buildDoors(c, runs, progress[c.id]?.done ?? {}, new Date()), new Date()) : null;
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
            {!premium.active && !isFreeInArea('utmaningar', c.id) && (
              <Ionicons name="lock-closed" size={20} color={colors.muted} accessibilityLabel="Kräver Premium" />
            )}
            {latest && <GradeBadge grade={gradeAttempt(c, latest)} small />}
            {advent && (advent.today || advent.doneCount > 0) && (
              <Text style={styles.advent}>
                {advent.doneCount}/{c.advent!.days}
              </Text>
            )}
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
  advent: { color: colors.accent, fontSize: 21, fontFamily: fonts.displayHeavy, letterSpacing: -0.5 },
  title: { color: colors.text, fontSize: 24, lineHeight: 26, fontFamily: fonts.displayHeavy, letterSpacing: -0.5, marginBottom: 4 },
});
