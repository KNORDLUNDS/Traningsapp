import { router } from 'expo-router';
import { ReactElement, ReactNode, useState } from 'react';
import { ActivityIndicator, Linking, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { FREE_FEATURES, PREMIUM_AREAS, PREMIUM_PRICE_LABEL, PREMIUM_PRICE_SEK, PremiumArea, premiumAreaForRoute } from '../data/premium';
import { billingTestMode, usePremium } from '../lib/premium';
import { LegalLinks } from './LegalLinks';
import { colors, formatDate } from '../lib/theme';
import { Button, Card } from './ui';

const GOLD = '#f5c451';

/**
 * Låser en skärm bakom Premium. Används automatiskt för alla skärmar under PREMIUM_AREAS
 * via premiumScreenLayout, men kan också läggas runt en enskild del av en skärm.
 */
export function PremiumGate({ area, children }: { area?: PremiumArea | null; children: ReactNode }) {
  const { ready, active } = usePremium();
  if (!ready) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }
  if (active) return <>{children}</>;
  return <Paywall area={area ?? null} />;
}

/**
 * Lägg på en navigator (Stack eller Tabs) som `screenLayout={premiumScreenLayout}` så låses
 * alla skärmar vars namn börjar med ett Premium-område (t.ex. "kost/...", "utmaningar/...").
 */
export function premiumScreenLayout({
  children,
  route,
}: {
  children: ReactElement;
  route: { name: string; params?: object };
}) {
  const area = premiumAreaForRoute(route.name, route.params);
  if (!area) return children;
  return <PremiumGate area={area}>{children}</PremiumGate>;
}

/** Premium-sidan: vad som ingår, pris och köp. Visas också i stället för låsta skärmar. */
export function Paywall({ area }: { area: PremiumArea | null }) {
  const premium = usePremium();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Något gick fel. Försök igen.');
    } finally {
      setBusy(false);
    }
  }

  if (premium.active) return <ActivePremium />;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.hero}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>PREMIUM</Text>
        </View>
        <Text style={styles.title}>{area ? `${area.title} ingår i Premium` : 'Lås upp allt'}</Text>
        <Text style={styles.lead}>
          {area
            ? `${area.description} Med Premium får du tillgång till allt i appen.`
            : 'Utmaningar, kost och recovery ingår i Premium. Löpning, styrketräning och Julkalendern är alltid gratis.'}
        </Text>
        <View style={styles.priceRow}>
          <Text style={styles.price}>{PREMIUM_PRICE_SEK} kr</Text>
          <Text style={styles.per}>/månad</Text>
        </View>
      </View>

      <Card>
        <Text style={styles.sectionTitle}>Med Premium</Text>
        {PREMIUM_AREAS.map((a) => (
          <Feature key={a.route} title={a.title} description={a.description} mark="★" markColor={GOLD} />
        ))}
        <Feature title="Allt nytt" description="Nya utmaningar och funktioner ingår utan extra kostnad." mark="★" markColor={GOLD} />
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Alltid gratis</Text>
        {FREE_FEATURES.map((f) => (
          <Feature key={f.title} title={f.title} description={f.description} mark="✓" markColor={colors.success} />
        ))}
      </Card>

      {billingTestMode && (
        <View style={styles.banner}>
          <Text style={styles.bannerText}>
            Testläge: betalning via App Store och Google Play är inte inkopplad än. Premium startas gratis och bara i den
            här telefonen, så att du kan prova hur det fungerar.
          </Text>
        </View>
      )}

      <Button title={`Starta Premium · ${PREMIUM_PRICE_LABEL}`} onPress={() => run(premium.subscribe)} disabled={busy} />
      {error && <Text style={styles.error}>{error}</Text>}
      <Text style={styles.small}>
        {PREMIUM_PRICE_LABEL}, förnyas automatiskt varje månad tills du säger upp den. Betalningen dras från ditt Apple-
        eller Google-konto. Säg upp senast 24 timmar innan perioden tar slut i kontots prenumerationsinställningar, du
        behåller Premium perioden ut.
      </Text>
      <Button title="Återställ köp" variant="secondary" onPress={() => run(premium.refresh)} disabled={busy} />
      <LegalLinks />
      {area && <Button title="Inte nu" variant="secondary" onPress={() => goBack()} disabled={busy} />}
    </ScrollView>
  );
}

