import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { DietPlan, getDiet } from '../data/diets';
import { getFastProtocol } from '../data/fasting';
import { useDietStore } from '../lib/dietStore';
import { fastHours, formatHms, formatHours, useFastStore, useNow } from '../lib/fastStore';
import {
  dateKey,
  DayType,
  DEFAULT_PROFILE,
  formatAmount,
  Macros,
  menuIndexFor,
  ScaledMeal,
  scaleMenu,
  targets,
} from '../lib/nutrition';
import { colors, fonts } from '../lib/theme';
import { Muted } from './ui';

/** Kosts egen accentfärg. */
export const kostColor = '#4f8f12';
export const kostSoft = '#eaf4dc';
const macroColors = { protein: '#f2603c', carbs: kostColor, fat: '#d9a400' };

/** Allt som behövs för att visa en dag i ett schema. */
export function useDietDay(plan: DietPlan | undefined, opts?: { day?: DayType; menu?: 0 | 1; date?: Date }) {
  const store = useDietStore();
  const date = opts?.date ?? new Date();
  const key = dateKey(date);
  const profile = store.profile ?? DEFAULT_PROFILE;
  const day: DayType = opts?.day ?? store.dayTypes[key] ?? 'training';
  const menuIndex = opts?.menu ?? menuIndexFor(date);
  if (!plan) return null;
  const target = targets(plan, profile, day);
  const { meals, total } = scaleMenu(plan.menus[menuIndex], day, target);
  const checked = store.checks[key] ?? [];
  const eaten = meals.filter((m) => checked.includes(m.key));
  const eatenKcal = Math.round(eaten.reduce((s, m) => s + m.macros.kcal, 0));
  const eatenProtein = Math.round(eaten.reduce((s, m) => s + m.macros.protein, 0));
  return { key, day, menuIndex, target, meals, total, checked, eatenKcal, eatenProtein, hasProfile: !!store.profile };
}

