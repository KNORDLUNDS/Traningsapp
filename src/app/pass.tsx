import { router, Stack, useLocalSearchParams, usePreventRemove } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Button, Card, Muted } from '../components/ui';
import { exerciseName } from '../data/exercises';
import { getSplit } from '../data/splits';
import { lastSetsFor, useStore } from '../lib/store';
import { colors } from '../lib/theme';
import { LoggedExercise, LoggedSet, Session } from '../lib/types';

export default function Pass() {
  const params = useLocalSearchParams<{ splitId: string; dayIndex: string }>();
  const { sessions, addSession } = useStore();
  const split = getSplit(params.splitId);
  const dayIndex = Number(params.dayIndex ?? 0);
  const day = split?.days[dayIndex];

  const startedAt = useRef(new Date().toISOString()).current;

  const [exercises, setExercises] = useState<LoggedExercise[]>(() =>
    (day?.exercises ?? []).map((p) => {
      const last = lastSetsFor(sessions, p.exerciseId);
      const defaultReps = parseInt(p.reps, 10) || 8;
      return {
        exerciseId: p.exerciseId,
        sets: Array.from({ length: p.sets }, (_, i): LoggedSet => {
          const prev = last?.[Math.min(i, last.length - 1)];
          return { weight: prev?.weight ?? 0, reps: prev?.reps ?? defaultReps, done: false };
        }),
      };
    }),
  );

  const [restEndsAt, setRestEndsAt] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);
  const anyDone = exercises.some((e) => e.sets.some((s) => s.done));

  const disablePrevention = usePreventRemove(anyDone && !finished, ({ repeat }) => {
    Alert.alert('Avbryta passet?', 'Det du har loggat sparas inte.', [
      { text: 'Fortsätt träna', style: 'cancel' },
      {
        text: 'Avbryt pass',
        style: 'destructive',
        onPress: () => {
          setFinished(true);
          repeat();
        },
      },
    ]);
  });

  if (!split || !day) {
    return (
      <View style={styles.container}>
        <Muted>Passet kunde inte hittas.</Muted>
      </View>
    );
  }

  const updateSet = (ei: number, si: number, patch: Partial<LoggedSet>) => {
    setExercises((prev) =>
      prev.map((e, i) =>
        i !== ei ? e : { ...e, sets: e.sets.map((s, j) => (j !== si ? s : { ...s, ...patch })) },
      ),
    );
  };

  // Ny vikt fylls även i på kommande set som inte är klara och hade samma vikt
  const updateWeight = (ei: number, si: number, weight: number) => {
    setExercises((prev) =>
      prev.map((e, i) => {
        if (i !== ei) return e;
        const old = e.sets[si].weight;
        return {
          ...e,
          sets: e.sets.map((s, j) => (j === si || (j > si && !s.done && s.weight === old) ? { ...s, weight } : s)),
        };
      }),
    );
  };

  const toggleDone = (ei: number, si: number) => {
    const set = exercises[ei].sets[si];
    updateSet(ei, si, { done: !set.done });
    if (!set.done) {
      const rest = day.exercises[ei]?.restSeconds ?? 90;
      setRestEndsAt(Date.now() + rest * 1000);
    }
  };

  const addSet = (ei: number) => {
    setExercises((prev) =>
      prev.map((e, i) => {
        if (i !== ei) return e;
        const last = e.sets[e.sets.length - 1] ?? { weight: 0, reps: 8 };
        return { ...e, sets: [...e.sets, { weight: last.weight, reps: last.reps, done: false }] };
      }),
    );
  };

  const removeSet = (ei: number) => {
    setExercises((prev) => prev.map((e, i) => (i !== ei || e.sets.length <= 1 ? e : { ...e, sets: e.sets.slice(0, -1) })));
  };

  const finish = () => {
    if (!anyDone) {
      Alert.alert('Inga set klara', 'Bocka av minst ett set innan du avslutar passet.');
      return;
    }
    const session: Session = {
      id: `${Date.now()}`,
      splitId: split.id,
      dayIndex,
      dayName: day.name,
      startedAt,
      finishedAt: new Date().toISOString(),
      exercises: exercises
        .map((e) => ({ ...e, sets: e.sets.filter((s) => s.done) }))
        .filter((e) => e.sets.length > 0),
    };
    addSession(session);
    setFinished(true);
    disablePrevention();
    router.replace({ pathname: '/pass-detalj/[id]', params: { id: session.id, nytt: '1' } });
  };

  return (
    <View style={{ flex: 1 }}>
      <Stack.Screen options={{ title: day.name }} />
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        {exercises.map((e, ei) => {
          const plan = day.exercises[ei];
          const last = lastSetsFor(sessions, e.exerciseId);
          return (
            <Card key={e.exerciseId + ei}>
              <Text style={styles.exName}>{exerciseName(e.exerciseId)}</Text>
              <Muted>
                Mål: {plan.sets} × {plan.reps} · vila {plan.restSeconds} s
                {last ? `\nFörra gången: ${last.map((s) => `${fmt(s.weight)}×${s.reps}`).join(', ')}` : ''}
              </Muted>
              <View style={styles.headRow}>
                <Text style={[styles.headCell, { width: 36 }]}>Set</Text>
                <Text style={[styles.headCell, { flex: 1 }]}>kg</Text>
                <Text style={[styles.headCell, { flex: 1 }]}>Reps</Text>
                <Text style={[styles.headCell, { width: 48 }]}>Klar</Text>
              </View>
              {e.sets.map((s, si) => (
                <View key={si} style={[styles.setRow, s.done && styles.setRowDone]}>
                  <Text style={[styles.setNo, { width: 36 }]}>{si + 1}</Text>
                  <NumberInput value={s.weight} decimals onChange={(v) => updateWeight(ei, si, v)} />
                  <NumberInput value={s.reps} onChange={(v) => updateSet(ei, si, { reps: v })} />
                  <Pressable
                    testID={`check-${ei}-${si}`}
                    onPress={() => toggleDone(ei, si)}
                    style={[styles.check, s.done && { backgroundColor: colors.success, borderColor: colors.success }]}
                    hitSlop={8}
                  >
                    <Text style={styles.checkText}>{s.done ? '✓' : ''}</Text>
                  </Pressable>
                </View>
              ))}
              <View style={styles.setButtons}>
                <Text style={styles.link} onPress={() => addSet(ei)}>
                  + Lägg till set
                </Text>
                {e.sets.length > 1 && (
                  <Text style={[styles.link, { color: colors.muted }]} onPress={() => removeSet(ei)}>
                    − Ta bort set
                  </Text>
                )}
              </View>
            </Card>
          );
        })}
        <Button title="Avsluta och spara pass" onPress={finish} />
        <View style={{ height: restEndsAt ? 80 : 20 }} />
      </ScrollView>
      {restEndsAt && <RestTimer endsAt={restEndsAt} onClose={() => setRestEndsAt(null)} onAdd={(s) => setRestEndsAt(restEndsAt + s * 1000)} />}
    </View>
  );
}