function ActivePremium() {
  const premium = usePremium();
  const [busy, setBusy] = useState(false);
  const end = premium.periodEnd ? formatDate(premium.periodEnd) : '';

  async function run(action: () => Promise<void>) {
    setBusy(true);
    try {
      await action();
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.hero}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>PREMIUM</Text>
        </View>
        <Text style={styles.title}>Du har Premium</Text>
        <Text style={styles.lead}>
          {premium.willRenew
            ? `Förnyas ${end} för ${PREMIUM_PRICE_LABEL}.`
            : `Uppsagd. Du har tillgång till allt till och med ${end}.`}
        </Text>
      </View>
      <Card>
        <Text style={styles.sectionTitle}>Det här har du tillgång till</Text>
        {PREMIUM_AREAS.map((a) => (
          <Feature key={a.route} title={a.title} description={a.description} mark="★" markColor={GOLD} />
        ))}
        {FREE_FEATURES.map((f) => (
          <Feature key={f.title} title={f.title} description={f.description} mark="✓" markColor={colors.success} />
        ))}
      </Card>
      {premium.source === 'test' ? (
        premium.willRenew ? (
          <Button title="Avsluta Premium" variant="secondary" onPress={() => run(premium.cancel)} disabled={busy} />
        ) : (
          <Button title="Fortsätt med Premium" onPress={() => run(premium.resume)} disabled={busy} />
        )
      ) : (
        <Button title="Hantera prenumeration" variant="secondary" onPress={openStoreSubscriptions} />
      )}
      <LegalLinks />
    </ScrollView>
  );
}

/** Liten ruta för Min träning: visar om man har Premium och leder till Premium-sidan. */
export function PremiumCard() {
  const { ready, active, willRenew, periodEnd } = usePremium();
  if (!ready) return null;
  return (
    <Card>
      <View style={{ gap: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>PREMIUM</Text>
          </View>
          <Text style={{ color: colors.text, fontSize: 16, fontWeight: '600' }}>{active ? 'Aktiv' : 'Gratis'}</Text>
        </View>
        <Text style={{ color: colors.muted, fontSize: 14, lineHeight: 19 }}>
          {active
            ? willRenew
              ? `Förnyas ${periodEnd ? formatDate(periodEnd) : ''}.`
              : `Uppsagd, gäller till ${periodEnd ? formatDate(periodEnd) : ''}.`
            : `Utmaningar, kost och recovery ingår i Premium för ${PREMIUM_PRICE_LABEL}.`}
        </Text>
        <Button
          title={active ? 'Visa Premium' : 'Lås upp Premium'}
          variant={active ? 'secondary' : 'primary'}
          onPress={() => router.push('/premium')}
        />
      </View>
    </Card>
  );
}

function Feature({ title, description, mark, markColor }: { title: string; description: string; mark: string; markColor: string }) {
  return (
    <View style={styles.feature}>
      <Text style={[styles.mark, { color: markColor }]}>{mark}</Text>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={styles.featureTitle}>{title}</Text>
        <Text style={styles.featureText}>{description}</Text>
      </View>
    </View>
  );
}

function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

function openStoreSubscriptions() {
  Linking.openURL(
    Platform.OS === 'ios'
      ? 'https://apps.apple.com/account/subscriptions'
      : 'https://play.google.com/store/account/subscriptions',
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
  container: { padding: 16, gap: 12, paddingBottom: 40, backgroundColor: colors.bg, flexGrow: 1 },
  hero: { alignItems: 'center', gap: 10, paddingVertical: 12 },
  badge: { backgroundColor: GOLD, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  badgeText: { color: '#1a1400', fontSize: 12, fontWeight: '800', letterSpacing: 1 },
  title: { color: colors.text, fontSize: 24, fontWeight: '700', textAlign: 'center' },
  lead: { color: colors.muted, fontSize: 15, lineHeight: 21, textAlign: 'center' },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 4, marginTop: 4 },
  price: { color: colors.text, fontSize: 36, fontWeight: '800' },
  per: { color: colors.muted, fontSize: 16 },
  sectionTitle: { color: colors.text, fontSize: 17, fontWeight: '700', marginBottom: 4 },
  feature: { flexDirection: 'row', gap: 10, paddingVertical: 6 },
  mark: { fontSize: 16, width: 18, textAlign: 'center', marginTop: 1 },
  featureTitle: { color: colors.text, fontSize: 15, fontWeight: '600' },
  featureText: { color: colors.muted, fontSize: 14, lineHeight: 19 },
  banner: { backgroundColor: '#ffb02026', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: '#ffb02066' },
  bannerText: { color: '#ffd27a', fontSize: 13, lineHeight: 18 },
  error: { color: colors.danger, fontSize: 14 },
  small: { color: colors.muted, fontSize: 12, lineHeight: 17, textAlign: 'center' },
});
