import { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { colors, fonts, shadow } from '../lib/theme';

export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  disabled,
}: {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
}) {
  const bg = variant === 'primary' ? colors.accent : variant === 'danger' ? colors.danger : colors.card;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        variant === 'secondary' && styles.secondary,
        { backgroundColor: bg, opacity: disabled ? 0.4 : pressed ? 0.75 : 1 },
      ]}
    >
      <Text style={[styles.buttonText, variant === 'secondary' && { color: colors.text }]}>{title}</Text>
    </Pressable>
  );
}

export function H1({ children }: { children: ReactNode }) {
  return <Text style={styles.h1}>{children}</Text>;
}

export function H2({ children }: { children: ReactNode }) {
  return <Text style={styles.h2}>{children}</Text>;
}

export function Muted({ children }: { children: ReactNode }) {
  return <Text style={styles.muted}>{children}</Text>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 24,
    padding: 18,
    ...shadow,
  },
  button: {
    paddingVertical: 15,
    paddingHorizontal: 18,
    borderRadius: 999,
    alignItems: 'center',
  },
  secondary: { borderWidth: 1, borderColor: colors.border },
  buttonText: { color: colors.accentText, fontSize: 16, fontWeight: '700' },
  h1: { color: colors.text, fontSize: 27, lineHeight: 29, fontFamily: fonts.displayHeavy, letterSpacing: -0.5 },
  h2: { color: colors.text, fontSize: 18, lineHeight: 21, fontFamily: fonts.display },
  muted: { color: colors.muted, fontSize: 14 },
});

/** Stor siffra med liten enhet, t.ex. "12,4 km". */
export function BigNumber({ value, unit, color }: { value: string | number; unit?: string; color?: string }) {
  return (
    <Text style={[bigStyles.big, color ? { color } : null]}>
      {value}
      {unit ? <Text style={bigStyles.bigUnit}> {unit}</Text> : null}
    </Text>
  );
}

const bigStyles = StyleSheet.create({
  big: { color: colors.text, fontSize: 36, lineHeight: 42, fontFamily: fonts.display, letterSpacing: -1.2 },
  bigUnit: { color: colors.muted, fontSize: 15, fontFamily: fonts.medium, letterSpacing: 0 },
});
