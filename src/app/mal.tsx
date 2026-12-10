import { router } from 'expo-router';
import { ReactNode, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Card } from '../components/ui';
import {
  DAYS_OPTIONS,
  GOAL_TEXT_MAX,
  Goals,
  LEVELS,
  LevelId,
  MAIN_GOALS,
  MINUTES_OPTIONS,
  MainGoalId,
  daysLabel,
  goalHeadline,
  levelTitle,
  mainGoal,
  suggestedSports,
  suggestions,
} from '../data/goals';
import { useAuth } from '../lib/auth';
import { useGoals } from '../lib/goals';
import { SPORTS } from '../lib/profileTypes';
import { useStore } from '../lib/store';
import { colors } from '../lib/theme';

const QUESTIONS = 6;

/**
 * Frågor om träningsmålen. Visas direkt efter att man skapat ett konto (och går inte att
 * backa förbi), och går att öppna igen från "Mina mål" på startsidan för att ändra svaren.
 */
export default function Mal() {
  const { user } = useAuth();
  const { goals, needsGoals, saveGoals, skip } = useGoals();
  const { setActiveSplit, activeSplitId } = useStore();
  const onboarding = needsGoals;

  const [step, setStep] = useState(0);
  const [main, setMain] = useState<MainGoalId | null>(goals?.main ?? null);
  const [extra, setExtra] = useState<MainGoalId[]>(goals?.extra ?? []);
  const [level, setLevel] = useState<LevelId | null>(goals?.level ?? null);
  const [days, setDays] = useState<number | null>(goals?.daysPerWeek ?? null);
  const [minutes, setMinutes] = useState<number | null>(goals?.minutesPerSession ?? null);
  const [sports, setSports] = useState<string[] | null>(goals?.sports ?? null);
  const [text, setText] = useState(goals?.text ?? '');
  const [saved, setSaved] = useState<Goals | null>(null);
  const [busy, setBusy] = useState(false);
  const [chosenSplit, setChosenSplit] = useState<string | null>(null);

  const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const leave = () => (router.canGoBack() ? router.back() : router.replace('/'));

  function next() {
    // Föreslå träningsformer utifrån målen första gången man kommer till den frågan.
    if (step === 3 && sports === null && main) setSports(suggestedSports(main, extra));
    setStep((s) => s + 1);
  }

  function finish() {
    if (!main || !level || !days || !minutes) return;
    const g: Goals = {
      main,
      extra: extra.filter((x) => x !== main),
      level,
      daysPerWeek: days,
      minutesPerSession: minutes,
      sports: sports ?? suggestedSports(main, extra),
      text: text.trim().slice(0, GOAL_TEXT_MAX),
      answeredAt: new Date().toISOString(),
    };
    // Visa förslagen först och spara sedan, annars byter appen skärm innan förslagen syns.
    setSaved(g);
  }

  async function done() {
    if (!saved) return;
    setBusy(true);
    await saveGoals(saved);
    if (onboarding) router.replace('/');
    else leave();
  }

  async function skipAll() {
    await skip();
    router.replace('/');
  }

  if (saved) {
    const list = suggestions(saved);
    return (
      <Frame
        title="Så här kommer du igång"
        subtitle={`Ditt mål: ${goalHeadline(saved)}. ${levelTitle(saved.level)}, ${daysLabel(saved.daysPerWeek)} pass i veckan à ${saved.minutesPerSession} min.`}
        footer={<Button title={onboarding ? 'Börja träna' : 'Spara'} onPress={done} disabled={busy} />}
      >
        {list.map((s) => (
          <Card key={s.title}>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <Text style={{ fontSize: 26 }}>{s.icon}</Text>
              <View style={{ flex: 1, gap: 6 }}>
                <Text style={styles.cardTitle}>{s.title}</Text>
                <Text style={styles.cardText}>{s.text}</Text>
                {s.splitId &&
                  (chosenSplit === s.splitId || (activeSplitId === s.splitId && !chosenSplit) ? (
                    <Text style={styles.okText}>✓ Vald som din split</Text>
                  ) : (
                    <SmallButton
                      title={s.action ?? 'Välj'}
                      onPress={() => {
                        setActiveSplit(s.splitId!);
                        setChosenSplit(s.splitId!);
                      }}
                    />
                  ))}
                {s.route && !onboarding && <SmallButton title={s.action ?? 'Öppna'} onPress={() => router.push(s.route as never)} />}
              </View>
            </View>
          </Card>
        ))}
        <Text style={styles.muted}>Du kan ändra dina svar när du vill under "Mina mål" på startsidan.</Text>
        <Pressable onPress={() => setSaved(null)} hitSlop={8}>
          <Text style={styles.link}>Ändra svaren</Text>
        </Pressable>
      </Frame>
    );
  }

  const canNext = [main !== null, true, level !== null, days !== null && minutes !== null, (sports ?? []).length > 0, true][step];
  const footer = (
    <View style={{ gap: 12 }}>
      <Button title={step === QUESTIONS - 1 ? 'Visa mitt upplägg' : 'Nästa'} onPress={step === QUESTIONS - 1 ? finish : next} disabled={!canNext || busy} />
      <View style={styles.footerRow}>
        {step > 0 ? (
          <Pressable onPress={() => setStep((s) => s - 1)} hitSlop={8}>
            <Text style={styles.link}>Tillbaka</Text>
          </Pressable>
        ) : (
          <View />
        )}
        {onboarding ? (
          <Pressable onPress={skipAll} hitSlop={8}>
            <Text style={styles.mutedLink}>Hoppa över</Text>
          </Pressable>
        ) : (
          <Pressable onPress={leave} hitSlop={8}>
            <Text style={styles.mutedLink}>Avbryt</Text>
          </Pressable>
        )}
      </View>
    </View>
  );

  const firstName = (user?.name ?? '').trim().split(/\s+/)[0];

  return (
    <Frame
      progress={(step + 1) / QUESTIONS}
      eyebrow={`Fråga ${step + 1} av ${QUESTIONS}`}
      title={
        [
          onboarding && firstName ? `Välkommen ${firstName}! Vad är ditt främsta mål?` : 'Vad är ditt främsta mål med träningen?',
          'Vill du få ut något mer?',
          'Hur van är du vid att träna?',
          'Hur mycket tid har du?',
          'Vad vill du träna?',
          'Har du ett konkret mål?',
        ][step]
      }
      subtitle={
        [
          onboarding ? 'Några snabba frågor så att appen kan föreslå ett upplägg som passar dig.' : 'Välj det som är viktigast just nu.',
          'Välj så många du vill, eller inget.',
          undefined,
          'Räkna med det du hinner en vanlig vecka.',
          'Vi har valt det som passar dina mål. Ändra om du vill.',
          'Ett mål med siffror eller datum är lättare att följa. Det syns som "Mitt mål just nu" i din profil.',
        ][step]
      }
      footer={footer}
    >
      {step === 0 &&
        MAIN_GOALS.map((g) => (
          <Option key={g.id} icon={g.icon} title={g.title} description={g.description} selected={main === g.id} onPress={() => setMain(g.id)} />
        ))}

      {step === 1 &&
        MAIN_GOALS.filter((g) => g.id !== main).map((g) => (
          <Option key={g.id} icon={g.icon} title={g.title} selected={extra.includes(g.id)} multi onPress={() => setExtra((e) => toggle(e, g.id))} />
        ))}

      {step === 2 &&
        LEVELS.map((l) => (
          <Option key={l.id} title={l.title} description={l.description} selected={level === l.id} onPress={() => setLevel(l.id)} />
        ))}

      {step === 3 && (
        <>
          <Text style={styles.label}>Pass i veckan</Text>
          <View style={styles.pills}>
            {DAYS_OPTIONS.map((d) => (
              <Pill key={d} title={daysLabel(d)} selected={days === d} onPress={() => setDays(d)} />
            ))}
          </View>
          <View style={{ height: 8 }} />
          <Text style={styles.label}>Minuter per pass</Text>
          <View style={styles.pills}>
            {MINUTES_OPTIONS.map((m) => (
              <Pill key={m} title={m === 90 ? '90+' : String(m)} selected={minutes === m} onPress={() => setMinutes(m)} />
            ))}
          </View>
        </>
      )}

      {step === 4 &&
        SPORTS.map((s) => (
          <Option key={s.id} icon={s.icon} title={s.name} selected={(sports ?? []).includes(s.id)} multi onPress={() => setSports((x) => toggle(x ?? [], s.id))} />
        ))}

      {step === 5 && (
        <>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder={main ? mainGoal(main).example : 'T.ex. springa en mil under 50 minuter'}
            placeholderTextColor={colors.muted}
            maxLength={GOAL_TEXT_MAX}
            multiline
            style={styles.input}
            accessibilityLabel="Mitt mål"
          />
          <Text style={styles.muted}>Inget konkret mål än? Lämna tomt så används "{main ? mainGoal(main).title : ''}".</Text>
        </>
      )}
    </Frame>
  );
}

