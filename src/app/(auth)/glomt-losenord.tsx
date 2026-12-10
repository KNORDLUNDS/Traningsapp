import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { AuthScreen, ContactInput, ContactToggle, ErrorBox, PrimaryButton, TextLink } from '../../components/authUi';
import { useAuth } from '../../lib/auth';
import { ContactKind, normalizeContact } from '../../lib/authApi';

export default function GlomtLosenord() {
  const params = useLocalSearchParams<{ kind?: ContactKind }>();
  const { requestPasswordReset } = useAuth();
  const [kind, setKind] = useState<ContactKind>(params.kind === 'phone' ? 'phone' : 'email');
  const [contact, setContact] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    setError(null);
    const c = normalizeContact(kind, contact);
    if (!c) {
      setError(kind === 'email' ? 'Skriv en giltig mejladress.' : 'Skriv ett giltigt telefonnummer, t.ex. 070-123 45 67.');
      return;
    }
    setBusy(true);
    try {
      await requestPasswordReset(c);
      router.push({ pathname: '/verifiera', params: { kind: c.kind, value: c.value, purpose: 'recovery' } });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Något gick fel. Försök igen.');
    }
    setBusy(false);
  }

  return (
    <AuthScreen
      title="Glömt lösenordet?"
      subtitle="Skriv mejladressen eller numret du registrerade dig med, så skickar vi en kod. Sedan väljer du ett nytt lösenord."
    >
      <ContactToggle
        value={kind}
        onChange={(k) => {
          setKind(k);
          setContact('');
        }}
      />
      <View style={{ gap: 14 }}>
        <ContactInput kind={kind} value={contact} onChangeText={setContact} />
      </View>
      <ErrorBox message={error} />
      <PrimaryButton title="Skicka kod" onPress={submit} busy={busy} />
      <TextLink title="Tillbaka till inloggning" onPress={() => router.back()} />
    </AuthScreen>
  );
}
