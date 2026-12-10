import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { FastTile, kostColor, kostSoft, MacroBars, MealCard, Segment, useDietDay } from '../../components/dietUi';
import { HealthNotice } from '../../components/HealthNotice';
import { BigNumber, Card, Muted } from '../../components/ui';
import { DietGoal, diets, getDiet } from '../../data/diets';
import { setDayType, toggleMeal, useDietStore } from '../../lib/dietStore';
import { ACTIVITY_LEVELS, DEFAULT_PROFILE, targets, tdee } from '../../lib/nutrition';
import { colors, fonts } from '../../lib/theme';

const GOALS: DietGoal[] = ['Bygga', 'Gå ner', 'Hålla vikten', 'Prestera', 'Testa'];
const GOAL_TITLE: Record<DietGoal, string> = {
  Bygga: 'Bygga muskler',
  'Gå ner': 'Gå ner i vikt',
  'Hålla vikten': 'Hålla vikten',
  Prestera: 'Prestera',
  Testa: 'Roliga dieter att testa',
};

export default function Kost() {
  const { activeId, profile } = useDietStore();
  const active = getDiet(activeId);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Muted>Kostscheman med riktig mat, anpassade efter din kropp och om det är träningsdag eller vilodag.</Muted>

      <HealthNotice topic="kost" />

      {active ? <Today planId={active.id} /> : null}

      <ProfileCard />

      <FastTile />

      {GOALS.map((g) => (
        <View key={g} style={{ gap: 10 }}>
          <Text style={styles.section}>{GOAL_TITLE[g]}</Text>
          {diets
            .filter((d) => d.goal === g)
            .map((d) => {
              const t = targets(d, profile ?? DEFAULT_PROFILE, 'training');
              return (
                <Pressable
                  key={d.id}
                  onPress={() => router.push({ pathname: '/kost/[id]', params: { id: d.id } })}
                  style={({ pressed }) => [styles.card, d.id === activeId && styles.activeCard, pressed && { opacity: 0.85 }]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={styles.title}>{d.name}</Text>
                    <Muted>{d.tagline}</Muted>
                  </View>
                  {d.id === activeId ? (
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>FÖLJER</Text>
                    </View>
                  ) : (
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={styles.kcal}>{t.kcal}</Text>
                      <Muted>kcal</Muted>
                    </View>
                  )}
                </Pressable>
              );
            })}
        </View>
      ))}

      <View style={styles.notice}>
        <Ionicons name="information-circle-outline" size={20} color={kostColor} />
        <Text style={styles.noticeText}>
          Energibehovet är en uppskattning. Följ vikten några veckor och justera. Har du en sjukdom, är gravid eller har
          ett stört förhållande till mat: prata med en dietist eller ring 1177 först.
        </Text>
      </View>
    </ScrollView>
  );
}

function Today({ planId }: { planId: string }) {
  const plan = getDiet(planId)!;
  const d = useDietDay(plan)!;
  const eaten = d.meals.filter((m) => d.checked.includes(m.key));
  const value = {
    kcal: d.eatenKcal,
    protein: eaten.reduce((s, m) => s + m.macros.protein, 0),
    carbs: eaten.reduce((s, m) => s + m.macros.carbs, 0),
    fat: eaten.reduce((s, m) => s + m.macros.fat, 0),
  };

  return (
    <View style={{ gap: 12 }}>
      <Text style={styles.section}>Idag</Text>
      <Card style={styles.todayCard}>
        <Pressable onPress={() => router.push({ pathname: '/kost/[id]', params: { id: plan.id } })}>
          <Muted>
            {plan.name} · {plan.menus[d.menuIndex].name}
          </Muted>
        </Pressable>
        <View style={styles.kcalRow}>
          <BigNumber value={d.eatenKcal} unit={`av ${d.target.kcal} kcal`} />
        </View>
        <View style={{ height: 12 }} />
        <MacroBars target={d.target} value={value} />
        <View style={{ height: 14 }} />
        <Segment
          options={[
            { value: 'training', label: 'Träningsdag' },
            { value: 'rest', label: 'Vilodag' },
          ]}
          value={d.day}
          onChange={(v) => setDayType(d.key, v)}
        />
      </Card>
      {d.meals.map((m) => (
        <MealCard key={m.key} meal={m} done={d.checked.includes(m.key)} onToggle={() => toggleMeal(d.key, m.key)} />
      ))}
    </View>
  );
}

function ProfileCard() {
  const { profile } = useDietStore();
  if (!profile) {
    return (
      <Pressable onPress={() => router.push('/kost/profil')} style={({ pressed }) => [styles.prompt, pressed && { opacity: 0.85 }]}>
        <Ionicons name="body-outline" size={26} color={kostColor} />
        <View style={{ flex: 1 }}>
          <Text style={styles.promptTitle}>Räkna ut ditt behov</Text>
          <Muted>Fyll i längd, vikt och hur mycket du tränar så anpassas alla scheman efter dig.</Muted>
        </View>
        <Ionicons name="chevron-forward" size={22} color={kostColor} />
      </Pressable>
    );
  }
  return (
    <Pressable onPress={() => router.push('/kost/profil')} style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}>
      <View style={{ flex: 1 }}>
        <Muted>Ditt underhållsbehov</Muted>
        <BigNumber value={Math.round(tdee(profile) / 10) * 10} unit="kcal/dag" />
        <Muted>
          {profile.weightKg} kg · {profile.heightCm} cm · {ACTIVITY_LEVELS[profile.activity]?.name.toLowerCase()} aktivitet
        </Muted>
      </View>
      <Text style={styles.edit}>Ändra</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12, paddingBottom: 32 },
  section: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginTop: 8,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.card,
    borderRadius: 22,
    padding: 18,
  },
  activeCard: { borderLeftWidth: 4, borderLeftColor: kostColor },
  todayCard: { borderLeftWidth: 4, borderLeftColor: kostColor, padding: 18 },
  kcalRow: { flexDirection: 'row', alignItems: 'flex-end', marginTop: 2 },
  title: { color: colors.text, fontSize: 21, lineHeight: 22, fontFamily: fonts.displayHeavy, letterSpacing: -0.5, marginBottom: 2 },
  kcal: { color: kostColor, fontSize: 21, lineHeight: 22, fontFamily: fonts.display, letterSpacing: -0.5 },
  badge: { borderWidth: 1.5, borderColor: kostColor, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 },
  badgeText: { color: kostColor, fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  prompt: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: kostSoft,
    borderRadius: 20,
    padding: 16,
  },
  promptTitle: { color: colors.text, fontSize: 18, lineHeight: 21, fontFamily: fonts.display },
  edit: { color: kostColor, fontSize: 15, fontWeight: '700' },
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
});