function Frame({
  progress,
  eyebrow,
  title,
  subtitle,
  footer,
  children,
}: {
  progress?: number;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  footer: ReactNode;
  children: ReactNode;
}) {
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {progress !== undefined && (
          <View style={styles.track}>
            <View style={[styles.bar, { width: `${Math.round(progress * 100)}%` }]} />
          </View>
        )}
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <View style={{ gap: 6 }}>
            {eyebrow && <Text style={styles.eyebrow}>{eyebrow}</Text>}
            <Text style={styles.title}>{title}</Text>
            {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
          </View>
          <View style={{ gap: 10 }}>{children}</View>
        </ScrollView>
        <View style={styles.footer}>{footer}</View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Option({
  icon,
  title,
  description,
  selected,
  multi,
  onPress,
}: {
  icon?: string;
  title: string;
  description?: string;
  selected: boolean;
  multi?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole={multi ? 'checkbox' : 'radio'}
      accessibilityState={multi ? { checked: selected } : { selected }}
      style={({ pressed }) => [styles.option, selected && styles.optionSelected, pressed && { opacity: 0.8 }]}
    >
      {icon && <Text style={styles.optionIcon}>{icon}</Text>}
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={styles.optionTitle}>{title}</Text>
        {description && <Text style={styles.muted}>{description}</Text>}
      </View>
      <View style={[multi ? styles.check : styles.radio, selected && styles.markOn]}>
        {selected && <Text style={styles.markText}>✓</Text>}
      </View>
    </Pressable>
  );
}

function Pill({ title, selected, onPress }: { title: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      style={[styles.pill, selected && styles.optionSelected]}
    >
      <Text style={[styles.pillText, selected && { color: colors.text }]}>{title}</Text>
    </Pressable>
  );
}

function SmallButton({ title, onPress }: { title: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.small, pressed && { opacity: 0.75 }]}>
      <Text style={styles.smallText}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { padding: 20, gap: 20, paddingBottom: 24 },
  track: { height: 4, backgroundColor: colors.cardAlt, marginHorizontal: 20, marginTop: 8, borderRadius: 2, overflow: 'hidden' },
  bar: { height: 4, backgroundColor: colors.accent },
  eyebrow: { color: colors.accent, fontSize: 13, fontWeight: '700', letterSpacing: 0.5, textTransform: 'uppercase' },
  title: { color: colors.text, fontSize: 26, fontWeight: '700' },
  subtitle: { color: colors.muted, fontSize: 15, lineHeight: 21 },
  footer: { padding: 20, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.bg },
  footerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 14,
  },
  optionSelected: { borderColor: colors.accent, backgroundColor: colors.accentSoft },
  optionIcon: { fontSize: 24 },
  optionTitle: { color: colors.text, fontSize: 16, fontWeight: '600' },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  check: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  markOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  markText: { color: colors.accentText, fontSize: 12, fontWeight: '800' },
  label: { color: colors.muted, fontSize: 13, fontWeight: '600' },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pill: {
    minWidth: 56,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    alignItems: 'center',
  },
  pillText: { color: colors.muted, fontSize: 17, fontWeight: '700' },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 14,
    color: colors.text,
    fontSize: 16,
    minHeight: 90,
    textAlignVertical: 'top',
  },
  cardTitle: { color: colors.text, fontSize: 16, fontWeight: '700' },
  cardText: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  okText: { color: colors.success, fontSize: 14, fontWeight: '600' },
  small: { alignSelf: 'flex-start', backgroundColor: colors.accent, borderRadius: 10, paddingVertical: 8, paddingHorizontal: 12, marginTop: 2 },
  smallText: { color: colors.accentText, fontSize: 14, fontWeight: '600' },
  muted: { color: colors.muted, fontSize: 14 },
  link: { color: colors.accent, fontSize: 15, fontWeight: '600', textAlign: 'center' },
  mutedLink: { color: colors.muted, fontSize: 15 },
});
