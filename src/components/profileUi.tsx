import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Profile, ProfileCard, ProfileSummary, SPORTS } from '../lib/profileTypes';
import { run as runColors } from '../lib/runTheme';
import { colors, formatDate } from '../lib/theme';
import { Avatar } from './forumUi';

export function VisibilityBadge({ isPublic }: { isPublic: boolean }) {
  return (
    <View style={[styles.badge, { backgroundColor: (isPublic ? colors.success : colors.muted) + '26' }]}>
      <Text style={[styles.badgeText, { color: isPublic ? colors.success : colors.muted }]}>
        {isPublic ? '🌍 Offentlig' : '🔒 Privat'}
      </Text>
    </View>
  );
}

export function SportChips({ sports }: { sports: string[] }) {
  const list = SPORTS.filter((s) => sports.includes(s.id));
  if (list.length === 0) return null;
  return (
    <View style={styles.chips}>
      {list.map((s) => (
        <Text key={s.id} style={styles.chip}>
          {s.icon} {s.name}
        </Text>
      ))}
    </View>
  );
}

/** Överdelen av en profil: bild, namn, följare, om mig och mål. */
export function ProfileHeader({
  profile,
  counts,
  onCounts,
}: {
  profile: Profile;
  counts: { followers: number; following: number } | null;
  onCounts?: (typ: 'foljare' | 'foljer') => void;
}) {
  return (
    <View style={styles.header}>
      <View style={styles.headerTop}>
        <Avatar name={profile.name} size={72} />
        <View style={{ flex: 1, gap: 6 }}>
          <Text style={styles.name}>{profile.name}</Text>
          <VisibilityBadge isPublic={profile.isPublic} />
        </View>
      </View>
      {counts && (
        <View style={styles.counts}>
          <Pressable onPress={() => onCounts?.('foljare')} disabled={!onCounts}>
            <Text style={styles.count}>
              {counts.followers} <Text style={styles.countLabel}>följare</Text>
            </Text>
          </Pressable>
          <Pressable onPress={() => onCounts?.('foljer')} disabled={!onCounts}>
            <Text style={styles.count}>
              {counts.following} <Text style={styles.countLabel}>följer</Text>
            </Text>
          </Pressable>
        </View>
      )}
      {profile.bio.length > 0 && <Text style={styles.bio}>{profile.bio}</Text>}
      {profile.goal.length > 0 && (
        <View style={styles.goal}>
          <Text style={styles.goalLabel}>🎯 MÅL JUST NU</Text>
          <Text style={styles.goalText}>{profile.goal}</Text>
        </View>
      )}
      <SportChips sports={profile.sports} />
    </View>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

/** Sammanfattningen av träningen: siffror, rekord och senaste passen. */
export function SummaryView({ summary }: { summary: ProfileSummary }) {
  const km = String(summary.runKm).replace('.', ',');
  return (
    <View style={{ gap: 12 }}>
      <View style={styles.statGrid}>
        <Stat value={String(summary.strengthSessions)} label="styrkepass" />
        <Stat value={String(summary.runs)} label="löprundor" />
        <Stat value={km} label="km löpning" />
        <Stat value={String(summary.strengthSessions + summary.runs)} label="pass totalt" />
        <Stat value={String(summary.last30Days)} label="pass 30 dagar" />
        <Stat value={String(summary.weekStreak)} label={summary.weekStreak === 1 ? 'vecka i rad' : 'veckor i rad'} />
      </View>
      {summary.activeSplit && (
        <Text style={styles.splitLine}>
          Kör just nu: <Text style={{ color: colors.text, fontWeight: '600' }}>{summary.activeSplit}</Text>
        </Text>
      )}

      {(summary.topLifts.length > 0 || summary.runRecords.length > 0) && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Personliga rekord</Text>
          {summary.topLifts.map((l) => (
            <View key={l.name} style={styles.recRow}>
              <Text style={styles.recLabel}>🏋️ {l.name}</Text>
              <Text style={styles.recValue}>{l.value}</Text>
            </View>
          ))}
          {summary.topLifts.length > 0 && <Text style={styles.small}>Styrka visas som uppskattat max (1RM).</Text>}
          {summary.runRecords.map((r) => (
            <View key={r.label} style={styles.recRow}>
              <Text style={styles.recLabel}>🏃 {r.label}</Text>
              <Text style={[styles.recValue, { color: runColors.accent }]}>{r.value}</Text>
            </View>
          ))}
        </View>
      )}

      {summary.recent.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Senaste träningen</Text>
          {summary.recent.map((r, i) => (
            <View key={i} style={styles.recent}>
              <View style={[styles.dot, { backgroundColor: r.kind === 'lopning' ? runColors.accent : colors.accent }]} />
              <View style={{ flex: 1 }}>
                <Text style={styles.recentTitle}>{r.title}</Text>
                <Text style={styles.small}>
                  {formatDate(r.date)} · {r.detail}
                </Text>
              </View>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

/** En rad i listor över personer. */
export function PersonRow({ card, right }: { card: ProfileCard; right?: React.ReactNode }) {
  return (
    <Pressable style={styles.person} onPress={() => router.push(`/profil/${card.id}`)}>
      <Avatar name={card.name} size={44} />
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={styles.personName}>{card.name}</Text>
        <Text style={styles.small} numberOfLines={2}>
          {card.followers} följare
          {card.sports.length > 0 ? ` · ${SPORTS.filter((s) => card.sports.includes(s.id)).map((s) => s.icon).join(' ')}` : ''}
          {card.bio ? ` · ${card.bio}` : ''}
        </Text>
      </View>
      {right}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: { gap: 12 },
  headerTop: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  name: { color: colors.text, fontSize: 24, fontWeight: '700' },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  badgeText: { fontSize: 13, fontWeight: '600' },
  counts: { flexDirection: 'row', gap: 20 },
  count: { color: colors.text, fontSize: 16, fontWeight: '700' },
  countLabel: { color: colors.muted, fontWeight: '400' },
  bio: { color: colors.text, fontSize: 15, lineHeight: 22 },
  goal: { backgroundColor: colors.cardAlt, borderRadius: 12, padding: 12, gap: 4 },
  goalLabel: { color: colors.accent, fontSize: 12, fontWeight: '700', letterSpacing: 0.5 },
  goalText: { color: colors.text, fontSize: 16, fontWeight: '600' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    color: colors.text,
    backgroundColor: colors.cardAlt,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    overflow: 'hidden',
    fontSize: 13,
  },
  statGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  stat: {
    flexBasis: '31%',
    flexGrow: 1,
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  statValue: { color: colors.text, fontSize: 20, fontWeight: '700', textAlign: 'center' },
  statLabel: { color: colors.muted, fontSize: 12, textAlign: 'center' },
  section: { backgroundColor: colors.card, borderRadius: 14, borderWidth: 1, borderColor: colors.border, padding: 14, gap: 8 },
  sectionTitle: { color: colors.text, fontSize: 17, fontWeight: '700' },
  recRow: { flexDirection: 'row', justifyContent: 'space-between' },
  recLabel: { color: colors.text, fontSize: 15 },
  recValue: { color: colors.accent, fontSize: 15, fontWeight: '700' },
  small: { color: colors.muted, fontSize: 12 },
  splitLine: { color: colors.muted, fontSize: 14 },
  recent: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 2 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  recentTitle: { color: colors.text, fontSize: 15, fontWeight: '600' },
  person: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
  },
  personName: { color: colors.text, fontSize: 16, fontWeight: '600' },
});

/** Följ/Sluta följa. Utan egen profil skickas man till att skapa en. */
export function FollowButton({
  following,
  hasProfile,
  busy,
  onPress,
}: {
  following: boolean;
  hasProfile: boolean;
  busy?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      disabled={busy}
      onPress={hasProfile ? onPress : () => router.push('/profil/redigera')}
      style={({ pressed }) => [
        followStyles.btn,
        following ? followStyles.following : followStyles.follow,
        { opacity: busy ? 0.5 : pressed ? 0.75 : 1 },
      ]}
    >
      <Text style={[followStyles.text, following && { color: colors.text }]}>{following ? 'Följer' : 'Följ'}</Text>
    </Pressable>
  );
}

const followStyles = StyleSheet.create({
  btn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 18, minWidth: 80, alignItems: 'center' },
  follow: { backgroundColor: colors.accent },
  following: { backgroundColor: colors.cardAlt, borderWidth: 1, borderColor: colors.border },
  text: { color: colors.accentText, fontWeight: '700', fontSize: 14 },
});
