import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, ScrollViewInstance, StyleSheet, Text, View } from 'react-native';
import { Field, LIMITS, PostView, useForumName } from '../../../components/forumUi';
import { WorkoutPicker } from '../../../components/WorkoutPicker';
import { Button, Muted } from '../../../components/ui';
import { getForum } from '../../../data/forums';
import { ReportReason, blockAuthor, createReply, getThread, isOwnPost, reportPost } from '../../../lib/forumApi';
import { ForumPost, SharedWorkout } from '../../../lib/forumTypes';
import { colors } from '../../../lib/theme';

export default function Trad() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [data, setData] = useState<{ thread: ForumPost | null; replies: ForumPost[] } | null>(null);
  const [error, setError] = useState(false);
  const [body, setBody] = useState('');
  const [workout, setWorkout] = useState<SharedWorkout | null>(null);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const me = useForumName();
  const scroll = useRef<ScrollViewInstance>(null);

  const load = useCallback(async () => {
    if (!id) return;
    try {
      setData(await getThread(id));
      setError(false);
    } catch {
      setError(true);
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  if (error && !data) {
    return (
      <View style={styles.container}>
        <Text style={styles.error}>Kunde inte hämta tråden.</Text>
        <Button title="Försök igen" variant="secondary" onPress={load} />
      </View>
    );
  }
  if (!data) return <ActivityIndicator color={colors.accent} style={{ marginTop: 40 }} />;
  if (!data.thread) {
    return (
      <View style={styles.container}>
        {notice && <Text style={styles.notice}>{notice}</Text>}
        <Muted>Tråden finns inte längre eller är dold för dig.</Muted>
      </View>
    );
  }

  const thread = data.thread;

  /** Anmäl/Blockera på andras inlägg. Inlägget eller personen döljs direkt. */
  const moderation = (post: ForumPost) =>
    isOwnPost(post, me.name)
      ? {}
      : {
          onReport: async (reason: ReportReason) => {
            try {
              await reportPost(post, reason);
              setNotice('Tack! Inlägget är anmält och dolt för dig.');
            } catch {
              setNotice('Anmälan kunde inte skickas. Försök igen.');
            }
            await load();
          },
          onBlock: async () => {
            await blockAuthor(post);
            setNotice(`Du har blockerat ${post.author}.`);
            await load();
          },
        };
  const forum = getForum(thread.forumId);
  const canSend = (body.trim().length > 0 || workout !== null) && me.name.trim().length > 0 && !sending;

  async function send() {
    if (!canSend) return;
    setSending(true);
    setSendError(null);
    try {
      await me.save();
      await createReply({ thread, author: me.name, body, workout });
      setBody('');
      setWorkout(null);
      await load();
      setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 100);
    } catch {
      setSendError('Svaret kunde inte skickas. Försök igen.');
    }
    setSending(false);
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      <ScrollView ref={scroll} contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Stack.Screen options={{ title: forum?.name ?? 'Tråd' }} />
        {forum && (
          <Pressable onPress={() => router.navigate({ pathname: '/forum/[forumId]', params: { forumId: forum.id } })}>
            <Text style={styles.crumb}>
              {forum.icon} {forum.name}
            </Text>
          </Pressable>
        )}
        {notice && <Text style={styles.notice}>{notice}</Text>}
        <PostView post={thread} first {...moderation(thread)} />

        <Text style={styles.count}>
          {data.replies.length === 0 ? 'Inga svar än' : `${data.replies.length} ${data.replies.length === 1 ? 'svar' : 'svar'}`}
        </Text>
        {data.replies.map((r) => (
          <PostView key={r.id} post={r} {...moderation(r)} />
        ))}

        <View style={styles.composer}>
          <Text style={styles.composerTitle}>Skriv ett svar</Text>
          {me.loaded && !me.name && (
            <Field label="Ditt namn i forumet" value={me.name} onChangeText={me.setName} placeholder="T.ex. Karl" maxLength={LIMITS.author} />
          )}
          <Field value={body} onChangeText={setBody} placeholder="Skriv något…" multiline maxLength={LIMITS.body} />
          <WorkoutPicker value={workout} onChange={setWorkout} />
          {sendError && <Text style={styles.error}>{sendError}</Text>}
          <Button title={sending ? 'Skickar…' : 'Skicka svar'} onPress={send} disabled={!canSend} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12, paddingBottom: 40 },
  crumb: { color: colors.accent, fontSize: 14, fontWeight: '600' },
  count: { color: colors.muted, fontSize: 13, fontWeight: '600', marginTop: 6 },
  error: { color: colors.danger },
  notice: { color: colors.text, backgroundColor: colors.cardAlt, borderRadius: 12, padding: 12, overflow: 'hidden' },
  composer: {
    backgroundColor: colors.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    gap: 10,
    marginTop: 8,
  },
  composerTitle: { color: colors.text, fontSize: 16, fontWeight: '700' },
});
