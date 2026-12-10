import { router } from 'expo-router';
import { StyleSheet, Text, TextStyle } from 'react-native';
import { colors } from '../lib/theme';

export function openLegal(doc: 'integritet' | 'villkor' | 'halsa') {
  router.push({ pathname: '/juridik/[doc]', params: { doc } });
}

/** "Användarvillkor · Integritetspolicy", krävs bl.a. på Premium-sidan av App Store. */
export function LegalLinks({ style, health }: { style?: TextStyle; health?: boolean }) {
  return (
    <Text style={[styles.row, style]}>
      <Text style={styles.link} onPress={() => openLegal('villkor')} accessibilityRole="link">
        Användarvillkor
      </Text>
      {'  ·  '}
      <Text style={styles.link} onPress={() => openLegal('integritet')} accessibilityRole="link">
        Integritetspolicy
      </Text>
      {health && (
        <>
          {'  ·  '}
          <Text style={styles.link} onPress={() => openLegal('halsa')} accessibilityRole="link">
            Hälsa och säkerhet
          </Text>
        </>
      )}
    </Text>
  );
}

const styles = StyleSheet.create({
  row: { color: colors.muted, fontSize: 13, textAlign: 'center' },
  link: { color: colors.muted, textDecorationLine: 'underline' },
});
