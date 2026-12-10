import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { kostColor, Segment } from '../../components/dietUi';
import { Button, Card, H2, Muted } from '../../components/ui';
import { saveProfile, useDietStore } from '../../lib/dietStore';
import { ACTIVITY_LEVELS, BodyProfile, bmr, DEFAULT_PROFILE, Sex, tdee } from '../../lib/nutrition';
import { colors, fonts } from '../../lib/theme';

export default function KostProfil() {
  const { profile } = useDietStore();
  const start = profile ?? DEFAULT_PROFILE;
  const [sex, setSex] = useState<Sex>(start.sex);
  const [age, setAge] = useState(profile ? String(start.age) : '');
  const [height, setHeight] = useState(profile ? String(start.heightCm) : '');
  const [weight, setWeight] = useState(profile ? String(start.weightKg).replace('.', ',') : '');
  const [activity, setActivity] = useState(start.activity);

  const num = (s: string) => parseFloat(s.replace(',', '.'));
  const p: BodyProfile = { sex, age: num(age), heightCm: num(height), weightKg: num(weight), activity };
  const valid = p.age >= 13 && p.age <= 100 && p.heightCm >= 120 && p.heightCm <= 230 && p.weightKg >= 35 && p.weightKg <= 250;

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: 'Ditt energibehov' }} />
      <Muted>Uppgifterna stannar i telefonen och används bara för att räkna ut portionerna i kostschemana.</Muted>

      <Segment
        options={[
          { value: 'man', label: 'Man' },
          { value: 'kvinna', label: 'Kvinna' },
        ]}
        value={sex}
        onChange={setSex}
      />

      <View style={styles.row}>
        <Field label="Ålder" unit="år" value={age} onChange={setAge} />
        <Field label="Längd" unit="cm" value={height} onChange={setHeight} />
        <Field label="Vikt" unit="kg" value={weight} onChange={setWeight} decimal />
      </View>

      <Text style={styles.section}>Hur aktiv är du?</Text>
      {ACTIVITY_LEVELS.map((a, i) => {
        const on = i === activity;
        return (
          <Pressable key={a.name} onPress={() => setActivity(i)} style={[styles.level, on && styles.levelOn]}>
            <View style={[styles.radio, on && styles.radioOn]} />
            <View style={{ flex: 1 }}>
              <Text style={styles.levelName}>{a.name}</Text>
              <Muted>{a.desc}</Muted>
            </View>
          </Pressable>
        );
      })}

      {valid && (
        <Card style={styles.result}>
          <View style={{ flex: 1 }}>
            <Muted>Vilometabolism</Muted>
            <Text style={styles.num}>{Math.round(bmr(p))}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Muted>Underhållsbehov</Muted>
            <Text style={[styles.num, { color: kostColor }]}>{Math.round(tdee(p) / 10) * 10}</Text>
          </View>
        </Card>
      )}
      {valid && (
        <Muted>
          Underhållsbehovet är ungefär vad du gör av med en vanlig dag. Kostschemana lägger till eller drar av från det
          beroende på mål och om det är träningsdag eller vilodag.
        </Muted>
      )}

      <Button
        title="Spara"
        disabled={!valid}
        onPress={async () => {
          await saveProfile({ ...p, weightKg: Math.round(p.weightKg * 10) / 10 });
          if (router.canGoBack()) router.back();
          else router.replace('/kost');
        }}
      />
    </ScrollView>
  );
}

function Field({
  label,
  unit,
  value,
  onChange,
  decimal,
}: {
  label: string;
  unit: string;
  value: string;
  onChange: (v: string) => void;
  decimal?: boolean;
}) {
  return (
    <View style={styles.field}>
      <H2>{label}</H2>
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChange}
          keyboardType={decimal ? 'decimal-pad' : 'number-pad'}
          placeholder="–"
          placeholderTextColor={colors.muted}
          selectTextOnFocus
        />
        <Text style={styles.unit}>{unit}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12, paddingBottom: 40 },
  row: { flexDirection: 'row', gap: 10 },
  field: { flex: 1, backgroundColor: colors.card, borderRadius: 18, padding: 12 },
  inputRow: { flexDirection: 'row', alignItems: 'baseline', gap: 4 },
  input: {
    flex: 1,
    minWidth: 0,
    color: colors.text,
    fontSize: 24,
    fontFamily: fonts.display, letterSpacing: -0.5,
    paddingVertical: 4,
  },
  unit: { color: colors.muted, fontSize: 15 },
  section: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginTop: 8,
  },
  level: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  levelOn: { borderColor: kostColor },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: colors.muted },
  radioOn: { borderColor: kostColor, backgroundColor: kostColor },
  levelName: { color: colors.text, fontSize: 16, fontWeight: '700' },
  result: { flexDirection: 'row', gap: 12 },
  num: { color: colors.text, fontSize: 27, lineHeight: 30, fontFamily: fonts.display, letterSpacing: -0.5 },
});
