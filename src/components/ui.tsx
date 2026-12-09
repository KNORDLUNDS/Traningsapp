import { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { colors, fonts } from '../lib/theme';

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
  const bg = variant === 'primary' ? colors.accent : variant === 'danger' ? colors.danger : colors.cardAlt;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [styles.button, { backgroundColor: bg, opacity: disabled ? 0.4 : pressed ? 0.75 : 1 }]}
    >
      <Text style={styles.buttonText}>{title}</Text>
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
    borderRadius: 20,
    padding: 16,
  },
  button: {
    paddingVertical: 15,
    paddingHorizontal: 18,
    borderRadius: 14,
    alignItems: 'center',
  },
  buttonText: { color: colors.accentText, fontSize: 16, fontWeight: '700' },
  h1: { color: colors.text, fontSize: 34, lineHeight: 36, fontFamily: fonts.displayHeavy, textTransform: 'uppercase' },
  h2: { color: colors.text, fontSize: 22, lineHeight: 26, fontFamily: fonts.display },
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
  big: { color: colors.text, fontSize: 34, lineHeight: 38, fontFamily: fonts.display },
  bigUnit: { color: colors.muted, fontSize: 17, fontFamily: fonts.display },
});
