import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Avatar, ForumIcon, timeAgo } from '../../components/forumUi';
import { Button, Muted } from '../../components/ui';
import { getForum } from '../../data/forums';
import { getThreads } from '../../lib/forumApi';
import { ThreadSummary } from '../../lib/forumTypes';
import { colors } from '../../lib/theme';

export default function ForumTradar() {
  const { forumId } = useLocalSearchParams<{ forumId: string }>();
  const forum = getForum(forumId);
  const [threads, setThreads] = useState<ThreadSummary[] | null>(null);
  const [error, setError] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!forumId) return;
    try {
      setThreads(await getThreads(forumId));
      setError(false);
    } catch {
      setError(true);
    }
  }, [forumId]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  if (!forum) {
    return (
      <View style={styles.container}>
        <Muted>Forumet finns inte.</Muted>
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          tintColor={colors.muted}
          onRefresh={async () => {
            setRefreshing(true);
            await load();
            setRefreshing(false);
          }}
        />
      }
    >
      <Stack.Screen options={{ title: forum.name }} />
      <View style={styles.head}>
        <ForumIcon forum={forum} size={52} />
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{forum.name}</Text>
          <Muted>{forum.description}</Muted>
        </View>
      </View>

      <Button title="Starta en ny tråd" onPress={() => router.push({ pathname: '/forum/ny', params: { forumId: forum.id } })} />

      {error && <Text style={styles.error}>Kunde inte hämta trådarna. Dra nedåt för att försöka igen.</Text>}
      {!threads && !error && <ActivityIndicator color={colors.accent} style={{ marginTop: 20 }} />}
      {threads?.length === 0 && (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>Inga trådar än</Text>
          <Muted>Bli först! Ställ en fråga eller dela ett pass.</Muted>
        </View>
      )}

      {threads?.map((t) => (
        <Pressable
          key={t.id}
          onPress={() => router.push({ pathname: '/forum/trad/[id]', params: { id: t.id } })}
          style={({ pressed }) => [styles.thread, pressed && { opacity: 0.6 }]}
        >
          <Text style={styles.threadTitle}>{t.title}</Text>
          <Text style={styles.preview} numberOfLines={2}>
            {t.body}
          </Text>
          <View style={styles.metaRow}>
            <Avatar name={t.author} size={22} />
            <Text style={styles.meta} numberOfLines={1}>
              {t.author} · {timeAgo(t.lastActivity)}
            </Text>
            <View style={{ flex: 1 }} />
            {t.workout && (
              <Text style={styles.badge}>{t.workout.kind === 'lopning' ? '🏃 Löppass' : '🏋️ Styrkepass'}</Text>
            )}
            <Text style={styles.replies}>
              💬 {t.replyCount}
            </Text>
          </View>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12, paddingBottom: 40 },
  head: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  title: { color: colors.text, fontSize: 22, fontWeight: '700' },
  error: { color: colors.danger },
  empty: { alignItems: 'center', padding: 30, gap: 6 },
  emptyTitle: { color: colors.text, fontSize: 17, fontWeight: '600' },
  thread: {
    backgroundColor: colors.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    gap: 6,
  },
  threadTitle: { color: colors.text, fontSize: 16, fontWeight: '700' },
  preview: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  meta: { color: colors.muted, fontSize: 12, flexShrink: 1 },
  badge: { color: colors.text, fontSize: 12, backgroundColor: colors.cardAlt, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10, overflow: 'hidden' },
  replies: { color: colors.muted, fontSize: 13 },
});
