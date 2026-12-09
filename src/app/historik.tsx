import { router } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Muted } from '../components/ui';
import { getSplit } from '../data/splits';
import { sessionVolume, useStore } from '../lib/store';
import { colors, formatDate, formatDuration } from '../lib/theme';

export default function Historik() {
  const { sessions } = useStore();

  if (sessions.length === 0) {
    return (
      <View style={styles.empty}>
        <Muted>Inga pass loggade än. Starta ditt första pass från startsidan.</Muted>
      </View>
    );
  }

  return (
    <FlatList
      data={sessions}
      keyExtractor={(s) => s.id}
      contentContainerStyle={styles.container}
      renderItem={({ item }) => {
        const sets = item.exercises.reduce((a, e) => a + e.sets.length, 0);
        return (
          <Pressable
            onPress={() => router.push({ pathname: '/pass-detalj/[id]', params: { id: item.id } })}
            style={({ pressed }) => [styles.row, pressed && { opacity: 0.8 }]}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>{item.dayName}</Text>
              <Muted>
                {formatDate(item.finishedAt)} · {getSplit(item.splitId)?.name ?? ''}
              </Muted>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.value}>{Math.round(sessionVolume(item)).toLocaleString('sv-SE')} kg</Text>
              <Muted>
                {sets} set · {formatDuration(item.startedAt, item.finishedAt)}
              </Muted>
            </View>
          </Pressable>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  empty: { padding: 24 },
  container: { padding: 16, gap: 10 },
  row: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  title: { color: colors.text, fontSize: 16, fontWeight: '600' },
  value: { color: colors.text, fontSize: 15, fontWeight: '600' },
});
