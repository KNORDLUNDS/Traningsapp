import Ionicons from '@expo/vector-icons/Ionicons';
import { Stack } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { kostColor, kostSoft, Segment } from '../../components/dietUi';
import { Button, Card, H2, Muted } from '../../components/ui';
import { FastLevel, fastProtocols, fastStages, getFastProtocol, levelColors, stageAt } from '../../data/fasting';
import {
  ActiveFast,
  deleteFast,
  endFast,
  fastHours,
  formatHms,
  formatHours,
  reachedGoal,
  startFast,
  useFastStore,
  useNow,
} from '../../lib/fastStore';
import { colors, fonts, formatDate } from '../../lib/theme';

const LEVELS: FastLevel[] = ['Nybörjare', 'Van', 'Erfaren', 'Extrem'];

export default function Fasta() {
  const { active, history } = useFastStore();

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Stack.Screen options={{ title: 'Fasta' }} />
      {active ? <Running fast={active} /> : <Picker />}

      <Text style={styles.section}>Vad händer i kroppen?</Text>
      <Card>
        {fastStages.map((s, i) => (
          <View key={s.hour} style={[styles.stage, i === 0 && { borderTopWidth: 0, paddingTop: 0 }]}>
            <Text style={styles.stageHour}>{s.hour} h</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.stageTitle}>{s.title}</Text>
              <Muted>{s.text}</Muted>
            </View>
          </View>
        ))}
      </Card>

      {history.length > 0 && <History />}

      <View style={styles.notice}>
        <Ionicons name="medkit-outline" size={20} color={kostColor} />
        <Text style={styles.noticeText}>
          Fasta inte om du är gravid eller ammar, är under 18, har diabetes, tar mediciner som påverkar blodsockret
          eller har eller har haft en ätstörning. Drick vatten, kaffe eller te utan socker under fastan.
        </Text>
      </View>
    </ScrollView>
  );
}

