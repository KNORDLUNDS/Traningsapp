import Ionicons from '@expo/vector-icons/Ionicons';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { kostColor, MacroSplit, MealCard, Segment, useDietDay } from '../../components/dietUi';
import { Button, Card, H1, H2, Muted } from '../../components/ui';
import { getDiet } from '../../data/diets';
import { setActiveDiet, useDietStore } from '../../lib/dietStore';
import { DayType, DEFAULT_PROFILE, menuIndexFor, targets } from '../../lib/nutrition';
import { colors, fonts } from '../../lib/theme';

export default function DietScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const plan = getDiet(id);
  const { activeId, profile } = useDietStore();
  const [day, setDay] = useState<DayType>('training');
  const [menu, setMenu] = useState<0 | 1>(menuIndexFor(new Date()));
  const d = useDietDay(plan, { day, menu });

  if (!plan || !d) return <Stack.Screen options={{ title: 'Kost' }} />;

  const p = profile ?? DEFAULT_PROFILE;
  const training = targets(plan, p, 'training');
  const rest = targets(plan, p, 'rest');
  const following = activeId === plan.id;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Stack.Screen options={{ title: 'Kost' }} />
      <View>
        <Muted>{plan.tagline}</Muted>
        <H1>{plan.name}</H1>
      </View>
      <Text style={styles.body}>{plan.about}</Text>

      <View style={styles.row}>
        <Target label="Träningsdag" kcal={training.kcal} />
        <Target label="Vilodag" kcal={rest.kcal} />
      </View>

      <Card>
        <View style={styles.macroRow}>
          <Macro label="Protein" value={training.protein} />
          <Macro label="Kolhydrater" value={training.carbs} />
          <Macro label="Fett" value={training.fat} />
        </View>
        <View style={{ height: 12 }} />
        <MacroSplit m={training} />
        <View style={{ height: 8 }} />
        <Muted>
          {plan.proteinPerKg.toString().replace('.', ',')} g protein per kilo kroppsvikt.
          {profile ? '' : ' Räknat på 80 kg: fyll i dina uppgifter under Kost så blir det rätt för dig.'}
        </Muted>
      </Card>

      {plan.science && (
        <View style={styles.science}>
          <View style={styles.scienceHead}>
            <Ionicons name="flask-outline" size={18} color="#9a6b00" />
            <Text style={styles.scienceTitle}>Vad säger forskningen?</Text>
          </View>
          <Text style={styles.body}>{plan.science}</Text>
        </View>
      )}

      <Card>
        <H2>Passar dig som</H2>
        {plan.fits.map((f) => (
          <View key={f} style={styles.fit}>
            <Ionicons name="checkmark-circle" size={18} color={kostColor} />
            <Text style={styles.fitText}>{f}</Text>
          </View>
        ))}
      </Card>

      <Text style={styles.section}>Kostschema</Text>
      <Segment
        options={[
          { value: 'training', label: 'Träningsdag' },
          { value: 'rest', label: 'Vilodag' },
        ]}
        value={day}
        onChange={setDay}
      />
      <Segment
        options={plan.menus.map((m, i) => ({ value: i as 0 | 1, label: m.name }))}
        value={menu}
        onChange={setMenu}
      />
      <Muted>
        Dag A och dag B växlar varannan dag. Portionerna är uträknade till {Math.round(d.total.kcal)} kcal och{' '}
        {Math.round(d.total.protein)} g protein.
      </Muted>
      {d.meals.map((m) => (
        <MealCard key={m.key} meal={m} />
      ))}

      <Card>
        <H2>Tips</H2>
        <View style={{ height: 4 }} />
        {plan.tips.map((t) => (
          <Text key={t} style={styles.bullet}>
            • {t}
          </Text>
        ))}
      </Card>

      {following ? (
        <Button title="Sluta följa schemat" variant="secondary" onPress={() => setActiveDiet(null)} />
      ) : (
        <Button title="Följ det här schemat" onPress={() => setActiveDiet(plan.id)} />
      )}
    </ScrollView>
  );
}

function Target({ label, kcal }: { label: string; kcal: number }) {
  return (
    <View style={styles.target}>
      <Muted>{label}</Muted>
      <Text style={styles.targetNum}>
        {kcal}
        <Text style={styles.unit}> kcal</Text>
      </Text>
    </View>
  );
}

function Macro({ label, value }: { label: string; value: number }) {
  return (
    <View style={{ flex: 1 }}>
      <Text style={styles.macroNum}>
        {value}
        <Text style={styles.unit}> g</Text>
      </Text>
      <Muted>{label}</Muted>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12, paddingBottom: 40 },
  body: { color: colors.text, fontSize: 15, lineHeight: 22 },
  bullet: { color: colors.text, fontSize: 15, lineHeight: 22, marginTop: 4 },
  row: { flexDirection: 'row', gap: 12 },
  target: { flex: 1, backgroundColor: colors.card, borderRadius: 20, padding: 14 },
  targetNum: { color: kostColor, fontSize: 27, lineHeight: 30, fontFamily: fonts.display, letterSpacing: -0.5 },
  unit: { color: colors.muted, fontSize: 14, fontFamily: fonts.display },
  macroRow: { flexDirection: 'row', gap: 8 },
  macroNum: { color: colors.text, fontSize: 22, lineHeight: 26, fontFamily: fonts.display, letterSpacing: -0.5 },
  fit: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  fitText: { color: colors.text, fontSize: 15, flex: 1 },
  science: { backgroundColor: '#fbf3dc', borderRadius: 20, padding: 16, gap: 6 },
  scienceHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  scienceTitle: { color: '#9a6b00', fontSize: 16, fontFamily: fonts.display },
  section: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginTop: 8,
  },
});
