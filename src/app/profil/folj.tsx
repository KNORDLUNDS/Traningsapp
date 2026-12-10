import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { PersonRow } from '../../components/profileUi';
import { Muted } from '../../components/ui';
import { getFollowCounts, getFollowers, getFollowing } from '../../lib/profileApi';
import { ProfileCard } from '../../lib/profileTypes';
import { colors } from '../../lib/theme';

/** Listan över följare eller vilka en profil följer. */
export default function FoljLista() {
  const { id, typ } = useLocalSearchParams<{ id: string; typ: 'foljare' | 'foljer' }>();
  const [list, setList] = useState<ProfileCard[] | null>(null);
  const [hidden, setHidden] = useState(0);

  useEffect(() => {
    (async () => {
      const [l, c] = await Promise.all([typ === 'foljare' ? getFollowers(id) : getFollowing(id), getFollowCounts(id)]);
      setList(l);
      setHidden((typ === 'foljare' ? c.followers : c.following) - l.length);
    })().catch(() => setList([]));
  }, [id, typ]);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Stack.Screen options={{ title: typ === 'foljare' ? 'Följare' : 'Följer' }} />
      {!list ? (
        <ActivityIndicator color={colors.accent} />
      ) : (
        <View style={{ gap: 10 }}>
          {list.length === 0 && hidden === 0 && <Muted>{typ === 'foljare' ? 'Inga följare än.' : 'Följer ingen än.'}</Muted>}
          {list.map((c) => (
            <PersonRow key={c.id} card={c} />
          ))}
          {hidden > 0 && <Muted>+ {hidden} med privat profil</Muted>}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12, paddingBottom: 40 },
});