function Running({ fast }: { fast: ActiveFast }) {
  const now = useNow();
  const protocol = getFastProtocol(fast.protocolId);
  const h = fastHours(fast, now);
  const pct = Math.min(1, h / fast.targetHours);
  const done = h >= fast.targetHours;
  const end = new Date(new Date(fast.startedAt).getTime() + fast.targetHours * 3600000);
  const { current, next } = stageAt(h);
  const marks = fastStages.filter((s) => s.hour > 0 && s.hour < fast.targetHours);

  return (
    <>
      <Card style={{ ...styles.timerCard, ...(done ? { borderColor: kostColor } : null) }}>
        <Muted>
          {protocol?.name ?? `${fast.targetHours} h`} · startade {clock(new Date(fast.startedAt))}
        </Muted>
        <Text style={[styles.timer, done && { color: kostColor }]}>{formatHms(h)}</Text>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${pct * 100}%` }]} />
          {marks.map((m) => (
            <View key={m.hour} style={[styles.mark, { left: `${(m.hour / fast.targetHours) * 100}%` }]} />
          ))}
        </View>
        <View style={styles.timerRow}>
          <Text style={styles.timerSub}>
            {done ? `Målet nått! +${formatHours(h - fast.targetHours)}` : `${formatHours(fast.targetHours - h)} kvar`}
          </Text>
          <Text style={styles.timerSub}>
            Mål {fast.targetHours} h · {dayClock(end)}
          </Text>
        </View>
      </Card>

      <Card style={styles.stageNow}>
        <Muted>Just nu</Muted>
        <H2>{current.title}</H2>
        <Text style={styles.body}>{current.text}</Text>
        {next && next.hour <= Math.max(fast.targetHours, h) && (
          <Text style={styles.next}>
            Nästa: {next.title.toLowerCase()} om {formatHours(next.hour - h)}
          </Text>
        )}
      </Card>

      {protocol?.warning && <Warning text={protocol.warning} />}

      <Button title={done ? 'Avsluta fastan' : 'Bryt fastan'} variant={done ? 'primary' : 'secondary'} onPress={() => endFast()} />
    </>
  );
}

function Picker() {
  const [picked, setPicked] = useState('16-8');
  const [ago, setAgo] = useState(0);
  const protocol = getFastProtocol(picked)!;

  return (
    <>
      <Muted>Välj hur länge du vill fasta. Timern räknar och visar vad som händer i kroppen under tiden.</Muted>
      {LEVELS.map((level) => (
        <View key={level} style={{ gap: 8 }}>
          <Text style={styles.section}>{level}</Text>
          <View style={styles.grid}>
            {fastProtocols
              .filter((p) => p.level === level)
              .map((p) => {
                const on = p.id === picked;
                return (
                  <Pressable
                    key={p.id}
                    onPress={() => setPicked(p.id)}
                    style={[styles.chip, on && { borderColor: levelColors[level], backgroundColor: colors.cardAlt }]}
                  >
                    <Text style={[styles.chipName, on && { color: levelColors[level] }]}>{p.name}</Text>
                    <Text style={styles.chipSub} numberOfLines={1}>
                      {p.tagline}
                    </Text>
                  </Pressable>
                );
              })}
          </View>
        </View>
      ))}

      <Card style={{ gap: 8 }}>
        <View style={styles.pickedHead}>
          <Text style={styles.pickedName}>{protocol.name}</Text>
          <View style={[styles.badge, { borderColor: levelColors[protocol.level] }]}>
            <Text style={[styles.badgeText, { color: levelColors[protocol.level] }]}>{protocol.level.toUpperCase()}</Text>
          </View>
        </View>
        <Text style={styles.body}>{protocol.about}</Text>
        <Muted>Fasta i {protocol.hours} timmar.</Muted>
      </Card>

      {protocol.warning && <Warning text={protocol.warning} />}

      <Text style={styles.section}>När åt du senast?</Text>
      <Segment
        options={[
          { value: 0, label: 'Nyss' },
          { value: 1, label: '1 h sedan' },
          { value: 2, label: '2 h sedan' },
          { value: 3, label: '3 h sedan' },
        ]}
        value={ago}
        onChange={setAgo}
      />
      <Button title={`Starta fastan · ${protocol.name}`} onPress={() => startFast(protocol.id, protocol.hours, ago)} />
    </>
  );
}

function History() {
  const { history } = useFastStore();
  const longest = Math.max(...history.map((f) => fastHours(f)));
  const goals = history.filter(reachedGoal).length;
  return (
    <>
      <Text style={styles.section}>Dina fastor</Text>
      <View style={styles.statsRow}>
        <Stat value={String(history.length)} label="fastor" />
        <Stat value={String(goals)} label="nådde målet" />
        <Stat value={`${Math.floor(longest)} h`} label="längsta" />
      </View>
      <Card>
        {history.slice(0, 10).map((f, i) => {
          const ok = reachedGoal(f);
          return (
            <View key={f.id} style={[styles.logRow, i === 0 && { borderTopWidth: 0, paddingTop: 0 }]}>
              <Ionicons name={ok ? 'checkmark-circle' : 'ellipse-outline'} size={22} color={ok ? kostColor : colors.muted} />
              <View style={{ flex: 1 }}>
                <Text style={styles.logTitle}>
                  {formatHours(fastHours(f))} <Text style={styles.logGoal}>av {f.targetHours} h</Text>
                </Text>
                <Muted>{formatDate(f.startedAt)}</Muted>
              </View>
              <Pressable hitSlop={10} onPress={() => deleteFast(f.id)}>
                <Ionicons name="trash-outline" size={18} color={colors.muted} />
              </Pressable>
            </View>
          );
        })}
      </Card>
    </>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statNum}>{value}</Text>
      <Muted>{label}</Muted>
    </View>
  );
}

function Warning({ text }: { text: string }) {
  return (
    <View style={styles.warning}>
      <Ionicons name="warning-outline" size={20} color={colors.danger} />
      <Text style={styles.noticeText}>{text}</Text>
    </View>
  );
}

function clock(d: Date): string {
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function dayClock(d: Date): string {
  const today = new Date();
  const days = Math.round(
    (new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() -
      new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()) /
      86400000,
  );
  const prefix = days === 0 ? 'klart' : days === 1 ? 'i morgon' : `${formatDate(d.toISOString())}`;
  return `${prefix} ${clock(d)}`;
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12, paddingBottom: 40 },
  body: { color: colors.text, fontSize: 15, lineHeight: 22 },
  section: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginTop: 8,
  },
  timerCard: { padding: 20, borderWidth: 1.5, borderColor: 'transparent' },
  timer: {
    color: colors.text,
    fontSize: 72,
    lineHeight: 78,
    fontFamily: fonts.displayHeavy,
    fontVariant: ['tabular-nums'],
    marginVertical: 6,
  },
  track: { height: 14, borderRadius: 7, backgroundColor: colors.cardAlt, overflow: 'hidden' },
  fill: { height: 14, borderRadius: 7, backgroundColor: kostColor },
  mark: { position: 'absolute', top: 3, width: 2, height: 8, marginLeft: -1, backgroundColor: colors.bg, opacity: 0.6 },
  timerRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10, gap: 8 },
  timerSub: { color: colors.muted, fontSize: 14, fontWeight: '600' },
  stageNow: { borderLeftWidth: 4, borderLeftColor: kostColor, gap: 4 },
  next: { color: kostColor, fontSize: 14, fontWeight: '700', marginTop: 6 },
  stage: { flexDirection: 'row', gap: 12, borderTopWidth: 1, borderTopColor: colors.border, paddingVertical: 10 },
  stageHour: { color: kostColor, fontSize: 20, fontFamily: fonts.display, width: 44 },
  stageTitle: { color: colors.text, fontSize: 16, fontWeight: '700', marginBottom: 2 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    width: '48.5%',
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  chipName: { color: colors.text, fontSize: 24, lineHeight: 28, fontFamily: fonts.displayHeavy },
  chipSub: { color: colors.muted, fontSize: 13 },
  pickedHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pickedName: { color: colors.text, fontSize: 30, lineHeight: 32, fontFamily: fonts.displayHeavy, textTransform: 'uppercase' },
  badge: { borderWidth: 1.5, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 },
  badgeText: { fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  warning: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: '#1f1416',
    borderWidth: 1,
    borderColor: '#5a2323',
    borderRadius: 16,
    padding: 14,
    alignItems: 'flex-start',
  },
  notice: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: kostSoft,
    borderRadius: 16,
    padding: 14,
    alignItems: 'flex-start',
    marginTop: 8,
  },
  noticeText: { color: colors.text, fontSize: 14, lineHeight: 20, flex: 1 },
  statsRow: { flexDirection: 'row', gap: 8 },
  stat: { flex: 1, backgroundColor: colors.card, borderRadius: 16, padding: 12, alignItems: 'center' },
  statNum: { color: colors.text, fontSize: 28, lineHeight: 32, fontFamily: fonts.display },
  logRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingVertical: 10,
  },
  logTitle: { color: colors.text, fontSize: 16, fontWeight: '700' },
  logGoal: { color: colors.muted, fontWeight: '400' },
});
