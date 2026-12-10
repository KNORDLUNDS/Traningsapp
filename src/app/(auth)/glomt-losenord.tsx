import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { AuthScreen, EmailInput, ErrorBox, PrimaryButton, TextLink } from '../../components/authUi';
import { useAuth } from '../../lib/auth';
import { normalizeEmail } from '../../lib/authApi';

export default function GlomtLosenord() {
  const params = useLocalSearchParams<{ email?: string }>();
  const { requestPasswordReset } = useAuth();
  const [email, setEmail] = useState(params.email ?? '');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    setError(null);
    const c = normalizeEmail(email);
    if (!c) {
      setError('Skriv en giltig mejladress.');
      return;
    }
    setBusy(true);
    try {
      await requestPasswordReset(c);
      router.push({ pathname: '/verifiera', params: { email: c, purpose: 'recovery' } });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Något gick fel. Försök igen.');
    }
    setBusy(false);
  }

  return (
    <AuthScreen
      title="Glömt lösenordet?"
      subtitle="Skriv mejladressen du registrerade dig med, så skickar vi en kod. Sedan väljer du ett nytt lösenord."
    >
      <View style={{ gap: 14 }}>
        <EmailInput value={email} onChangeText={setEmail} />
      </View>
      <ErrorBox message={error} />
      <PrimaryButton title="Skicka kod" onPress={submit} busy={busy} />
      <TextLink title="Tillbaka till inloggning" onPress={() => router.back()} />
    </AuthScreen>
  );
}
