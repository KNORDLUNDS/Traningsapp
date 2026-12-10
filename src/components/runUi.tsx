import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { formatClock, formatKm, formatPace, paceOf } from '../lib/geo';
import { runsThisWeek, useRunStore } from '../lib/runStore';
import { useTracker } from '../lib/runTracker';
import { run as runColors } from '../lib/runTheme';
import { Run } from '../lib/runTypes';
import { colors, fonts, formatDate } from '../lib/theme';
import { RouteShape } from './RouteShape';
import { Card, H2, Muted } from './ui';

/** Knapp i löpdelens färger. */
export function RunButton({
  title,
  onPress,
  variant = 'primary',
  disabled,
  big,
}: {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'success';
  disabled?: boolean;
  big?: boolean;
}) {
  const bg =
    variant === 'primary'
      ? runColors.accent
      : variant === 'danger'
        ? colors.danger
        : variant === 'success'
          ? colors.success
          : colors.cardAlt;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        big && styles.buttonBig,
        { backgroundColor: bg, opacity: disabled ? 0.4 : pressed ? 0.75 : 1 },
      ]}
    >
      <Text style={[styles.buttonText, big && { fontSize: 18 }]}>{title}</Text>
    </Pressable>
  );
}

/** Stort värde med etikett under. */
export function Stat({ value, label, big, unit }: { value: string; label: string; big?: boolean; unit?: string }) {
  return (
    <View style={styles.stat}>
      <Text style={[styles.statValue, big && styles.statValueBig]}>
        {value}
        {unit ? <Text style={styles.statUnit}> {unit}</Text> : null}
      </Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

/** En rad i listan över löprundor. */
export function RunRow({ item }: { item: Run }) {
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/lopning/runda/[id]', params: { id: item.id } })}
      style={({ pressed }) => [styles.row, pressed && { opacity: 0.8 }]}
    >
      <RouteShape route={item.route} style={styles.thumb} stroke={2} maxPoints={60} />
      <View style={{ flex: 1 }}>
        <Text style={styles.rowTitle}>{item.workoutName}</Text>
        <Muted>{formatDate(item.startedAt)}</Muted>
      </View>
      <View style={{ alignItems: 'flex-end' }}>
        <Text style={styles.rowValue}>{formatKm(item.distance)} km</Text>
        <Muted>
          {formatClock(item.movingTime)} · {formatPace(paceOf(item.distance, item.movingTime))} /km
        </Muted>
      </View>
    </Pressable>
  );
}

/** Kort för startsidan. */
export function RunHomeCard() {
  const { runs } = useRunStore();
  const tracker = useTracker();
  const week = runsThisWeek(runs);
  const km = week.reduce((s, r) => s + r.distance, 0);
  const active = tracker.status !== 'idle';

  return (
    <Card>
      <View style={styles.homeHead}>
        <View style={{ flex: 1 }}>
          <Muted>Löpning</Muted>
          <H2>
            {formatKm(km, 1)} km denna vecka · {week.length} {week.length === 1 ? 'runda' : 'rundor'}
          </H2>
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>GPS</Text>
        </View>
      </View>
      <View style={{ height: 12 }} />
      {active ? (
        <RunButton title="Tillbaka till pågående löptur" onPress={() => router.push('/lopning/aktiv')} />
      ) : (
        <RunButton title="Gå till löpning" onPress={() => router.push('/lopning')} />
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  button: { paddingVertical: 14, paddingHorizontal: 18, borderRadius: 12, alignItems: 'center' },
  buttonBig: { paddingVertical: 20, borderRadius: 16 },
  buttonText: { color: '#ffffff', fontSize: 16, fontWeight: '700' },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { color: colors.text, fontSize: 26, lineHeight: 29, fontFamily: fonts.display, letterSpacing: -0.5, fontVariant: ['tabular-nums'] },
  statValueBig: { fontSize: 61, lineHeight: 64, fontFamily: fonts.displayHeavy, letterSpacing: -0.5 },
  statUnit: { fontSize: 14, color: colors.muted, fontFamily: fonts.display },
  statLabel: { color: colors.muted, fontSize: 13, marginTop: 2 },
  row: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  thumb: { width: 52, height: 52, borderRadius: 10, backgroundColor: colors.cardAlt },
  rowTitle: { color: colors.text, fontSize: 16, fontWeight: '600' },
  rowValue: { color: colors.text, fontSize: 15, fontWeight: '600' },
  homeHead: { flexDirection: 'row', alignItems: 'center' },
  badge: { backgroundColor: runColors.accentSoft, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  badgeText: { color: runColors.accent, fontWeight: '700', fontSize: 12 },
});
