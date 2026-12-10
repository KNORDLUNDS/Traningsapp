import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ForumIcon, timeAgo } from '../../components/forumUi';
import { Button, Muted } from '../../components/ui';
import { forumGroups, forums } from '../../data/forums';
import { forumOnline, getForumStats } from '../../lib/forumApi';
import { ForumStats } from '../../lib/forumTypes';
import { colors } from '../../lib/theme';

export default function ForumOversikt() {
  const [stats, setStats] = useState<ForumStats>({});
  const [error, setError] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      setStats(await getForumStats());
      setError(false);
    } catch {
      setError(true);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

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
      {!forumOnline && (
        <View style={styles.banner}>
          <Text style={styles.bannerText}>
            Forumet är i testläge och sparas bara i din telefon. När appen kopplas till en server delas inläggen med alla.
          </Text>
        </View>
      )}
      {error && <Text style={styles.error}>Kunde inte nå forumet. Dra nedåt för att försöka igen.</Text>}

      <Button title="Skriv nytt inlägg" onPress={() => router.push('/forum/ny')} />

      {forumGroups.map((g) => (
        <View key={g.id} style={styles.group}>
          <Text style={styles.groupTitle}>{g.name}</Text>
          <Muted>{g.description}</Muted>
          <View style={styles.list}>
            {forums
              .filter((f) => f.group === g.id)
              .map((f, i) => {
                const s = stats[f.id];
                return (
                  <Pressable
                    key={f.id}
                    onPress={() => router.push({ pathname: '/forum/[forumId]', params: { forumId: f.id } })}
                    style={({ pressed }) => [styles.row, i > 0 && styles.rowBorder, pressed && { opacity: 0.6 }]}
                  >
                    <ForumIcon forum={f} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.name}>{f.name}</Text>
                      <Text style={styles.desc} numberOfLines={1}>
                        {f.description}
                      </Text>
                      <Text style={styles.meta}>
                        {s ? `${s.threads} ${s.threads === 1 ? 'tråd' : 'trådar'} · ${s.posts} inlägg` : 'Inga inlägg än'}
                        {s?.lastActivity ? ` · ${timeAgo(s.lastActivity)}` : ''}
                      </Text>
                    </View>
                    <Text style={styles.chevron}>›</Text>
                  </Pressable>
                );
              })}
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12, paddingBottom: 40 },
  banner: { backgroundColor: '#3a3019', borderRadius: 12, padding: 12 },
  bannerText: { color: '#ffd27a', fontSize: 13, lineHeight: 18 },
  error: { color: colors.danger },
  group: { gap: 4, marginTop: 8 },
  groupTitle: { color: colors.text, fontSize: 20, fontWeight: '700' },
  list: {
    backgroundColor: colors.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: 8,
    overflow: 'hidden',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  rowBorder: { borderTopWidth: 1, borderTopColor: colors.border },
  name: { color: colors.text, fontSize: 16, fontWeight: '600' },
  desc: { color: colors.muted, fontSize: 13 },
  meta: { color: colors.muted, fontSize: 12, marginTop: 2 },
  chevron: { color: colors.muted, fontSize: 24 },
});
