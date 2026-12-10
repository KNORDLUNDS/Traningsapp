import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { ComponentProps } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FastTile, KostHomeTile } from '../../components/dietUi';
import { PremiumCard } from '../../components/premiumUi';
import { RecoveryHomeTile } from '../../components/recoveryUi';
import { BigNumber, Button, Card, H1, Muted } from '../../components/ui';
import { Challenge, challenges } from '../../data/challenges';
import { exerciseName } from '../../data/exercises';
import { daysLabel, goalHeadline, mainGoal } from '../../data/goals';
import { isFreeInArea } from '../../data/premium';
import { getSplit } from '../../data/splits';
import { buildDoors, summarize } from '../../lib/advent';
import { useChallengeStore } from '../../lib/challengeStore';
import { useGoals } from '../../lib/goals';
import { formatClock, formatKm, formatPace, paceOf } from '../../lib/geo';
import { runsThisWeek, useRunStore } from '../../lib/runStore';
import { usePremium } from '../../lib/premium';
import { useTracker } from '../../lib/runTracker';
import { nextDayIndex, useStore } from '../../lib/store';
import { colors, fonts, heroGradient } from '../../lib/theme';

const DAY_NAMES = ['söndag', 'måndag', 'tisdag', 'onsdag', 'torsdag', 'fredag', 'lördag'];
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'maj', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];

export default function Home() {
  const insets = useSafeAreaInsets();
  const { ready, sessions, activeSplitId } = useStore();
  const premium = usePremium();

  if (!ready) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  const now = new Date();
  const split = getSplit(activeSplitId ?? undefined);

  return (
    <ScrollView contentContainerStyle={[styles.container, { paddingTop: insets.top + 12 }]}>
      <View style={styles.brand}>
        <Image source={require('../../../assets/logo-mark.png')} style={styles.logo} />
        <View style={{ flex: 1 }}>
          <Text style={styles.brandName}>NORDLUND</Text>
          <Text style={styles.brandSub}>ATHLETICS</Text>
        </View>
        <IconButton icon="chatbubbles-outline" label="Forum" onPress={() => router.push('/forum')} />
        <IconButton icon="person-circle-outline" label="Min träning" onPress={() => router.push('/profil')} />
      </View>

      <View>
        <Muted>
          {cap(DAY_NAMES[now.getDay()])} {now.getDate()} {MONTHS[now.getMonth()]}
        </Muted>
        <Text style={styles.greeting}>{greeting(now)}</Text>
      </View>

      {split ? (
        <NextWorkoutHero splitId={split.id} />
      ) : (
        <Card>
          <H1>Välkommen!</H1>
          <View style={{ height: 8 }} />
          <Muted>Börja med att välja ett träningsupplägg (split). Du kan byta när du vill.</Muted>
          <View style={{ height: 16 }} />
          <Button title="Välj split" onPress={() => router.push('/splits')} />
        </Card>
      )}

      <GoalsCard />

      <View style={styles.row}>
        <WeekTile />
        <RunTile />
      </View>

      <ChallengeTile />

      {premium.ready && !premium.active && <PremiumCard />}

      <View style={styles.row}>
        <LinkTile icon="chatbubbles" title="Forum" sub="Diskutera och dela pass" onPress={() => router.push('/forum')} />
        <LinkTile icon="person" title="Min träning" sub="Profil och följare" onPress={() => router.push('/profil')} />
      </View>

      <FastTile compact />

      <KostHomeTile />

      <RecoveryHomeTile />

      {sessions.length === 0 && (
        <Muted>Tips: styrka, löpning, utmaningar, kost och recovery har egna flikar längst ner.</Muted>
      )}
    </ScrollView>
  );
}

type IconName = ComponentProps<typeof Ionicons>['name'];

function IconButton({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      style={({ pressed }) => [styles.iconButton, pressed && { opacity: 0.7 }]}
    >
      <Ionicons name={icon} size={24} color={colors.text} />
    </Pressable>
  );
}

