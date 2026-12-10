import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { AuthScreen, ContactInput, ContactToggle, ErrorBox, PasswordInput, PrimaryButton, SwitchPrompt, TextLink } from '../../components/authUi';
import { useAuth } from '../../lib/auth';
import { AuthError, ContactKind, normalizeContact } from '../../lib/authApi';

export default function LoggaIn() {
  const { signIn, resendCode } = useAuth();
  const [kind, setKind] = useState<ContactKind>('email');
  const [contact, setContact] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    setError(null);
    const c = normalizeContact(kind, contact);
    if (!c) {
      setError(kind === 'email' ? 'Skriv en giltig mejladress.' : 'Skriv ett giltigt telefonnummer, t.ex. 070-123 45 67.');
      return;
    }
    if (!password) {
      setError('Skriv ditt lösenord.');
      return;
    }
    setBusy(true);
    try {
      await signIn(c, password);
      // Inloggad: appen byter själv till startsidan.
    } catch (e) {
      if (e instanceof AuthError && e.kind === 'not_confirmed') {
        // Kontot skapades men bekräftades aldrig. Skicka en ny kod och låt användaren ange den.
        await resendCode(c, 'signup').catch(() => {});
        router.push({ pathname: '/verifiera', params: { kind: c.kind, value: c.value, purpose: 'signup' } });
      } else {
        setError(e instanceof Error ? e.message : 'Något gick fel. Försök igen.');
      }
    }
    setBusy(false);
  }

  return (
    <AuthScreen title="Logga in" subtitle="Välkommen tillbaka. Logga in med mejl eller telefonnummer.">
      <ContactToggle
        value={kind}
        onChange={(k) => {
          setKind(k);
          setContact('');
          setError(null);
        }}
      />
      <View style={{ gap: 14 }}>
        <ContactInput kind={kind} value={contact} onChangeText={setContact} />
        <PasswordInput value={password} onChangeText={setPassword} onSubmitEditing={submit} returnKeyType="go" />
        <TextLink
          title="Glömt lösenordet?"
          align="left"
          onPress={() => router.push({ pathname: '/glomt-losenord', params: { kind } })}
        />
      </View>
      <ErrorBox message={error} />
      <PrimaryButton title="Logga in" onPress={submit} busy={busy} />
      <SwitchPrompt text="Ny här?" action="Skapa konto" onPress={() => router.replace('/registrera')} />
    </AuthScreen>
  );
}
