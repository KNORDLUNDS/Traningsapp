import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Muted } from '../components/ui';
import { exerciseName } from '../data/exercises';
import { SPLITS } from '../data/splits';
import { useStore } from '../lib/store';
import { colors } from '../lib/theme';

export default function Splits() {
  const { activeSplitId, setActiveSplit } = useStore();

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {SPLITS.map((s) => {
        const active = s.id === activeSplitId;
        return (
          <Pressable
            key={s.id}
            onPress={() => {
              setActiveSplit(s.id);
              router.back();
            }}
            style={({ pressed }) => [styles.card, active && styles.active, pressed && { opacity: 0.8 }]}
          >
            <View style={styles.header}>
              <Text style={styles.title}>{s.name}</Text>
              {active && <Text style={styles.badge}>Vald</Text>}
            </View>
            <Muted>{s.daysPerWeek}</Muted>
            <Text style={styles.desc}>{s.description}</Text>
            {s.days.map((d) => (
              <Text key={d.name} style={styles.day}>
                <Text style={{ fontWeight: '600' }}>{d.name}: </Text>
                {d.exercises.map((e) => exerciseName(e.exerciseId)).join(', ')}
              </Text>
            ))}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12 },
  card: {
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 16,
    borderWidth: 2,
    borderColor: colors.border,
    gap: 6,
  },
  active: { borderColor: colors.accent },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { color: colors.text, fontSize: 20, fontWeight: '700' },
  badge: {
    color: colors.accentText,
    backgroundColor: colors.accent,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
    overflow: 'hidden',
    fontSize: 12,
    fontWeight: '600',
  },
  desc: { color: colors.text, fontSize: 14, marginVertical: 4 },
  day: { color: colors.muted, fontSize: 13 },
});
