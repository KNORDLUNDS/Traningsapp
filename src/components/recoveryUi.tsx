import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, Vibration, View } from 'react-native';
import { getRehabProgram } from '../data/recovery';
import { latestPain, logsFor, painColor, RehabLog, sessionsLast7Days, useRecoveryStore } from '../lib/recoveryStore';
import { colors, fonts } from '../lib/theme';
import { Muted } from './ui';

/** Recoverys egen, lugnare accentfärg. */
export const recoveryColor = '#0f9e8c';
export const recoverySoft = '#e0f5f2';

export const painScaleColors = { success: colors.success, danger: colors.danger, muted: colors.muted };

/** Smärtskala 0–10 som går att trycka på. */
export function PainPicker({ value, onChange }: { value: number | null; onChange: (v: number | null) => void }) {
  return (
    <View>
      <View style={styles.painRow}>
        {Array.from({ length: 11 }, (_, i) => {
          const on = value === i;
          const c = painColor(i, painScaleColors);
          return (
            <Pressable
              key={i}
              onPress={() => onChange(on ? null : i)}
              style={[styles.painDot, { borderColor: c }, on && { backgroundColor: c }]}
            >
              <Text style={[styles.painNum, on && { color: colors.accentText }]}>{i}</Text>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.painLabels}>
        <Muted>Ingen smärta</Muted>
        <Muted>Värsta tänkbara</Muted>
      </View>
    </View>
  );
}

/** Staplar med smärtan efter varje pass, äldst till vänster. */
export function PainTrend({ logs }: { logs: RehabLog[] }) {
  const points = logs
    .map((l) => l.painAfter ?? l.painBefore)
    .filter((p): p is number => p != null)
    .slice(0, 14)
    .reverse();
  if (points.length < 2) return null;
  return (
    <View style={styles.trend}>
      {points.map((p, i) => (
        <View key={i} style={styles.trendCol}>
          <View style={[styles.trendBar, { height: 6 + p * 7, backgroundColor: painColor(p, painScaleColors) }]} />
          <Text style={styles.trendNum}>{p}</Text>
        </View>
      ))}
    </View>
  );
}

/** Nedräkning för övningar med hålltid. Vibrerar när tiden är slut. */
export function HoldTimer({ seconds, onDone }: { seconds: number; onDone?: () => void }) {
  const [left, setLeft] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => () => stop(), []);

  function stop() {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
  }

  function start() {
    stop();
    const end = Date.now() + seconds * 1000;
    setLeft(seconds);
    timer.current = setInterval(() => {
      const s = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setLeft(s);
      if (s === 0) {
        stop();
        Vibration.vibrate([0, 300, 150, 300]);
        onDone?.();
      }
    }, 250);
  }

  const running = left != null && left > 0;
  return (
    <Pressable
      onPress={() => (running ? (stop(), setLeft(null)) : start())}
      style={({ pressed }) => [styles.timer, running && styles.timerOn, pressed && { opacity: 0.8 }]}
    >
      <Ionicons name={running ? 'stop' : 'timer-outline'} size={16} color={running ? colors.accentText : recoveryColor} />
      <Text style={[styles.timerText, running && { color: colors.accentText }]}>
        {running ? `${left} s` : left === 0 ? 'Klart! Igen' : `${seconds} s`}
      </Text>
    </Pressable>
  );
}

/** Kort på startsidan: visas bara när ett rehabprogram är igång. */
export function RecoveryHomeTile() {
  const { active, logs } = useRecoveryStore();
  const current = Object.values(active).sort((a, b) => b.startedAt.localeCompare(a.startedAt))[0];
  const program = getRehabProgram(current?.programId);
  if (!current || !program) return null;
  const mine = logsFor(logs, program.id);
  const pain = latestPain(mine);
  const week = sessionsLast7Days(mine);
  return (
    <Pressable
      style={({ pressed }) => [styles.tile, pressed && { opacity: 0.85 }]}
      onPress={() => router.push({ pathname: '/recovery/[id]', params: { id: program.id } })}
    >
      <View style={{ flex: 1 }}>
        <Muted>Recovery</Muted>
        <Text style={styles.tileName}>{program.name}</Text>
        <Text style={styles.tileSub}>
          Fas {current.phase + 1}: {program.phases[current.phase]?.name} · {week} pass senaste veckan
        </Text>
      </View>
      {pain != null ? (
        <View style={{ alignItems: 'center' }}>
          <Text style={[styles.tilePain, { color: painColor(pain, painScaleColors) }]}>{pain}</Text>
          <Muted>smärta</Muted>
        </View>
      ) : (
        <Ionicons name="chevron-forward" size={24} color={recoveryColor} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  painRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 3 },
  painDot: {
    flex: 1,
    aspectRatio: 1,
    maxWidth: 34,
    borderRadius: 17,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  painNum: { color: colors.text, fontWeight: '700', fontSize: 13 },
  painLabels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  trend: { flexDirection: 'row', alignItems: 'flex-end', gap: 6, height: 100 },
  trendCol: { flex: 1, alignItems: 'center', maxWidth: 24 },
  trendBar: { width: '100%', borderRadius: 4 },
  trendNum: { color: colors.muted, fontSize: 11, marginTop: 4 },
  timer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    borderWidth: 1.5,
    borderColor: recoveryColor,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginTop: 8,
  },
  timerOn: { backgroundColor: recoveryColor },
  timerText: { color: recoveryColor, fontWeight: '700', fontSize: 14 },
  tile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.card,
    borderRadius: 22,
    padding: 18,
    borderLeftWidth: 4,
    borderLeftColor: recoveryColor,
  },
  tileName: { color: colors.text, fontSize: 22, lineHeight: 24, fontFamily: fonts.displayHeavy, letterSpacing: -0.5 },
  tileSub: { color: colors.muted, fontSize: 14, marginTop: 2 },
  tilePain: { fontSize: 27, lineHeight: 30, fontFamily: fonts.display, letterSpacing: -0.5 },
});