function LinkTile({ icon, title, sub, onPress }: { icon: IconName; title: string; sub: string; onPress: () => void }) {
  return (
    <Pressable style={({ pressed }) => [styles.tile, pressed && { opacity: 0.85 }]} onPress={onPress}>
      <Ionicons name={icon} size={22} color={colors.accent} />
      <Text style={styles.linkTitle}>{title}</Text>
      <Text style={styles.tileSub}>{sub}</Text>
    </Pressable>
  );
}

/** Mitt mål: svaren från frågorna efter att kontot skapades. Går att ändra här. */
function GoalsCard() {
  const { goals } = useGoals();
  if (!goals) {
    return (
      <Pressable style={({ pressed }) => [styles.challenge, pressed && { opacity: 0.85 }]} onPress={() => router.push('/mal')}>
        <View style={{ flex: 1 }}>
          <Muted>Mitt mål</Muted>
          <Text style={styles.goalTitle}>Vad vill du uppnå?</Text>
          <Text style={styles.tileSub}>Svara på några frågor så föreslår appen ett upplägg.</Text>
        </View>
        <Ionicons name="chevron-forward" size={24} color={colors.accent} />
      </Pressable>
    );
  }
  const g = mainGoal(goals.main);
  return (
    <Pressable style={({ pressed }) => [styles.challenge, pressed && { opacity: 0.85 }]} onPress={() => router.push('/mal')}>
      <Text style={{ fontSize: 28 }}>{g.icon}</Text>
      <View style={{ flex: 1 }}>
        <Muted>Mitt mål</Muted>
        <Text style={styles.goalTitle}>{goalHeadline(goals)}</Text>
        <Text style={styles.tileSub}>
          {daysLabel(goals.daysPerWeek)} pass i veckan · {goals.minutesPerSession} min
        </Text>
      </View>
      <Text style={styles.tileLink}>Ändra</Text>
    </Pressable>
  );
}

