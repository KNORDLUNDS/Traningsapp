import { useKeepAwake } from 'expo-keep-awake';
import { router, Stack, useLocalSearchParams, usePreventRemove } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, Vibration, View } from 'react-native';
import { GradeBadge, gold, gradeColor } from '../../../components/challengeUi';
import { HealthNotice } from '../../../components/HealthNotice';
import { Button, Card, H1, H2, Muted } from '../../../components/ui';
import { Challenge, getChallenge, TestEvent } from '../../../data/challenges';
import {
  addAttempt,
  formatResult,
  formatTime,
  getChallengeState,
  gradeAttempt,
  gradeEvent,
  parseTime,
  setWorkoutDone,
  TestAttempt,
} from '../../../lib/challengeStore';
import { colors, fonts } from '../../../lib/theme';

type Step = { type: 'event'; event: TestEvent } | { type: 'rest'; seconds: number; next: TestEvent };
type Results = Record<string, number | null>;

export default function ChallengeTest() {
  const { id, workout } = useLocalSearchParams<{ id: string; workout?: string }>();
  const c = getChallenge(id);
  useKeepAwake();

  const steps = useMemo(() => (c ? buildSteps(c) : []), [c]);
  // -1 = intro, steps.length = sammanställning
  const [index, setIndex] = useState(-1);
  const [results, setResults] = useState<Results>({});
  const [saved, setSaved] = useState(false);

  const disablePrevention = usePreventRemove(index >= 0 && !saved, ({ repeat }) => {
    Alert.alert('Avbryta testet?', 'Resultaten sparas inte.', [
      { text: 'Fortsätt', style: 'cancel' },
      { text: 'Avbryt testet', style: 'destructive', onPress: () => repeat() },
    ]);
  });

  if (!c) return <Stack.Screen options={{ title: 'Test' }} />;

  const setResult = (eventId: string, v: number | null) => setResults((r) => ({ ...r, [eventId]: v }));
  const next = () => setIndex((i) => Math.min(steps.length, i + 1));

  const save = async () => {
    const attempt: TestAttempt = {
      id: String(Date.now()),
      challengeId: c.id,
      date: new Date().toISOString(),
      results: Object.fromEntries(c.events.map((e) => [e.id, results[e.id] ?? null])),
    };
    await addAttempt(attempt);
    // Bocka av testpasset i programmet: det som testet startades från, annars nästa pass om det är ett test.
    const target = workout ?? nextOpenTest(c, getChallengeState().progress[c.id]?.done);
    if (target) await setWorkoutDone(c.id, target, true);
    setSaved(true);
    disablePrevention();
    router.replace({ pathname: '/utmaningar/[id]/resultat/[attempt]', params: { id: c.id, attempt: attempt.id, nytt: '1' } });
  };

  const step = steps[index];
  const eventNo = (e: TestEvent) => c.events.indexOf(e) + 1;

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: `${c.testName}-test`, gestureEnabled: index < 0 }} />

      {index === -1 && (
        <>
          <H1>{c.testName}-testet</H1>
          <Muted>
            Appen guidar dig genom alla {c.events.length} moment i rätt ordning, med tidtagning och vila emellan. Du kan
            också fylla i resultat direkt om du redan har gjort testet.
          </Muted>
          <HealthNotice topic="utmaning" />
          {c.events.map((e, i) => (
            <Card key={e.id}>
              <Text style={styles.evTitle}>
                {i + 1}. {e.name}
              </Text>
              <Muted>{e.how}</Muted>
              <Text style={styles.limits}>
                Godkänt {formatResult(e, e.min)} · Elit {formatResult(e, e.elite)}
              </Text>
            </Card>
          ))}
          <Button title="Starta testet" onPress={() => setIndex(0)} />
          <Button title="Fyll i resultat direkt" variant="secondary" onPress={() => setIndex(steps.length)} />
        </>
      )}

      {step?.type === 'event' && (
        <EventStep
          key={step.event.id}
          event={step.event}
          no={eventNo(step.event)}
          total={c.events.length}
          value={results[step.event.id] ?? null}
          onChange={(v) => setResult(step.event.id, v)}
          onNext={next}
        />
      )}

      {step?.type === 'rest' && <RestStep key={`rest-${index}`} seconds={step.seconds} next={step.next} onDone={next} />}

      {index === steps.length && (
        <>
          <H1>Sammanställning</H1>
          <Muted>Kontrollera och rätta resultaten innan du sparar. Tid skrivs som min:sek.</Muted>
          {c.events.map((e) => (
            <Card key={e.id}>
              <View style={styles.sumRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.evTitle}>{e.name}</Text>
                  <Text style={styles.limits}>
                    Godkänt {formatResult(e, e.min)} · Elit {formatResult(e, e.elite)}
                  </Text>
                </View>
                <ResultInput
                  event={e}
                  value={results[e.id] ?? null}
                  onChange={(v) => setResult(e.id, v)}
                  color={gradeColor[gradeEvent(e, results[e.id])]}
                />
              </View>
            </Card>
          ))}
          <View style={{ alignItems: 'center', gap: 8, marginVertical: 8 }}>
            <GradeBadge grade={gradeAttempt(c, { id: '', challengeId: c.id, date: '', results })} />
          </View>
          <Button title="Spara resultat" onPress={save} />
        </>
      )}
    </ScrollView>
  );
}

