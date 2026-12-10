import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { Chip, Field } from '../../components/forumUi';
import { Button, Card, Muted } from '../../components/ui';
import { loadForumName, saveForumName } from '../../lib/forumApi';
import { goalHeadline } from '../../data/goals';
import { useAuth } from '../../lib/auth';
import { useGoals } from '../../lib/goals';
import { deleteMyProfile, loadMyProfile, saveMyProfile } from '../../lib/profileApi';
import { computeSummary } from '../../lib/profileStats';
import { PROFILE_LIMITS, Profile, SPORTS } from '../../lib/profileTypes';
import { useRunStore } from '../../lib/runStore';
import { useStore } from '../../lib/store';
import { colors } from '../../lib/theme';

export default function RedigeraProfil() {
  const { sessions, activeSplitId } = useStore();
  const { runs } = useRunStore();
  const { user } = useAuth();
  const { goals } = useGoals();
  const [existing, setExisting] = useState<Profile | null>(null);
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [goal, setGoal] = useState('');
  const [sports, setSports] = useState<string[]>([]);
  const [isPublic, setIsPublic] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    Promise.all([loadMyProfile(), loadForumName()]).then(([p, forumName]) => {
      setExisting(p);
      if (p) {
        setName(p.name);
        setBio(p.bio);
        setGoal(p.goal);
        setSports(p.sports);
        setIsPublic(p.isPublic);
      } else {
        setName(user?.name || forumName);
        // Ny profil: börja med svaren från frågorna om träningsmål.
        if (goals) {
          setGoal(goalHeadline(goals));
          setSports(goals.sports);
        }
      }
    });
  }, []);

  const toggleSport = (id: string) => setSports((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  async function save() {
    setBusy(true);
    setError(null);
    try {
      const me = await saveMyProfile({ name, bio, goal, sports, isPublic, summary: computeSummary(sessions, runs, activeSplitId) });
      // Använd samma namn i forumet om du inte redan valt ett där.
      if (!(await loadForumName())) await saveForumName(me.name);
      router.back();
    } catch {
      setError('Kunde inte spara på servern. Kontrollera nätet och försök igen.');
      setBusy(false);
    }
  }

  async function remove() {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setBusy(true);
    try {
      await deleteMyProfile();
      router.back();
    } catch {
      setError('Kunde inte ta bort profilen från servern. Försök igen.');
      setBusy(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Field label="Namn" value={name} onChangeText={setName} placeholder="Det andra ser" maxLength={PROFILE_LIMITS.name} />
      <Field
        label="Om mig"
        value={bio}
        onChangeText={setBio}
        placeholder="T.ex. hur länge du tränat, vad du gillar och hur en vanlig vecka ser ut"
        multiline
        maxLength={PROFILE_LIMITS.bio}
      />
      <Field label="Mitt mål just nu" value={goal} onChangeText={setGoal} placeholder="T.ex. springa en mil under 50 minuter" maxLength={PROFILE_LIMITS.goal} />

      <View style={{ gap: 8 }}>
        <Text style={styles.label}>Det här tränar jag</Text>
        <View style={styles.chips}>
          {SPORTS.map((s) => (
            <Chip key={s.id} label={`${s.icon} ${s.name}`} active={sports.includes(s.id)} onPress={() => toggleSport(s.id)} />
          ))}
        </View>
      </View>

      <Card>
        <View style={styles.switchRow}>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={styles.switchTitle}>{isPublic ? '🌍 Offentlig profil' : '🔒 Privat profil'}</Text>
            <Muted>
              {isPublic
                ? 'Alla som har appen kan hitta dig, se din profil och statistik och följa dig.'
                : 'Bara du ser profilen. Ingen kan följa dig, och om någon redan gör det tas de bort. Din statistik lämnar inte telefonen.'}
            </Muted>
          </View>
          <Switch value={isPublic} onValueChange={setIsPublic} trackColor={{ true: colors.success, false: colors.cardAlt }} />
        </View>
      </Card>

      {error && <Text style={styles.error}>{error}</Text>}
      <Button title={existing ? 'Spara' : 'Skapa profil'} onPress={save} disabled={busy || name.trim().length === 0} />

      {existing && (
        <>
          <View style={{ height: 16 }} />
          <Button
            title={confirmDelete ? 'Tryck igen för att ta bort profilen' : 'Ta bort min profil'}
            variant="danger"
            onPress={remove}
            disabled={busy}
          />
          <Muted>Profilen och dina följare tas bort. Dina träningspass finns kvar i appen.</Muted>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 16, paddingBottom: 40 },
  label: { color: colors.muted, fontSize: 13, fontWeight: '600' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  switchTitle: { color: colors.text, fontSize: 16, fontWeight: '600' },
  error: { color: colors.danger, fontSize: 14 },
});
