import Ionicons from '@expo/vector-icons/Ionicons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { painScaleColors, PainTrend, recoveryColor, recoverySoft } from '../../../components/recoveryUi';
import { Button, Card, H1, H2, Muted } from '../../../components/ui';
import { getRehabProgram } from '../../../data/recovery';
import { logsFor, painColor, setRehabPhase, stopRehab, useRecoveryStore } from '../../../lib/recoveryStore';
import { colors, fonts, formatDate } from '../../../lib/theme';

export default function RehabProgramScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const program = getRehabProgram(id);
  const { active, logs } = useRecoveryStore();
  const current = program ? active[program.id] : undefined;
  const [picked, setPicked] = useState<number | null>(null);

  if (!program) return <Stack.Screen options={{ title: 'Recovery' }} />;

  const phaseIndex = picked ?? current?.phase ?? 0;
  const phase = program.phases[phaseIndex];
  const mine = logsFor(logs, program.id);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Stack.Screen options={{ title: 'Recovery' }} />
      <View>
        <Muted>{program.tagline}</Muted>
        <H1>{program.name}</H1>
      </View>
      <Text style={styles.body}>{program.about}</Text>

      <Card style={styles.flags}>
        <View style={styles.flagHead}>
          <Ionicons name="warning-outline" size={18} color={colors.danger} />
          <Text style={styles.flagTitle}>Sök vård om</Text>
        </View>
        {program.redFlags.map((f) => (
          <Text key={f} style={styles.bullet}>
            • {f}
          </Text>
        ))}
        <View style={{ height: 6 }} />
        <Muted>Ring 1177 för rådgivning, eller 112 vid akuta symtom.</Muted>
      </Card>

      <Card>
        <H2>Känner du igen dig?</H2>
        <View style={{ height: 6 }} />
        {program.signs.map((s) => (
          <Text key={s} style={styles.bullet}>
            • {s}
          </Text>
        ))}
      </Card>

      {/* Fasväljare */}
      <View style={styles.phaseTabs}>
        {program.phases.map((p, i) => {
          const on = i === phaseIndex;
          const isCurrent = current?.phase === i;
          return (
            <Pressable key={p.name} onPress={() => setPicked(i)} style={[styles.phaseTab, on && styles.phaseTabOn]}>
              <Text style={[styles.phaseNum, on && { color: colors.accentText }]}>FAS {i + 1}</Text>
              <Text style={[styles.phaseName, on && { color: colors.accentText }]} numberOfLines={1}>
                {p.name}
              </Text>
              {isCurrent && <View style={[styles.currentDot, on && { backgroundColor: colors.bg }]} />}
            </Pressable>
          );
        })}
      </View>

      <Card>
        <Muted>{phase.when}</Muted>
        <H2>{phase.name}</H2>
        <View style={{ height: 6 }} />
        <Text style={styles.body}>{phase.goal}</Text>
        <View style={styles.freq}>
          <Ionicons name="repeat" size={16} color={recoveryColor} />
          <Text style={styles.freqText}>{phase.frequency}</Text>
        </View>

        {phase.exercises.map((e, i) => (
          <View key={e.name} style={[styles.ex, i === 0 && { borderTopWidth: 0 }]}>
            <View style={styles.exHead}>
              <Text style={styles.exName}>{e.name}</Text>
              <Text style={styles.exDose}>{e.dose}</Text>
            </View>
            <Muted>{e.how}</Muted>
          </View>
        ))}

        <View style={styles.moveOn}>
          <Text style={styles.moveOnLabel}>Gå vidare när</Text>
          <Text style={styles.body}>{phase.moveOn}</Text>
        </View>
      </Card>

      <Button
        title={`Starta pass · fas ${phaseIndex + 1}`}
        onPress={() =>
          router.push({ pathname: '/recovery/[id]/pass', params: { id: program.id, phase: String(phaseIndex) } })
        }
      />
      {!current && (
        <Button title="Följ det här programmet" variant="secondary" onPress={() => setRehabPhase(program.id, phaseIndex)} />
      )}
      {current && current.phase !== phaseIndex && (
        <Button
          title={phaseIndex > current.phase ? `Gå vidare till fas ${phaseIndex + 1}` : `Gå tillbaka till fas ${phaseIndex + 1}`}
          variant="secondary"
          onPress={() => setRehabPhase(program.id, phaseIndex)}
        />
      )}

      <Card>
        <H2>Hur ont får det göra?</H2>
        <View style={{ height: 6 }} />
        <Text style={styles.body}>{program.painRule}</Text>
      </Card>

      <Card>
        <H2>Tips</H2>
        <View style={{ height: 6 }} />
        {program.tips.map((t) => (
          <Text key={t} style={styles.bullet}>
            • {t}
          </Text>
        ))}
      </Card>

      {mine.length > 0 && (
        <Card>
          <H2>Dina pass</H2>
          <View style={{ height: 4 }} />
          <Muted>Smärta efter varje pass (0–10)</Muted>
          <View style={{ height: 12 }} />
          <PainTrend logs={mine} />
          {mine.slice(0, 8).map((l) => (
            <View key={l.id} style={styles.logRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.logDate}>{formatDate(l.date)}</Text>
                <Muted>
                  Fas {l.phase + 1} · {l.done} av {l.total} övningar
                </Muted>
              </View>
              <Text style={styles.logPain}>
                <Text style={{ color: painColor(l.painBefore, painScaleColors) }}>{l.painBefore ?? '–'}</Text>
                <Text style={{ color: colors.muted }}> → </Text>
                <Text style={{ color: painColor(l.painAfter, painScaleColors) }}>{l.painAfter ?? '–'}</Text>
              </Text>
            </View>
          ))}
        </Card>
      )}

      {current && (
        <Button title="Avsluta programmet" variant="secondary" onPress={() => stopRehab(program.id)} />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12, paddingBottom: 40 },
  body: { color: colors.text, fontSize: 15, lineHeight: 22 },
  bullet: { color: colors.text, fontSize: 15, lineHeight: 22, marginTop: 4 },
  flags: { borderWidth: 1, borderColor: '#f5c2c2', backgroundColor: '#fdecec' },
  flagHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  flagTitle: { color: colors.danger, fontSize: 16, fontFamily: fonts.display },
  phaseTabs: { flexDirection: 'row', gap: 8 },
  phaseTab: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 10,
  },
  phaseTabOn: { backgroundColor: recoveryColor },
  phaseNum: { color: recoveryColor, fontSize: 12, fontWeight: '800', letterSpacing: 1 },
  phaseName: { color: colors.text, fontSize: 14, fontWeight: '600', marginTop: 2 },
  currentDot: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: recoveryColor,
  },
  freq: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: recoverySoft,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginTop: 10,
    marginBottom: 6,
  },
  freqText: { color: colors.text, fontSize: 14, fontWeight: '600', flex: 1 },
  ex: { borderTopWidth: 1, borderTopColor: colors.border, paddingVertical: 10, gap: 3 },
  exHead: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  exName: { color: colors.text, fontSize: 16, fontWeight: '700', flex: 1 },
  exDose: { color: recoveryColor, fontSize: 14, fontWeight: '700', textAlign: 'right', maxWidth: '50%' },
  moveOn: { marginTop: 8, borderLeftWidth: 3, borderLeftColor: recoveryColor, paddingLeft: 10, gap: 2 },
  moveOnLabel: { color: recoveryColor, fontSize: 12, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase' },
  logRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingVertical: 10,
    marginTop: 4,
  },
  logDate: { color: colors.text, fontSize: 15, fontWeight: '600' },
  logPain: { fontSize: 18, fontFamily: fonts.display },
});