function nextOpenTest(c: Challenge, done: Record<string, string> | undefined): string | undefined {
  if (!done) return undefined; // programmet är inte startat
  for (const week of c.program) {
    const w = week.workouts.find((x) => !done[x.id]);
    if (w) return w.kind === 'test' ? w.id : undefined;
  }
  return undefined;
}

function buildSteps(c: Challenge): Step[] {
  const out: Step[] = [];
  c.events.forEach((e, i) => {
    out.push({ type: 'event', event: e });
    const nextEvent = c.events[i + 1];
    if (nextEvent && e.restAfter) out.push({ type: 'rest', seconds: e.restAfter, next: nextEvent });
  });
  return out;
}

function useNow(active: boolean) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!active) return;
    const t = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(t);
  }, [active]);
  return now;
}

function EventStep({
  event,
  no,
  total,
  value,
  onChange,
  onNext,
}: {
  event: TestEvent;
  no: number;
  total: number;
  value: number | null;
  onChange: (v: number | null) => void;
  onNext: () => void;
}) {
  return (
    <>
      <Muted>
        Moment {no} av {total}
      </Muted>
      <H1>{event.name}</H1>
      <Muted>{event.how}</Muted>
      <Text style={styles.limits}>
        Godkänt {formatResult(event, event.min)} · Elit {formatResult(event, event.elite)}
      </Text>
      {event.kind === 'time' ? (
        <Stopwatch event={event} value={value} onChange={onChange} />
      ) : (
        <RepCounter event={event} value={value ?? 0} onChange={onChange} />
      )}
      <Button title="Nästa" onPress={onNext} disabled={event.kind === 'time' && value == null} />
    </>
  );
}

function Stopwatch({ event, value, onChange }: { event: TestEvent; value: number | null; onChange: (v: number | null) => void }) {
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const now = useNow(startedAt != null);
  const elapsed = startedAt != null ? (now - startedAt) / 1000 : (value ?? 0);
  const g = gradeEvent(event, startedAt != null ? elapsed : value);

  return (
    <Card>
      <Text style={[styles.bigClock, { color: startedAt != null ? colors.text : gradeColor[g] }]}>
        {formatTime(elapsed)}
      </Text>
      {startedAt == null ? (
        <Button
          title={value == null ? 'Starta tidtagning' : 'Ta tid igen'}
          onPress={() => {
            onChange(null);
            setStartedAt(Date.now());
          }}
        />
      ) : (
        <Button
          title="Stopp – i mål!"
          variant="danger"
          onPress={() => {
            onChange(Math.round((Date.now() - startedAt) / 1000));
            setStartedAt(null);
          }}
        />
      )}
      {startedAt == null && (
        <View style={styles.manualRow}>
          <Muted>Eller skriv in tiden:</Muted>
          <ResultInput event={event} value={value} onChange={onChange} color={colors.text} />
        </View>
      )}
    </Card>
  );
}

function RepCounter({ event, value, onChange }: { event: TestEvent; value: number; onChange: (v: number) => void }) {
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const now = useNow(startedAt != null);
  const limit = event.timeLimit;
  const left = limit && startedAt != null ? Math.max(0, limit - (now - startedAt) / 1000) : null;
  const timeUp = left === 0;
  const buzzed = useRef(false);

  useEffect(() => {
    if (timeUp && !buzzed.current) {
      buzzed.current = true;
      Vibration.vibrate([0, 400, 200, 400]);
    }
  }, [timeUp]);

  const g = gradeEvent(event, value);

  return (
    <Card>
      {limit != null && (
        <View style={{ marginBottom: 12 }}>
          {startedAt == null ? (
            <Button title={`Starta ${limit / 60} min`} onPress={() => setStartedAt(Date.now())} />
          ) : (
            <Text style={[styles.countdown, timeUp && { color: colors.danger }]}>
              {timeUp ? 'Tiden är ute!' : formatTime(Math.ceil(left ?? 0))}
            </Text>
          )}
        </View>
      )}
      <Pressable
        onPress={() => !timeUp && onChange(value + 1)}
        style={({ pressed }) => [styles.tapper, pressed && { opacity: 0.8 }, { borderColor: gradeColor[g] }]}
      >
        <Text style={[styles.tapCount, { color: g === 'none' ? colors.text : gradeColor[g] }]}>{value}</Text>
        <Muted>{timeUp ? 'Klart' : 'Tryck för varje rep'}</Muted>
      </Pressable>
      <View style={styles.adjRow}>
        <Text style={styles.adj} onPress={() => onChange(Math.max(0, value - 1))}>
          −1
        </Text>
        <Text style={styles.adj} onPress={() => onChange(value + 1)}>
          +1
        </Text>
        <Text style={styles.adj} onPress={() => onChange(0)}>
          Nollställ
        </Text>
      </View>
    </Card>
  );
}

