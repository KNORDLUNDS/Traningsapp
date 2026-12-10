import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { LIMITS, REPORT_REASONS, ReportReason, loadForumName, saveForumName } from '../lib/forumApi';
import { Forum, ForumPost, SharedWorkout } from '../lib/forumTypes';
import { run as runColors } from '../lib/runTheme';
import { colors, formatDate } from '../lib/theme';

/** "nyss", "5 min sedan", "3 h sedan", "igår", annars datum. */
export function timeAgo(iso: string): string {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return 'nyss';
  if (diff < 3600) return `${Math.floor(diff / 60)} min sedan`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} h sedan`;
  if (diff < 2 * 86400) return 'igår';
  return formatDate(iso);
}

export function ForumIcon({ forum, size = 44 }: { forum: Forum; size?: number }) {
  return (
    <View style={[styles.icon, { width: size, height: size, borderRadius: size / 3, backgroundColor: forum.color + '26' }]}>
      <Text style={{ fontSize: size * 0.5 }}>{forum.icon}</Text>
    </View>
  );
}

export function Avatar({ name, size = 32 }: { name: string; size?: number }) {
  const letter = (name.replace(/^Exempel:\s*/, '').trim()[0] ?? '?').toUpperCase();
  // Samma namn får alltid samma färg
  const palette = ['#4f8cff', '#ff7a45', '#2fbf71', '#b07cff', '#ffb020', '#ff5c8a', '#3cc8c8'];
  const hash = [...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  return (
    <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2, backgroundColor: palette[hash % palette.length] }]}>
      <Text style={[styles.avatarText, { fontSize: size * 0.45 }]}>{letter}</Text>
    </View>
  );
}

/** Ett delat pass som kort i ett inlägg. */
export function WorkoutCard({ workout, onRemove }: { workout: SharedWorkout; onRemove?: () => void }) {
  const accent = workout.kind === 'lopning' ? runColors.accent : colors.accent;
  return (
    <View style={[styles.workout, { borderLeftColor: accent }]}>
      <View style={styles.workoutHead}>
        <Text style={[styles.workoutKind, { color: accent }]}>
          {workout.kind === 'lopning' ? 'LÖPPASS' : 'STYRKEPASS'} · {formatDate(workout.date)}
        </Text>
        {onRemove && (
          <Text style={styles.remove} onPress={onRemove}>
            Ta bort
          </Text>
        )}
      </View>
      <Text style={styles.workoutTitle}>{workout.title}</Text>
      <View style={styles.statRow}>
        {workout.stats.map((s) => (
          <View key={s.label}>
            <Text style={styles.statValue}>{s.value}</Text>
            <Text style={styles.statLabel}>{s.label}</Text>
          </View>
        ))}
      </View>
      {workout.lines.slice(0, 8).map((l, i) => (
        <Text key={i} style={styles.line}>
          {l}
        </Text>
      ))}
      {workout.lines.length > 8 && <Text style={styles.statLabel}>+ {workout.lines.length - 8} till</Text>}
    </View>
  );
}

/** Ett inlägg (tråd eller svar) med avsändare, text och eventuellt pass. */
export function PostView({
  post,
  first,
  onReport,
  onBlock,
}: {
  post: ForumPost;
  first?: boolean;
  /** Visas inte på egna inlägg. */
  onReport?: (reason: ReportReason) => void;
  onBlock?: () => void;
}) {
  const [menu, setMenu] = useState<'closed' | 'open' | 'report' | 'block'>('closed');
  const canModerate = Boolean(onReport || onBlock);
  return (
    <View style={[styles.post, first && styles.postFirst]}>
      <View style={styles.postHead}>
        <Avatar name={post.author} />
        <View style={{ flex: 1 }}>
          <Text style={styles.author}>{post.author}</Text>
          <Text style={styles.statLabel}>{timeAgo(post.createdAt)}</Text>
        </View>
        {canModerate && (
          <Pressable
            onPress={() => setMenu(menu === 'closed' ? 'open' : 'closed')}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Anmäl eller blockera"
          >
            <Text style={styles.more}>•••</Text>
          </Pressable>
        )}
      </View>
      {menu === 'open' && (
        <View style={styles.menu}>
          {onReport && <Chip label="Anmäl inlägget" onPress={() => setMenu('report')} />}
          {onBlock && <Chip label={`Blockera ${post.author}`} onPress={() => setMenu('block')} />}
        </View>
      )}
      {menu === 'report' && onReport && (
        <View style={{ gap: 8 }}>
          <Text style={styles.statLabel}>Varför anmäler du inlägget? Det döljs för dig direkt och granskas av oss.</Text>
          <View style={styles.menu}>
            {REPORT_REASONS.map((r) => (
              <Chip key={r.id} label={r.label} onPress={() => onReport(r.id)} />
            ))}
          </View>
        </View>
      )}
      {menu === 'block' && onBlock && (
        <View style={{ gap: 8 }}>
          <Text style={styles.statLabel}>Du slutar se trådar och svar från {post.author}. Hen får inte veta det.</Text>
          <View style={styles.menu}>
            <Chip label="Blockera" active onPress={onBlock} />
            <Chip label="Avbryt" onPress={() => setMenu('closed')} />
          </View>
        </View>
      )}
      {post.title && <Text style={styles.title}>{post.title}</Text>}
      {post.body.length > 0 && <Text style={styles.body}>{post.body}</Text>}
      {post.workout && <WorkoutCard workout={post.workout} />}
    </View>
  );
}

export function Chip({ label, active, onPress }: { label: string; active?: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, active && styles.chipActive]}>
      <Text style={[styles.chipText, active && { color: colors.accentText }]}>{label}</Text>
    </Pressable>
  );
}

/** Ditt visningsnamn i forumet, sparas i telefonen. */
export function useForumName() {
  const [name, setName] = useState('');
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    loadForumName().then((n) => {
      setName(n);
      setLoaded(true);
    });
  }, []);
  return { name, setName, loaded, save: () => saveForumName(name) };
}

export function Field({
  label,
  value,
  onChangeText,
  placeholder,
  multiline,
  maxLength,
}: {
  label?: string;
  value: string;
  onChangeText: (s: string) => void;
  placeholder?: string;
  multiline?: boolean;
  maxLength?: number;
}) {
  return (
    <View style={{ gap: 6 }}>
      {label && <Text style={styles.fieldLabel}>{label}</Text>}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        multiline={multiline}
        maxLength={maxLength}
        style={[styles.input, multiline && styles.inputMulti]}
      />
    </View>
  );
}

export { LIMITS };

const styles = StyleSheet.create({
  fieldLabel: { color: colors.muted, fontSize: 13, fontWeight: '600' },
  input: {
    backgroundColor: colors.cardAlt,
    color: colors.text,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  inputMulti: { minHeight: 120, textAlignVertical: 'top' },
  icon: { alignItems: 'center', justifyContent: 'center' },
  avatar: { alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#fff', fontWeight: '700' },
  workout: {
    backgroundColor: colors.cardAlt,
    borderRadius: 12,
    padding: 12,
    borderLeftWidth: 4,
    gap: 4,
    marginTop: 4,
  },
  workoutHead: { flexDirection: 'row', justifyContent: 'space-between' },
  workoutKind: { fontSize: 12, fontWeight: '700', letterSpacing: 0.5 },
  remove: { color: colors.danger, fontSize: 13, fontWeight: '600' },
  workoutTitle: { color: colors.text, fontSize: 17, fontWeight: '700' },
  statRow: { flexDirection: 'row', gap: 20, marginVertical: 6 },
  statValue: { color: colors.text, fontSize: 16, fontWeight: '700' },
  statLabel: { color: colors.muted, fontSize: 12 },
  line: { color: colors.text, fontSize: 14, paddingVertical: 1 },
  post: {
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 8,
  },
  postFirst: { borderColor: colors.accent + '66' },
  postHead: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  author: { color: colors.text, fontWeight: '600', fontSize: 15 },
  more: { color: colors.muted, fontSize: 16, fontWeight: '700', paddingHorizontal: 4 },
  menu: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  title: { color: colors.text, fontSize: 20, fontWeight: '700' },
  body: { color: colors.text, fontSize: 15, lineHeight: 22 },
  chip: { backgroundColor: colors.cardAlt, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20 },
  chipActive: { backgroundColor: colors.accent },
  chipText: { color: colors.text, fontSize: 14 },
});
