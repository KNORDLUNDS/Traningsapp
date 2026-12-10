import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Field } from '../../components/forumUi';
import { FollowButton, PersonRow } from '../../components/profileUi';
import { Muted } from '../../components/ui';
import { getFollowing, loadMyProfile, searchProfiles, setFollow } from '../../lib/profileApi';
import { ProfileCard } from '../../lib/profileTypes';
import { colors } from '../../lib/theme';

/** Sök bland offentliga profiler och följ dem. */
export default function HittaPersoner() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<ProfileCard[] | null>(null);
  const [myId, setMyId] = useState<string | null>(null);
  const [followingIds, setFollowingIds] = useState<Set<string>>(new Set());
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadMyProfile().then(async (me) => {
        setMyId(me?.id ?? null);
        if (me) setFollowingIds(new Set((await getFollowing(me.id).catch(() => [])).map((c) => c.id)));
      });
    }, []),
  );

  useEffect(() => {
    const t = setTimeout(() => {
      searchProfiles(query)
        .then((r) => {
          setResults(r);
          setError(false);
        })
        .catch(() => setError(true));
    }, 250);
    return () => clearTimeout(t);
  }, [query]);

  async function toggle(card: ProfileCard) {
    const follow = !followingIds.has(card.id);
    setBusyId(card.id);
    try {
      await setFollow(card.id, follow);
      const next = new Set(followingIds);
      if (follow) next.add(card.id);
      else next.delete(card.id);
      setFollowingIds(next);
      setResults((rs) => rs?.map((r) => (r.id === card.id ? { ...r, followers: r.followers + (follow ? 1 : -1) } : r)) ?? null);
    } catch {
      setError(true);
    }
    setBusyId(null);
  }

  const others = results?.filter((r) => r.id !== myId);

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Field value={query} onChangeText={setQuery} placeholder="Sök på namn" />
      {error && <Text style={styles.error}>Kunde inte nå servern. Försök igen.</Text>}
      {!others ? (
        <ActivityIndicator color={colors.accent} />
      ) : others.length === 0 ? (
        <Muted>{query ? 'Ingen offentlig profil matchar.' : 'Inga offentliga profiler än.'}</Muted>
      ) : (
        <View style={{ gap: 10 }}>
          {others.map((card) => (
            <PersonRow
              key={card.id}
              card={card}
              right={
                <FollowButton
                  following={followingIds.has(card.id)}
                  hasProfile={Boolean(myId)}
                  busy={busyId === card.id}
                  onPress={() => toggle(card)}
                />
              }
            />
          ))}
        </View>
      )}
      <Muted>Bara offentliga profiler visas här.</Muted>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12, paddingBottom: 40 },
  error: { color: colors.danger, fontSize: 14 },
});
