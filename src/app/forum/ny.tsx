import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Chip, Field, LIMITS, useForumName } from '../../components/forumUi';
import { WorkoutPicker } from '../../components/WorkoutPicker';
import { Button, Muted } from '../../components/ui';
import { forumGroups, forums } from '../../data/forums';
import { createThread } from '../../lib/forumApi';
import { runToShared, sessionToShared } from '../../lib/forumShare';
import { SharedWorkout } from '../../lib/forumTypes';
import { getRunState } from '../../lib/runStore';
import { useStore } from '../../lib/store';
import { colors } from '../../lib/theme';

/**
 * Ny tråd. Kan öppnas med ?forumId=… för att välja forum,
 * och ?styrka=<passId> eller ?lopning=<rundId> för att dela ett pass direkt.
 */
export default function NyTrad() {
  const params = useLocalSearchParams<{ forumId?: string; styrka?: string; lopning?: string }>();
  const { sessions } = useStore();

  const [workout, setWorkout] = useState<SharedWorkout | null>(() => {
    const s = params.styrka ? sessions.find((x) => x.id === params.styrka) : undefined;
    if (s) return sessionToShared(s);
    const r = params.lopning ? getRunState().runs.find((x) => x.id === params.lopning) : undefined;
    if (r) return runToShared(r);
    return null;
  });
  const [forumId, setForumId] = useState<string | null>(
    params.forumId ?? (params.styrka ? 'styrka' : params.lopning ? 'lopning' : null),
  );
  const [title, setTitle] = useState(workout ? `${workout.title}` : '');
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const me = useForumName();

  const missing = !forumId ? 'Välj ett forum' : !title.trim() ? 'Skriv en rubrik' : !me.name.trim() ? 'Skriv ditt namn' : !body.trim() && !workout ? 'Skriv en text eller bifoga ett pass' : null;

  async function send() {
    if (missing || !forumId) return;
    setSending(true);
    setError(null);
    try {
      await me.save();
      const post = await createThread({ forumId, author: me.name, title, body, workout });
      router.replace({ pathname: '/forum/trad/[id]', params: { id: post.id } });
    } catch {
      setError('Inlägget kunde inte skickas. Försök igen.');
      setSending(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={{ gap: 8 }}>
          <Text style={styles.label}>Forum</Text>
          {forumGroups.map((g) => (
            <View key={g.id} style={{ gap: 6 }}>
              <Muted>{g.name}</Muted>
              <View style={styles.chips}>
                {forums
                  .filter((f) => f.group === g.id)
                  .map((f) => (
                    <Chip key={f.id} label={`${f.icon} ${f.name}`} active={forumId === f.id} onPress={() => setForumId(f.id)} />
                  ))}
              </View>
            </View>
          ))}
        </View>

        <Field label="Rubrik" value={title} onChangeText={setTitle} placeholder="Vad vill du prata om?" maxLength={LIMITS.title} />
        <Field label="Text" value={body} onChangeText={setBody} placeholder="Berätta mer, ställ en fråga eller beskriv passet…" multiline maxLength={LIMITS.body} />

        <View style={{ gap: 6 }}>
          <Text style={styles.label}>Träningspass</Text>
          <WorkoutPicker value={workout} onChange={setWorkout} />
        </View>

        {me.loaded && (
          <Field label="Ditt namn i forumet" value={me.name} onChangeText={me.setName} placeholder="T.ex. Karl" maxLength={LIMITS.author} />
        )}

        {error && <Text style={styles.error}>{error}</Text>}
        <Button title={sending ? 'Publicerar…' : 'Publicera'} onPress={send} disabled={!!missing || sending} />
        {missing && <Text style={styles.hint}>{missing}</Text>}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 16, paddingBottom: 40 },
  label: { color: colors.muted, fontSize: 13, fontWeight: '600' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  error: { color: colors.danger },
  hint: { color: colors.muted, fontSize: 13, textAlign: 'center' },
});