function NumberInput({ value, onChange, decimals }: { value: number; onChange: (v: number) => void; decimals?: boolean }) {
  const [text, setText] = useState(fmt(value));
  useEffect(() => {
    if (parseNum(text) !== value) setText(fmt(value));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return (
    <TextInput
      style={styles.input}
      value={text}
      keyboardType={decimals ? 'decimal-pad' : 'number-pad'}
      selectTextOnFocus
      onChangeText={(t) => {
        setText(t);
        onChange(parseNum(t));
      }}
    />
  );
}

function RestTimer({ endsAt, onClose, onAdd }: { endsAt: number; onClose: () => void; onAdd: (s: number) => void }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, []);
  const left = Math.max(0, Math.ceil((endsAt - now) / 1000));
  const label = useMemo(() => `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`, [left]);
  const done = left === 0;
  return (
    <View style={[styles.timer, done && { backgroundColor: colors.success }]}>
      <Text style={styles.timerText}>{done ? 'Vilan är slut, kör!' : `Vila ${label}`}</Text>
      {!done && (
        <Text style={styles.timerBtn} onPress={() => onAdd(30)}>
          +30 s
        </Text>
      )}
      <Text style={styles.timerBtn} onPress={onClose}>
        {done ? 'OK' : 'Hoppa över'}
      </Text>
    </View>
  );
}

function parseNum(t: string): number {
  const n = parseFloat(t.replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
}

function fmt(n: number): string {
  return String(n).replace('.', ',');
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12 },
  exName: { color: colors.text, fontSize: 18, fontWeight: '700', marginBottom: 2 },
  headRow: { flexDirection: 'row', gap: 8, marginTop: 12, marginBottom: 4 },
  headCell: { color: colors.muted, fontSize: 12, textAlign: 'center' },
  setRow: { flexDirection: 'row', gap: 8, alignItems: 'center', paddingVertical: 4, borderRadius: 8 },
  setRowDone: { backgroundColor: 'rgba(47,191,113,0.12)' },
  setNo: { color: colors.muted, textAlign: 'center', fontWeight: '600' },
  input: {
    flex: 1,
    flexBasis: 0,
    minWidth: 0,
    backgroundColor: colors.cardAlt,
    color: colors.text,
    borderRadius: 8,
    paddingVertical: 10,
    textAlign: 'center',
    fontSize: 16,
  },
  check: {
    width: 40,
    height: 40,
    marginHorizontal: 4,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkText: { color: colors.accentText, fontSize: 20, fontWeight: '700' },
  setButtons: { flexDirection: 'row', gap: 20, marginTop: 10 },
  link: { color: colors.accent, fontWeight: '600', paddingVertical: 4 },
  timer: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 24,
    backgroundColor: colors.accent,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  timerText: { color: colors.accentText, fontSize: 18, fontWeight: '700', flex: 1 },
  timerBtn: { color: colors.accentText, fontWeight: '600', fontSize: 15 },
});