function NextWorkoutHero({ splitId }: { splitId: string }) {
  const { sessions } = useStore();
  const split = getSplit(splitId)!;
  const dayIndex = nextDayIndex(sessions, split.id, split.days.length);
  const day = split.days[dayIndex];
  const shown = day.exercises.slice(0, 3);
  const rest = day.exercises.length - shown.length;

  return (
    <LinearGradient colors={heroGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
      <Text style={styles.heroKicker}>{split.name} · nästa pass</Text>
      <Text style={styles.heroTitle}>{day.name}</Text>
      {shown.map((e) => (
        <Text key={e.exerciseId} style={styles.heroLine}>
          <Text style={{ fontWeight: '700' }}>{exerciseName(e.exerciseId)}</Text> {e.sets} × {e.reps}
        </Text>
      ))}
      {rest > 0 && <Text style={styles.heroLine}>+{rest} övningar till</Text>}
      <Pressable
        onPress={() => router.push({ pathname: '/pass', params: { splitId: split.id, dayIndex: String(dayIndex) } })}
        style={({ pressed }) => [styles.heroButton, pressed && { opacity: 0.85 }]}
      >
        <Text style={styles.heroButtonText}>Starta pass</Text>
      </Pressable>
    </LinearGradient>
  );
}

/** Pass i veckan, med en stapel per veckodag (styrka och löpning). */
function WeekTile() {
  const { sessions } = useStore();
  const { runs } = useRunStore();
  const monday = startOfWeek();
  const days = Array.from({ length: 7 }, () => 0);
  const add = (iso: string) => {
    const d = new Date(iso);
    if (d < monday) return;
    const i = Math.floor((d.getTime() - monday.getTime()) / 86400000);
    if (i >= 0 && i < 7) days[i]++;
  };
  sessions.forEach((s) => add(s.finishedAt));
  runs.forEach((r) => add(r.startedAt));
  const total = days.reduce((a, b) => a + b, 0);
  const today = (new Date().getDay() + 6) % 7;

  return (
    <Pressable style={({ pressed }) => [styles.tile, pressed && { opacity: 0.85 }]} onPress={() => router.push('/styrka')}>
      <Muted>Pass i veckan</Muted>
      <BigNumber value={total} />
      <View style={styles.bars}>
        {days.map((n, i) => (
          <View key={i} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
            <View
              style={[
                styles.bar,
                { height: n > 0 ? 18 + Math.min(n, 2) * 6 : 6, backgroundColor: n > 0 ? colors.accent : colors.cardAlt },
              ]}
            />
            <Text style={[styles.barLabel, i === today && { color: colors.text }]}>{'MTOTFLS'[i]}</Text>
          </View>
        ))}
      </View>
    </Pressable>
  );
}

function RunTile() {
  const { runs } = useRunStore();
  const tracker = useTracker();
  const week = runsThisWeek(runs);
  const meters = week.reduce((s, r) => s + r.distance, 0);
  const secs = week.reduce((s, r) => s + r.movingTime, 0);
  const pace = paceOf(meters, secs);
  const active = tracker.status !== 'idle';

  return (
    <Pressable
      style={({ pressed }) => [styles.tile, pressed && { opacity: 0.85 }]}
      onPress={() => router.push(active ? '/lopning/aktiv' : '/lopning')}
    >
      <Muted>{active ? 'Löptur pågår' : 'Löpning i veckan'}</Muted>
      {active ? (
        <BigNumber value={formatKm(tracker.distance, 1)} unit="km" color={colors.accent} />
      ) : (
        <BigNumber value={formatKm(meters, 1)} unit="km" />
      )}
      <Text style={styles.tileSub}>
        {active ? formatClock(tracker.movingSeconds) : pace ? `${formatPace(pace)} /km snitt` : `${week.length} rundor`}
      </Text>
      <Text style={styles.tileLink}>{active ? 'Visa löptur ›' : 'Starta löptur ›'}</Text>
    </Pressable>
  );
}

function ChallengeTile() {
  const { progress } = useChallengeStore();
  const premium = usePremium();
  // Utan Premium visas bara de utmaningar som är gratis (t.ex. Julkalendern).
  const available = premium.active ? challenges : challenges.filter((x) => isFreeInArea('utmaningar', x.id));
  // Visa den utmaning du senast startade, annars den första.
  const started = Object.values(progress).sort((a, b) => b.startedAt.localeCompare(a.startedAt));
  const c = started.map((p) => available.find((x) => x.id === p.challengeId)).find(Boolean) ?? available[0];
  if (!c) return null;
  if (c.advent) return <AdventTile c={c} />;
  const total = c.program.reduce((s, w) => s + w.workouts.length, 0);
  const p = progress[c.id];
  const done = p ? Object.keys(p.done).length : 0;
  const pct = total ? Math.round((done / total) * 100) : 0;

  return (
    <Pressable
      style={({ pressed }) => [styles.challenge, pressed && { opacity: 0.85 }]}
      onPress={() => router.push({ pathname: '/utmaningar/[id]', params: { id: c.id } })}
    >
      <View style={{ flex: 1 }}>
        <Muted>Utmaning</Muted>
        <Text style={styles.challengeName}>{c.name}</Text>
        <Text style={styles.tileSub}>{p ? `${done} av ${total} pass klara` : 'Gör testet och se var du står'}</Text>
      </View>
      {p ? (
        <BigNumber value={`${pct}%`} color={colors.accent} />
      ) : (
        <Ionicons name="chevron-forward" size={24} color={colors.accent} />
      )}
    </Pressable>
  );
}

function AdventTile({ c }: { c: Challenge }) {
  const { progress } = useChallengeStore();
  const { runs } = useRunStore();
  const now = new Date();
  const sum = summarize(c, buildDoors(c, runs, progress[c.id]?.done ?? {}, now), now);
  const t = sum.today;
  const line = t
    ? t.state === 'done'
      ? `Lucka ${t.day} klar! ${sum.doneCount} av ${c.advent!.days} luckor`
      : `Lucka ${t.day}: spring ${t.day} km idag`
    : sum.over
      ? `${sum.doneCount} av ${c.advent!.days} luckor, ${sum.kmDone} km`
      : `Startar om ${sum.daysUntilStart} dagar`;
  return (
    <Pressable
      style={({ pressed }) => [styles.challenge, pressed && { opacity: 0.85 }]}
      onPress={() => router.push({ pathname: '/utmaningar/[id]', params: { id: c.id } })}
    >
      <View style={{ flex: 1 }}>
        <Muted>Utmaning</Muted>
        <Text style={styles.challengeName}>{c.name}</Text>
        <Text style={styles.tileSub}>{line}</Text>
      </View>
      <BigNumber value={sum.kmDone} unit="km" color={colors.accent} />
    </Pressable>
  );
}

function greeting(d: Date): string {
  const h = d.getHours();
  if (h < 5) return 'God natt';
  if (h < 10) return 'God morgon';
  if (h < 17) return 'Hej';
  return 'God kväll';
}

function cap(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function startOfWeek(): Date {
  const monday = new Date();
  monday.setHours(0, 0, 0, 0);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  return monday;
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
  container: { padding: 16, gap: 12, paddingBottom: 32 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 6 },
  logo: { width: 40, height: 40, borderRadius: 10 },
  iconButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center' },
  linkTitle: { color: colors.text, fontSize: 22, lineHeight: 26, fontFamily: fonts.displayHeavy, textTransform: 'uppercase', marginTop: 8 },
  goalTitle: { color: colors.text, fontSize: 22, lineHeight: 26, fontFamily: fonts.displayHeavy, textTransform: 'uppercase' },
  brandName: { color: colors.text, fontSize: 22, lineHeight: 22, fontFamily: fonts.displayHeavy },
  brandSub: { color: colors.accent, fontSize: 11, fontFamily: fonts.display, letterSpacing: 3.5 },
  greeting: { color: colors.text, fontSize: 36, lineHeight: 40, fontFamily: fonts.displayHeavy },
  hero: { borderRadius: 24, padding: 18 },
  heroKicker: { color: 'rgba(255,255,255,0.85)', fontSize: 13, fontWeight: '600' },
  heroTitle: {
    color: '#fff',
    fontSize: 56,
    lineHeight: 58,
    fontFamily: fonts.displayHeavy,
    textTransform: 'uppercase',
    marginTop: 2,
    marginBottom: 6,
  },
  heroLine: { color: '#fff', fontSize: 15, lineHeight: 24 },
  heroButton: { backgroundColor: '#fff', borderRadius: 14, paddingVertical: 15, alignItems: 'center', marginTop: 14 },
  heroButtonText: { color: colors.accentDeep, fontSize: 16, fontWeight: '800' },
  row: { flexDirection: 'row', gap: 12 },
  tile: { flex: 1, backgroundColor: colors.card, borderRadius: 20, padding: 14 },
  tileSub: { color: colors.muted, fontSize: 13, marginTop: 2 },
  tileLink: { color: colors.accent, fontSize: 14, fontWeight: '700', marginTop: 8 },
  bars: { flexDirection: 'row', alignItems: 'flex-end', gap: 4, marginTop: 8, height: 48 },
  bar: { width: '100%', borderRadius: 3 },
  barLabel: { color: colors.muted, fontSize: 10, fontWeight: '600' },
  challenge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.card,
    borderRadius: 20,
    padding: 16,
  },
  challengeName: {
    color: colors.text,
    fontSize: 24,
    lineHeight: 28,
    fontFamily: fonts.displayHeavy,
    textTransform: 'uppercase',
  },
});
