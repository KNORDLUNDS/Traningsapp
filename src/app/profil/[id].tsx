import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { FollowButton, ProfileHeader, SummaryView } from '../../components/profileUi';
import { Card, Muted } from '../../components/ui';
import { getFollowCounts, getProfile, isFollowing, loadMyProfile, setFollow } from '../../lib/profileApi';
import { Profile } from '../../lib/profileTypes';
import { colors } from '../../lib/theme';

/** Någon annans profil. Bara offentliga profiler går att se. */
export default function AnnanProfil() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [profile, setProfile] = useState<Profile | null | undefined>(undefined);
  const [counts, setCounts] = useState<{ followers: number; following: number } | null>(null);
  const [following, setFollowing] = useState(false);
  const [hasProfile, setHasProfile] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const me = await loadMyProfile();
        if (me && me.id === id) {
          router.replace('/profil');
          return;
        }
        setHasProfile(Boolean(me));
        try {
          const [p, c, f] = await Promise.all([getProfile(id), getFollowCounts(id), isFollowing(id)]);
          setProfile(p);
          setCounts(c);
          setFollowing(f);
        } catch {
          setProfile(null);
          setError('Kunde inte nå servern.');
        }
      })();
    }, [id]),
  );

  async function toggle() {
    setBusy(true);
    setError(null);
    try {
      await setFollow(id, !following);
      setFollowing(!following);
      setCounts(await getFollowCounts(id));
    } catch {
      setError('Det gick inte. Profilen kan ha blivit privat.');
    }
    setBusy(false);
  }

  if (profile === undefined) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  if (profile === null) {
    return (
      <View style={styles.center}>
        <Text style={styles.lock}>🔒</Text>
        <Muted>{error ?? 'Profilen är privat eller finns inte längre.'}</Muted>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Stack.Screen options={{ title: profile.name.replace(/^Exempel:\s*/, '') }} />
      <Card>
        <ProfileHeader profile={profile} counts={counts} />
        <View style={{ height: 14 }} />
        <FollowButton following={following} hasProfile={hasProfile} busy={busy} onPress={toggle} />
        {!hasProfile && (
          <>
            <View style={{ height: 8 }} />
            <Muted>Skapa din egen profil för att kunna följa andra.</Muted>
          </>
        )}
      </Card>
      {error && <Text style={styles.error}>{error}</Text>}
      {profile.summary ? (
        <>
          <Text style={styles.sectionTitle}>Träningen</Text>
          <SummaryView summary={profile.summary} />
        </>
      ) : (
        <Muted>Ingen statistik delad än.</Muted>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, padding: 24 },
  lock: { fontSize: 40 },
  container: { padding: 16, gap: 12, paddingBottom: 40 },
  sectionTitle: { color: colors.text, fontSize: 18, fontWeight: '700', marginTop: 8 },
  error: { color: colors.danger, fontSize: 14 },
});
