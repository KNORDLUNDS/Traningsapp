import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { AccountCard } from '../../components/authUi';
import { PremiumCard } from '../../components/premiumUi';
import { ProfileHeader, SummaryView } from '../../components/profileUi';
import { Button, Card, H1, Muted } from '../../components/ui';
import { getFollowCounts, loadMyProfile, profileOnline, saveMyProfile } from '../../lib/profileApi';
import { computeSummary } from '../../lib/profileStats';
import { Profile } from '../../lib/profileTypes';
import { useRunStore } from '../../lib/runStore';
import { useStore } from '../../lib/store';
import { colors } from '../../lib/theme';

/** "Min träning": din profil med en sammanfattning av din träning. */
export default function MinTraning() {
  const { ready, sessions, activeSplitId } = useStore();
  const { ready: runsReady, runs } = useRunStore();
  const [me, setMe] = useState<Profile | null | undefined>(undefined);
  const [counts, setCounts] = useState<{ followers: number; following: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const summary = useMemo(
    () => (ready && runsReady ? computeSummary(sessions, runs, activeSplitId) : null),
    [ready, runsReady, sessions, runs, activeSplitId],
  );

  useFocusEffect(
    useCallback(() => {
      loadMyProfile().then(async (p) => {
        setMe(p);
        if (p) getFollowCounts(p.id).then(setCounts).catch(() => setCounts(null));
      });
    }, []),
  );

  // Håll sammanfattningen på profilen (och på servern om den är offentlig) uppdaterad.
  useEffect(() => {
    if (!me || !summary) return;
    const { computedAt: _a, ...next } = summary;
    const { computedAt: _b, ...prev } = me.summary ?? ({} as typeof summary);
    if (JSON.stringify(next) === JSON.stringify(prev)) return;
    saveMyProfile({ ...me, summary })
      .then(setMe)
      .catch(() => setError('Kunde inte uppdatera profilen på servern. Den är sparad i telefonen.'));
  }, [me, summary]);

  async function toggleVisibility(isPublic: boolean) {
    if (!me) return;
    setSaving(true);
    setError(null);
    try {
      const next = await saveMyProfile({ ...me, isPublic });
      setMe(next);
      setCounts(await getFollowCounts(next.id));
    } catch {
      setError('Kunde inte nå servern. Försök igen.');
    }
    setSaving(false);
  }

  if (me === undefined || !summary) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  if (me === null) {
    return (
      <ScrollView contentContainerStyle={styles.container}>
        <Card>
          <H1>Min träning</H1>
          <View style={{ height: 8 }} />
          <Muted>
            Sammanfatta dig själv: vem du är, vad du tränar och vad du siktar mot. Appen lägger till din statistik, dina
            rekord och dina senaste pass automatiskt.
          </Muted>
          <View style={{ height: 8 }} />
          <Muted>Du väljer själv om profilen är offentlig, så att andra kan hitta och följa dig, eller privat.</Muted>
          <View style={{ height: 16 }} />
          <Button title="Skapa min profil" onPress={() => router.push('/profil/redigera')} />
        </Card>
        <Text style={styles.sectionTitle}>Så ser din sammanfattning ut just nu</Text>
        <SummaryView summary={summary} />
        <Text style={styles.sectionTitle}>Konto</Text>
        <PremiumCard />
        <AccountCard />
      </ScrollView>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {!profileOnline && (
        <View style={styles.banner}>
          <Text style={styles.bannerText}>
            Profiler är i testläge och sparas bara i din telefon. Personerna du kan följa är exempel. När appen kopplas
            till servern kan alla hitta varandra.
          </Text>
        </View>
      )}

      <Card>
        <ProfileHeader
          profile={me}
          counts={counts}
          onCounts={(typ) => router.push({ pathname: '/profil/folj', params: { id: me.id, typ } })}
        />
      </Card>

      <Card>
        <View style={styles.switchRow}>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={styles.switchTitle}>Offentlig profil</Text>
            <Muted>
              {me.isPublic
                ? 'Alla kan hitta dig, se din sammanfattning och följa dig.'
                : 'Bara du ser din profil och ingen kan följa dig. Du kan fortfarande följa andra.'}
            </Muted>
          </View>
          <Switch
            value={me.isPublic}
            disabled={saving}
            onValueChange={toggleVisibility}
            trackColor={{ true: colors.success, false: colors.cardAlt }}
          />
        </View>
      </Card>
      {error && <Text style={styles.error}>{error}</Text>}

      <View style={styles.buttons}>
        <View style={{ flex: 1 }}>
          <Button title="Redigera" variant="secondary" onPress={() => router.push('/profil/redigera')} />
        </View>
        <View style={{ flex: 1 }}>
          <Button title="Hitta personer" onPress={() => router.push('/profil/hitta')} />
        </View>
      </View>

      <Text style={styles.sectionTitle}>Min statistik</Text>
      <SummaryView summary={summary} />
      <Muted>
        {me.isPublic
          ? 'Statistiken räknas från dina pass och uppdateras när du öppnar Min träning.'
          : 'Statistiken räknas från dina pass och stannar i telefonen så länge profilen är privat.'}
      </Muted>

      <Text style={styles.sectionTitle}>Konto</Text>
      <PremiumCard />
      <AccountCard />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  container: { padding: 16, gap: 12, paddingBottom: 40 },
  banner: { backgroundColor: '#ffb02026', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: '#ffb02066' },
  bannerText: { color: '#ffd27a', fontSize: 13, lineHeight: 18 },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  switchTitle: { color: colors.text, fontSize: 16, fontWeight: '600' },
  buttons: { flexDirection: 'row', gap: 12 },
  sectionTitle: { color: colors.text, fontSize: 18, fontWeight: '700', marginTop: 8 },
  error: { color: colors.danger, fontSize: 14 },
});
