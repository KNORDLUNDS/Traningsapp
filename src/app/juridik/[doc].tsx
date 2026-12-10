import { Stack, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Muted } from '../../components/ui';
import { LEGAL_UPDATED, legalDocs } from '../../data/legal';
import { colors, fonts, formatDate } from '../../lib/theme';

/** Integritetspolicy, användarvillkor och hälsoinformation. Nås även utloggad (från registreringen). */
export default function Juridik() {
  const { doc } = useLocalSearchParams<{ doc: string }>();
  const d = legalDocs[doc as keyof typeof legalDocs];
  if (!d) {
    return (
      <View style={styles.container}>
        <Muted>Sidan finns inte.</Muted>
      </View>
    );
  }
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Stack.Screen options={{ title: d.title }} />
      <Text style={styles.title}>{d.title}</Text>
      <Muted>Senast uppdaterad {formatDate(LEGAL_UPDATED)}</Muted>
      <Text style={styles.body}>{d.intro}</Text>
      {d.sections.map((s) => (
        <View key={s.heading} style={{ gap: 6 }}>
          <Text style={styles.heading}>{s.heading}</Text>
          {s.paragraphs.map((p, i) => (
            <Text key={i} style={styles.body}>
              {p}
            </Text>
          ))}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 14, paddingBottom: 48 },
  title: { color: colors.text, fontSize: 34, lineHeight: 38, fontFamily: fonts.displayHeavy, textTransform: 'uppercase' },
  heading: { color: colors.text, fontSize: 17, fontWeight: '700', marginTop: 6 },
  body: { color: colors.text, fontSize: 15, lineHeight: 22 },
});