function RestStep({ seconds, next, onDone }: { seconds: number; next: TestEvent; onDone: () => void }) {
  const [endsAt, setEndsAt] = useState(() => Date.now() + seconds * 1000);
  const now = useNow(true);
  const left = Math.max(0, Math.ceil((endsAt - now) / 1000));
  const buzzed = useRef(false);

  useEffect(() => {
    if (left === 0 && !buzzed.current) {
      buzzed.current = true;
      Vibration.vibrate([0, 400, 200, 400]);
    }
  }, [left]);

  return (
    <>
      <H1>Vila</H1>
      <Card>
        <Text style={[styles.bigClock, left === 0 && { color: colors.success }]}>{formatTime(left)}</Text>
        {left > 0 && (
          <Text style={styles.adj} onPress={() => setEndsAt((e) => e + 30000)}>
            +30 s
          </Text>
        )}
      </Card>
      <Card>
        <Muted>Härnäst</Muted>
        <H2>{next.name}</H2>
        <Muted>{next.how}</Muted>
      </Card>
      <Button title={left === 0 ? 'Kör!' : 'Hoppa över vilan'} variant={left === 0 ? 'primary' : 'secondary'} onPress={onDone} />
    </>
  );
}

function ResultInput({
  event,
  value,
  onChange,
  color,
}: {
  event: TestEvent;
  value: number | null;
  onChange: (v: number | null) => void;
  color: string;
}) {
  const fmt = (v: number | null) => (v == null ? '' : event.kind === 'time' ? formatTime(v) : String(v));
  const [text, setText] = useState(fmt(value));
  useEffect(() => {
    const parsed = event.kind === 'time' ? parseTime(text) : text.trim() ? parseInt(text, 10) : null;
    if (parsed !== value) setText(fmt(value));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return (
    <TextInput
      style={[styles.input, { color }]}
      value={text}
      placeholder={event.kind === 'time' ? 'min:sek' : 'antal'}
      placeholderTextColor={colors.muted}
      keyboardType={event.kind === 'time' ? 'numbers-and-punctuation' : 'number-pad'}
      selectTextOnFocus
      onChangeText={(t) => {
        setText(t);
        if (event.kind === 'time') onChange(parseTime(t));
        else {
          const n = parseInt(t, 10);
          onChange(Number.isFinite(n) ? n : null);
        }
      }}
    />
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12, paddingBottom: 40 },
  evTitle: { color: colors.text, fontSize: 16, fontWeight: '700', marginBottom: 2 },
  limits: { color: gold, fontSize: 13, fontWeight: '600', marginTop: 4 },
  bigClock: {
    color: colors.text,
    fontSize: 64,
    fontWeight: '800',
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
    marginVertical: 12,
  },
  countdown: { color: colors.text, fontSize: 45, lineHeight: 48, fontFamily: fonts.displayHeavy, letterSpacing: -0.5, textAlign: 'center', fontVariant: ['tabular-nums'] },
  tapper: {
    height: 200,
    borderRadius: 16,
    borderWidth: 2,
    backgroundColor: colors.cardAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tapCount: { fontSize: 88, lineHeight: 93, fontFamily: fonts.displayHeavy, letterSpacing: -0.5, fontVariant: ['tabular-nums'] },
  adjRow: { flexDirection: 'row', justifyContent: 'center', gap: 12, marginTop: 12 },
  adj: {
    color: colors.text,
    backgroundColor: colors.cardAlt,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    overflow: 'hidden',
    textAlign: 'center',
    alignSelf: 'center',
    fontWeight: '600',
  },
  manualRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 14, gap: 12 },
  sumRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  input: {
    width: 96,
    backgroundColor: colors.cardAlt,
    borderRadius: 8,
    paddingVertical: 10,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '700',
  },
});
