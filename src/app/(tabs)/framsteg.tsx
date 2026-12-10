import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Card, H2, Muted } from '../../components/ui';
import { exerciseName } from '../../data/exercises';
import { estimated1RM, useStore } from '../../lib/store';
import { colors, formatDate } from '../../lib/theme';

type Point = { date: string; topWeight: number; e1rm: number; label: string };

export default function Framsteg() {
  const { sessions } = useStore();

  // Alla övningar som loggats, med en datapunkt per pass (äldst först)
  const byExercise = useMemo(() => {
    const map = new Map<string, Point[]>();
    for (const s of [...sessions].reverse()) {
      for (const e of s.exercises) {
        if (e.sets.length === 0) continue;
        const top = e.sets.reduce((a, b) => (estimated1RM(b.weight, b.reps) > estimated1RM(a.weight, a.reps) ? b : a));
        const list = map.get(e.exerciseId) ?? [];
        list.push({
          date: s.finishedAt,
          topWeight: top.weight,
          e1rm: estimated1RM(top.weight, top.reps),
          label: `${String(top.weight).replace('.', ',')}×${top.reps}`,
        });
        map.set(e.exerciseId, list);
      }
    }
    return map;
  }, [sessions]);

  const ids = [...byExercise.keys()].sort((a, b) => exerciseName(a).localeCompare(exerciseName(b), 'sv'));
  const [selected, setSelected] = useState<string | null>(null);
  const current = selected && byExercise.has(selected) ? selected : ids[0];

  if (!current) {
    return (
      <View style={{ padding: 24 }}>
        <Muted>Logga några pass så visas din utveckling per övning här.</Muted>
      </View>
    );
  }

  const points = byExercise.get(current)!.slice(-12);
  const max = Math.max(...points.map((p) => p.topWeight), 1);
  const first = points[0];
  const last = points[points.length - 1];
  const diff = last.topWeight - first.topWeight;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.chips}>
        {ids.map((id) => (
          <Text key={id} onPress={() => setSelected(id)} style={[styles.chip, id === current && styles.chipActive]}>
            {exerciseName(id)}
          </Text>
        ))}
      </View>

      <Card>
        <H2>{exerciseName(current)}</H2>
        <Muted>
          Tyngsta set per pass (senaste {points.length} passen)
          {points.length > 1 ? ` · ${diff >= 0 ? '+' : ''}${String(diff).replace('.', ',')} kg` : ''}
        </Muted>
        <View style={styles.chart}>
          {points.map((p, i) => (
            <View key={i} style={styles.barCol}>
              <Text style={styles.barLabel}>{p.label}</Text>
              <View style={[styles.bar, { height: Math.max(4, (p.topWeight / max) * 140) }]} />
              <Text style={styles.barDate}>{formatDate(p.date).split(' ').slice(1).join(' ')}</Text>
            </View>
          ))}
        </View>
        <Muted>
          Uppskattat max (1RM): {Math.round(last.e1rm)} kg
        </Muted>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    color: colors.text,
    backgroundColor: colors.cardAlt,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    overflow: 'hidden',
  },
  chipActive: { backgroundColor: colors.accent },
  chart: { flexDirection: 'row', alignItems: 'flex-end', gap: 6, height: 200, marginVertical: 16 },
  barCol: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' },
  bar: { width: '70%', maxWidth: 40, backgroundColor: colors.accent, borderRadius: 4 },
  barLabel: { color: colors.muted, fontSize: 9, marginBottom: 4 },
  barDate: { color: colors.muted, fontSize: 9, marginTop: 4 },
});
