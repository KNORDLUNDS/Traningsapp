import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../lib/theme';

/**
 * Hälsovarningar som App Store och Google Play vill se i appar med träning, kost, fasta och rehab.
 * Texten är kort, och "Läs mer" öppnar hela sidan om hälsa och säkerhet (src/data/legal.ts).
 */
const TEXTS = {
  kost: 'Kostschemana är generella och ersätter inte en dietist. De passar inte vid sjukdom, graviditet eller ätstörning.',
  fasta:
    'Fasta passar inte om du är under 18, gravid eller ammar, har diabetes, har haft en ätstörning eller tar läkemedel som påverkas av mat. Fastor över 24 timmar bara efter samtal med vården. Bryt fastan om du mår dåligt.',
  utmaning:
    'Mycket krävande. Bara för friska vuxna som redan tränar regelbundet. Avbryt direkt vid bröstsmärta, yrsel eller andnöd som inte går över, och ring 112 vid akuta symtom.',
  recovery:
    'Programmen är för lindriga besvär och ersätter inte vården. Kontakta 1177 eller en fysioterapeut om skadan är ny och kraftig, inte blir bättre inom några veckor eller om du har något av varningstecknen.',
} as const;

export type HealthTopic = keyof typeof TEXTS;

export function HealthNotice({ topic }: { topic: HealthTopic }) {
  return (
    <View style={styles.box} accessibilityRole="summary">
      <Ionicons name="medkit-outline" size={20} color={colors.danger} />
      <Text style={styles.text}>
        {TEXTS[topic]}{' '}
        <Text style={styles.link} onPress={() => router.push({ pathname: '/juridik/[doc]', params: { doc: 'halsa' } })}>
          Läs mer
        </Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
    backgroundColor: 'rgba(255,92,92,0.08)',
    borderColor: 'rgba(255,92,92,0.35)',
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
  },
  text: { flex: 1, color: colors.text, fontSize: 13, lineHeight: 19 },
  link: { color: colors.accent, fontWeight: '700' },
});
