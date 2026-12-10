import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SharedWorkout } from '../lib/forumTypes';
import { runToShared, sessionToShared } from '../lib/forumShare';
import { formatKm } from '../lib/geo';
import { useRunStore } from '../lib/runStore';
import { useStore } from '../lib/store';
import { colors, formatDate } from '../lib/theme';
import { WorkoutCard } from './forumUi';

/** Välj ett av dina senaste pass att bifoga i ett inlägg. */
export function WorkoutPicker({ value, onChange }: { value: SharedWorkout | null; onChange: (w: SharedWorkout | null) => void }) {
  const { sessions } = useStore();
  const { runs } = useRunStore();
  const [open, setOpen] = useState(false);

  if (value) return <WorkoutCard workout={value} onRemove={() => onChange(null)} />;

  const items = [
    ...sessions.map((s) => ({ key: `s-${s.id}`, date: s.finishedAt, label: s.dayName, sub: 'Styrka', make: () => sessionToShared(s) })),
    ...runs.map((r) => ({
      key: `r-${r.id}`,
      date: r.startedAt,
      label: r.workoutName,
      sub: `Löpning · ${formatKm(r.distance)} km`,
      make: () => runToShared(r),
    })),
  ]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 12);

  if (!open) {
    return (
      <Pressable style={styles.attach} onPress={() => setOpen(true)}>
        <Text style={styles.attachText}>+ Bifoga ett träningspass</Text>
      </Pressable>
    );
  }

  return (
    <View style={styles.list}>
      <View style={styles.listHead}>
        <Text style={styles.listTitle}>Dina senaste pass</Text>
        <Text style={styles.close} onPress={() => setOpen(false)}>
          Stäng
        </Text>
      </View>
      {items.length === 0 && <Text style={styles.sub}>Du har inga sparade pass än. Logga ett styrkepass eller en löprunda först.</Text>}
      {items.map((it) => (
        <Pressable
          key={it.key}
          style={({ pressed }) => [styles.row, pressed && { opacity: 0.6 }]}
          onPress={() => {
            onChange(it.make());
            setOpen(false);
          }}
        >
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>{it.label}</Text>
            <Text style={styles.sub}>{it.sub}</Text>
          </View>
          <Text style={styles.sub}>{formatDate(it.date)}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  attach: {
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
  },
  attachText: { color: colors.accent, fontWeight: '600', fontSize: 15 },
  list: { backgroundColor: colors.cardAlt, borderRadius: 12, padding: 12, gap: 2 },
  listHead: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  listTitle: { color: colors.text, fontWeight: '700', fontSize: 15 },
  close: { color: colors.muted, fontSize: 14 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderTopWidth: 1, borderTopColor: colors.border },
  label: { color: colors.text, fontSize: 15 },
  sub: { color: colors.muted, fontSize: 13 },
});
