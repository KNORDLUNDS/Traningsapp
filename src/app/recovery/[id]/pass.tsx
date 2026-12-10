import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { HoldTimer, PainPicker, recoveryColor } from '../../../components/recoveryUi';
import { Button, Card, H1, H2, Muted } from '../../../components/ui';
import { getRehabProgram } from '../../../data/recovery';
import { addRehabLog } from '../../../lib/recoveryStore';
import { colors } from '../../../lib/theme';

export default function RehabSession() {
  const { id, phase: phaseParam } = useLocalSearchParams<{ id: string; phase: string }>();
  const program = getRehabProgram(id);
  const phaseIndex = Math.max(0, Math.min(Number(phaseParam) || 0, (program?.phases.length ?? 1) - 1));
  const [checked, setChecked] = useState<Record<number, boolean>>({});
  const [painBefore, setPainBefore] = useState<number | null>(null);
  const [painAfter, setPainAfter] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  if (!program) return <Stack.Screen options={{ title: 'Pass' }} />;
  const phase = program.phases[phaseIndex];
  const done = phase.exercises.filter((_, i) => checked[i]).length;

  async function save() {
    setSaving(true);
    await addRehabLog({
      programId: program!.id,
      phase: phaseIndex,
      painBefore,
      painAfter,
      done,
      total: phase.exercises.length,
    });
    if (router.canGoBack()) router.back();
    else router.replace({ pathname: '/recovery/[id]', params: { id: program!.id } });
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Stack.Screen options={{ title: `${program.name} · fas ${phaseIndex + 1}` }} />
      <View>
        <Muted>
          {program.name} · fas {phaseIndex + 1}
        </Muted>
        <H1>{phase.name}</H1>
      </View>

      <Card>
        <H2>Hur ont gör det nu?</H2>
        <View style={{ height: 10 }} />
        <PainPicker value={painBefore} onChange={setPainBefore} />
      </Card>

      {phase.exercises.map((e, i) => {
        const on = !!checked[i];
        return (
          <Pressable
            key={e.name}
            onPress={() => setChecked({ ...checked, [i]: !on })}
            style={[styles.item, on && styles.itemDone]}
          >
            <View style={[styles.check, on && styles.checkOn]}>{on && <Text style={styles.checkMark}>✓</Text>}</View>
            <View style={{ flex: 1 }}>
              <Text style={styles.itemTitle}>{e.name}</Text>
              <Text style={styles.dose}>{e.dose}</Text>
              <Muted>{e.how}</Muted>
              {e.hold ? <HoldTimer seconds={e.hold} /> : null}
            </View>
          </Pressable>
        );
      })}

      <Card>
        <H2>Och efter passet?</H2>
        <View style={{ height: 10 }} />
        <PainPicker value={painAfter} onChange={setPainAfter} />
        {painAfter != null && painAfter >= 6 && (
          <>
            <View style={{ height: 10 }} />
            <Text style={styles.warn}>
              Det gjorde mer ont än det ska. Gör färre set nästa gång eller gå tillbaka en fas. Blir det inte bättre: sök
              vård.
            </Text>
          </>
        )}
      </Card>

      <Button
        title={done === phase.exercises.length ? 'Spara passet' : `Spara passet (${done} av ${phase.exercises.length})`}
        onPress={save}
        disabled={saving || done === 0}
      />
      {done === 0 && <Muted>Bocka av övningarna du gjort för att kunna spara.</Muted>}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12, paddingBottom: 40 },
  item: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: colors.card,
    borderRadius: 18,
    padding: 16,
  },
  itemDone: { opacity: 0.6 },
  check: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: recoveryColor,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  checkOn: { backgroundColor: recoveryColor },
  checkMark: { color: colors.accentText, fontWeight: '900', fontSize: 15 },
  itemTitle: { color: colors.text, fontSize: 17, fontWeight: '700' },
  dose: { color: recoveryColor, fontSize: 14, fontWeight: '700', marginVertical: 2 },
  warn: { color: colors.danger, fontSize: 14, lineHeight: 20 },
});
