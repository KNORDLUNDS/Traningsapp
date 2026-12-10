import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { painScaleColors, recoveryColor, recoverySoft } from '../../components/recoveryUi';
import { Muted } from '../../components/ui';
import { rehabAreas, rehabPrograms } from '../../data/recovery';
import { latestPain, logsFor, painColor, useRecoveryStore } from '../../lib/recoveryStore';
import { colors, fonts } from '../../lib/theme';

export default function Recovery() {
  const { active, logs } = useRecoveryStore();
  const mine = rehabPrograms.filter((p) => active[p.id]);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Muted>
        Rehabprogram för vanliga träningsskador och besvär. Välj det som passar, följ faserna och logga hur det känns.
      </Muted>

      <View style={styles.notice}>
        <Ionicons name="medkit-outline" size={20} color={recoveryColor} />
        <Text style={styles.noticeText}>
          Programmen ersätter inte vården. Läs varningstecknen i varje program, och kontakta 1177 eller en fysioterapeut
          om det inte blir bättre inom några veckor.
        </Text>
      </View>

      {mine.length > 0 && (
        <>
          <Text style={styles.section}>Pågående</Text>
          {mine.map((p) => {
            const a = active[p.id];
            const pain = latestPain(logsFor(logs, p.id));
            return (
              <Pressable
                key={p.id}
                onPress={() => router.push({ pathname: '/recovery/[id]', params: { id: p.id } })}
                style={({ pressed }) => [styles.card, styles.activeCard, pressed && { opacity: 0.85 }]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.title}>{p.name}</Text>
                  <Muted>
                    Fas {a.phase + 1} av {p.phases.length}: {p.phases[a.phase]?.name}
                  </Muted>
                </View>
                {pain != null && (
                  <View style={{ alignItems: 'center' }}>
                    <Text style={[styles.pain, { color: painColor(pain, painScaleColors) }]}>{pain}</Text>
                    <Muted>smärta</Muted>
                  </View>
                )}
              </Pressable>
            );
          })}
        </>
      )}

      {rehabAreas.map((area) => (
        <View key={area} style={{ gap: 10 }}>
          <Text style={styles.section}>{area}</Text>
          {rehabPrograms
            .filter((p) => p.area === area)
            .map((p) => (
              <Pressable
                key={p.id}
                onPress={() => router.push({ pathname: '/recovery/[id]', params: { id: p.id } })}
                style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.title}>{p.name}</Text>
                  <Muted>{p.tagline}</Muted>
                </View>
                {active[p.id] ? (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>IGÅNG</Text>
                  </View>
                ) : (
                  <Ionicons name="chevron-forward" size={22} color={colors.muted} />
                )}
              </Pressable>
            ))}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12, paddingBottom: 32 },
  notice: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: recoverySoft,
    borderRadius: 16,
    padding: 14,
    alignItems: 'flex-start',
  },
  noticeText: { color: colors.text, fontSize: 14, lineHeight: 20, flex: 1 },
  section: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginTop: 8,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.card,
    borderRadius: 22,
    padding: 18,
  },
  activeCard: { borderLeftWidth: 4, borderLeftColor: recoveryColor },
  title: { color: colors.text, fontSize: 22, lineHeight: 24, fontFamily: fonts.displayHeavy, letterSpacing: -0.5, marginBottom: 2 },
  pain: { fontSize: 26, lineHeight: 29, fontFamily: fonts.display, letterSpacing: -0.5 },
  badge: { borderWidth: 1.5, borderColor: recoveryColor, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 },
  badgeText: { color: recoveryColor, fontSize: 11, fontWeight: '800', letterSpacing: 1 },
});
