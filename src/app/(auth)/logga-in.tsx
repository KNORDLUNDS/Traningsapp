import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { AuthScreen, EmailInput, ErrorBox, PasswordInput, PrimaryButton, SwitchPrompt, TextLink } from '../../components/authUi';
import { useAuth } from '../../lib/auth';
import { AuthError, normalizeEmail } from '../../lib/authApi';

export default function LoggaIn() {
  const { signIn, resendCode } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    setError(null);
    const c = normalizeEmail(email);
    if (!c) {
      setError('Skriv en giltig mejladress.');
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
        router.push({ pathname: '/verifiera', params: { email: c, purpose: 'signup' } });
      } else {
        setError(e instanceof Error ? e.message : 'Något gick fel. Försök igen.');
      }
    }
    setBusy(false);
  }

  return (
    <AuthScreen title="Logga in" subtitle="Välkommen tillbaka. Logga in med din mejladress.">
      <View style={{ gap: 14 }}>
        <EmailInput value={email} onChangeText={setEmail} />
        <PasswordInput value={password} onChangeText={setPassword} onSubmitEditing={submit} returnKeyType="go" />
        <TextLink
          title="Glömt lösenordet?"
          align="left"
          onPress={() => router.push({ pathname: '/glomt-losenord', params: { email } })}
        />
      </View>
      <ErrorBox message={error} />
      <PrimaryButton title="Logga in" onPress={submit} busy={busy} />
      <SwitchPrompt text="Ny här?" action="Skapa konto" onPress={() => router.replace('/registrera')} />
    </AuthScreen>
  );
}
