import { useLocalSearchParams } from 'expo-router';
import { Paywall } from '../components/premiumUi';
import { PREMIUM_AREAS } from '../data/premium';

/** Premium-sidan. ?omrade=kost visar varför man hamnade här. */
export default function PremiumScreen() {
  const { omrade } = useLocalSearchParams<{ omrade?: string }>();
  return <Paywall area={PREMIUM_AREAS.find((a) => a.route === omrade) ?? null} />;
}