/** Tre staplar: protein, kolhydrater och fett. */
export function MacroBars({ target, value }: { target: Macros; value?: Macros }) {
  const rows: { label: string; key: keyof Omit<Macros, 'kcal'>; color: string }[] = [
    { label: 'Protein', key: 'protein', color: macroColors.protein },
    { label: 'Kolhydrater', key: 'carbs', color: macroColors.carbs },
    { label: 'Fett', key: 'fat', color: macroColors.fat },
  ];
  return (
    <View style={{ gap: 10 }}>
      {rows.map((r) => {
        const t = target[r.key];
        const v = value ? value[r.key] : t;
        const pct = t > 0 ? Math.min(1, v / t) : 0;
        return (
          <View key={r.key}>
            <View style={styles.macroHead}>
              <Text style={styles.macroLabel}>{r.label}</Text>
              <Text style={styles.macroValue}>
                {value ? `${Math.round(v)} / ` : ''}
                {t} g
              </Text>
            </View>
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${pct * 100}%`, backgroundColor: r.color }]} />
            </View>
          </View>
        );
      })}
    </View>
  );
}

/** Andel av energin från protein, kolhydrater och fett, som en delad stapel. */
export function MacroSplit({ m }: { m: Macros }) {
  const p = m.protein * 4;
  const c = m.carbs * 4;
  const f = m.fat * 9;
  const all = p + c + f || 1;
  const parts = [
    { v: p, color: macroColors.protein, label: 'P' },
    { v: c, color: macroColors.carbs, label: 'K' },
    { v: f, color: macroColors.fat, label: 'F' },
  ];
  return (
    <View>
      <View style={styles.split}>
        {parts.map((x) => (
          <View key={x.label} style={{ flex: x.v / all, backgroundColor: x.color }} />
        ))}
      </View>
      <View style={styles.splitLegend}>
        {parts.map((x) => (
          <Text key={x.label} style={styles.splitText}>
            <Text style={{ color: x.color, fontWeight: '800' }}>■ </Text>
            {x.label === 'P' ? 'Protein' : x.label === 'K' ? 'Kolhydrater' : 'Fett'} {Math.round((x.v / all) * 100)} %
          </Text>
        ))}
      </View>
    </View>
  );
}

/** En måltid med ingredienser. Går att bocka av när `onToggle` finns. */
export function MealCard({ meal, done, onToggle }: { meal: ScaledMeal; done?: boolean; onToggle?: () => void }) {
  return (
    <View style={[styles.meal, done && styles.mealDone]}>
      <View style={styles.mealHead}>
        <Text style={styles.mealTime}>{meal.time}</Text>
        <View style={{ flex: 1 }}>
          <Text style={styles.mealName}>
            {meal.name}
            {meal.trainingOnly ? <Text style={styles.trainingTag}>  TRÄNINGSDAG</Text> : null}
          </Text>
          <Text style={styles.mealMacros}>
            {Math.round(meal.macros.kcal)} kcal · {Math.round(meal.macros.protein)} g protein
          </Text>
        </View>
        {onToggle && (
          <Pressable onPress={onToggle} hitSlop={10} style={[styles.check, done && styles.checkOn]}>
            {done && <Ionicons name="checkmark" size={20} color={colors.accentText} />}
          </Pressable>
        )}
      </View>
      {meal.note && <Text style={styles.note}>{meal.note}</Text>}
      <View style={styles.items}>
        {meal.scaled.map((it) => (
          <View key={it.food} style={styles.itemRow}>
            <Text style={styles.itemAmount}>{formatAmount(it.amount, it.unit)}</Text>
            <Text style={styles.itemName}>{it.name}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

/** Väljare med två eller fler lägen. */
export function Segment<T extends string | number>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <View style={styles.segment}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable key={String(o.value)} onPress={() => onChange(o.value)} style={[styles.segBtn, on && styles.segOn]}>
            <Text style={[styles.segText, on && { color: colors.accentText }]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Kort på startsidan när ett kostschema är valt. */
export function KostHomeTile() {
  const { activeId } = useDietStore();
  const plan = getDiet(activeId);
  const d = useDietDay(plan);
  if (!plan || !d) return null;
  const pct = d.target.kcal ? Math.min(1, d.eatenKcal / d.target.kcal) : 0;
  return (
    <Pressable style={({ pressed }) => [styles.tile, pressed && { opacity: 0.85 }]} onPress={() => router.push('/kost')}>
      <View style={{ flex: 1 }}>
        <Muted>Kost idag · {d.day === 'training' ? 'träningsdag' : 'vilodag'}</Muted>
        <Text style={styles.tileName}>{plan.name}</Text>
        <Text style={styles.tileSub}>
          {d.checked.length} av {d.meals.length} måltider · {d.eatenProtein} g protein
        </Text>
        <View style={[styles.track, { marginTop: 10 }]}>
          <View style={[styles.fill, { width: `${pct * 100}%`, backgroundColor: kostColor }]} />
        </View>
      </View>
      <View style={{ alignItems: 'flex-end' }}>
        <Text style={styles.tileKcal}>{d.eatenKcal}</Text>
        <Muted>av {d.target.kcal} kcal</Muted>
      </View>
    </Pressable>
  );
}

/** Fasta: visar timern när en fasta pågår, annars en länk. `compact` för startsidan (bara när den pågår). */
export function FastTile({ compact }: { compact?: boolean }) {
  const { active } = useFastStore();
  if (!active) {
    if (compact) return null;
    return (
      <Pressable style={({ pressed }) => [styles.fastTile, pressed && { opacity: 0.85 }]} onPress={() => router.push('/kost/fasta')}>
        <Ionicons name="timer-outline" size={26} color={kostColor} />
        <View style={{ flex: 1 }}>
          <Text style={styles.fastTitle}>Fasta</Text>
          <Muted>Fastetimer från 12 timmar till 3 dygn</Muted>
        </View>
        <Ionicons name="chevron-forward" size={22} color={kostColor} />
      </Pressable>
    );
  }
  return <RunningFastTile />;
}

function RunningFastTile() {
  const { active } = useFastStore();
  const now = useNow();
  if (!active) return null;
  const h = fastHours(active, now);
  const done = h >= active.targetHours;
  const pct = Math.min(1, h / active.targetHours);
  const name = getFastProtocol(active.protocolId)?.name ?? `${active.targetHours} h`;
  return (
    <Pressable style={({ pressed }) => [styles.tile, pressed && { opacity: 0.85 }]} onPress={() => router.push('/kost/fasta')}>
      <View style={{ flex: 1 }}>
        <Muted>Fasta pågår · {name}</Muted>
        <Text style={[styles.fastClock, done && { color: kostColor }]}>{formatHms(h)}</Text>
        <View style={[styles.track, { marginTop: 8 }]}>
          <View style={[styles.fill, { width: `${pct * 100}%`, backgroundColor: kostColor }]} />
        </View>
        <Text style={styles.tileSub}>
          {done ? 'Målet nått!' : `${formatHours(active.targetHours - h)} kvar av ${active.targetHours} h`}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fastTile: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.card, borderRadius: 20, padding: 16 },
  fastTitle: { color: colors.text, fontSize: 18, lineHeight: 21, fontFamily: fonts.display },
  fastClock: { color: colors.text, fontSize: 32, lineHeight: 35, fontFamily: fonts.displayHeavy, letterSpacing: -0.5, fontVariant: ['tabular-nums'] },
  macroHead: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  macroLabel: { color: colors.text, fontSize: 14, fontWeight: '600' },
  macroValue: { color: colors.muted, fontSize: 14, fontVariant: ['tabular-nums'] },
  track: { height: 8, borderRadius: 4, backgroundColor: colors.cardAlt, overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4 },
  split: { flexDirection: 'row', height: 12, borderRadius: 6, overflow: 'hidden', gap: 2 },
  splitLegend: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 8 },
  splitText: { color: colors.muted, fontSize: 13 },
  meal: { backgroundColor: colors.card, borderRadius: 20, padding: 16, gap: 8 },
  mealDone: { opacity: 0.55 },
  mealHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  mealTime: { color: kostColor, fontSize: 16, fontFamily: fonts.display, width: 52 },
  mealName: { color: colors.text, fontSize: 16, lineHeight: 19, fontFamily: fonts.display },
  trainingTag: { color: colors.accent, fontSize: 11, fontFamily: undefined, fontWeight: '800', letterSpacing: 1 },
  mealMacros: { color: colors.muted, fontSize: 13, marginTop: 1 },
  check: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: kostColor,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkOn: { backgroundColor: kostColor },
  note: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  items: { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 8, gap: 4 },
  itemRow: { flexDirection: 'row', gap: 10 },
  itemAmount: { color: colors.text, fontSize: 15, fontWeight: '700', width: 72, fontVariant: ['tabular-nums'] },
  itemName: { color: colors.text, fontSize: 15, flex: 1 },
  segment: { flexDirection: 'row', backgroundColor: colors.card, borderRadius: 14, padding: 4, gap: 4 },
  segBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  segOn: { backgroundColor: kostColor },
  segText: { color: colors.text, fontSize: 14, fontWeight: '700' },
  tile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.card,
    borderRadius: 22,
    padding: 18,
    borderLeftWidth: 4,
    borderLeftColor: kostColor,
  },
  tileName: { color: colors.text, fontSize: 21, lineHeight: 22, fontFamily: fonts.displayHeavy, letterSpacing: -0.5 },
  tileSub: { color: colors.muted, fontSize: 14, marginTop: 2 },
  tileKcal: { color: kostColor, fontSize: 27, lineHeight: 30, fontFamily: fonts.display, letterSpacing: -0.5 },
});
