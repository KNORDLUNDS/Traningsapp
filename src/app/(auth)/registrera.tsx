import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { openLegal } from '../../components/LegalLinks';
import { MIN_AGE } from '../../data/legal';
import {
  AuthScreen,
  EmailInput,
  ErrorBox,
  Input,
  PasswordInput,
  PrimaryButton,
  SwitchPrompt,
} from '../../components/authUi';
import { useAuth } from '../../lib/auth';
import { PASSWORD_MIN, normalizeEmail, passwordProblem } from '../../lib/authApi';
import { colors } from '../../lib/theme';

type Errors = { name?: string; email?: string; password?: string; consent?: string };

export default function Registrera() {
  const { signUp } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    setError(null);
    const c = normalizeEmail(email);
    const next: Errors = {};
    if (!name.trim()) next.name = 'Skriv vad du heter.';
    if (!c) next.email = 'Skriv en giltig mejladress.';
    const pw = passwordProblem(password);
    if (pw) next.password = pw;
    if (!consent) next.consent = 'Du behöver godkänna villkoren för att skapa ett konto.';
    setErrors(next);
    if (!c || Object.keys(next).length > 0) return;

    setBusy(true);
    try {
      const needsCode = await signUp(c, password, name.trim().slice(0, 40));
      if (needsCode) router.push({ pathname: '/verifiera', params: { email: c, purpose: 'signup' } });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Något gick fel. Försök igen.');
    }
    setBusy(false);
  }

  return (
    <AuthScreen title="Skapa konto" subtitle="Registrera dig med din mejladress. Vi skickar en kod för att bekräfta att det är du.">
      <View style={{ gap: 14 }}>
        <Input
          label="Namn"
          value={name}
          onChangeText={setName}
          placeholder="Förnamn Efternamn"
          autoComplete="name"
          textContentType="name"
          autoCapitalize="words"
          maxLength={40}
          error={errors.name}
        />
        <EmailInput value={email} onChangeText={setEmail} error={errors.email} />
        <PasswordInput
          isNew
          value={password}
          onChangeText={setPassword}
          placeholder={`Minst ${PASSWORD_MIN} tecken`}
          onSubmitEditing={submit}
          returnKeyType="go"
          error={errors.password}
        />
        {!errors.password && (
          <Text style={{ color: colors.muted, fontSize: 13 }}>Minst {PASSWORD_MIN} tecken, med både bokstäver och siffror.</Text>
        )}
      </View>
      <Pressable
        onPress={() => setConsent((c) => !c)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: consent }}
        style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}
      >
        <Ionicons name={consent ? 'checkbox' : 'square-outline'} size={24} color={consent ? colors.accent : colors.muted} />
        <Text style={{ flex: 1, color: colors.text, fontSize: 14, lineHeight: 20 }}>
          Jag har fyllt {MIN_AGE} år och godkänner{' '}
          <Text style={{ color: colors.accent, fontWeight: '600' }} onPress={() => openLegal('villkor')}>
            användarvillkoren
          </Text>
          . Jag samtycker till att mina uppgifter om träning och hälsa behandlas enligt{' '}
          <Text style={{ color: colors.accent, fontWeight: '600' }} onPress={() => openLegal('integritet')}>
            integritetspolicyn
          </Text>
          .
        </Text>
      </Pressable>
      {errors.consent && <Text style={{ color: colors.danger, fontSize: 13 }}>{errors.consent}</Text>}
      <ErrorBox message={error} />
      <PrimaryButton title="Skapa konto" onPress={submit} busy={busy} />
      <Text style={{ color: colors.muted, fontSize: 12, lineHeight: 17, textAlign: 'center' }}>
        Din träning sparas i telefonen. Kontot behövs för din profil, forumet och för att följa andra.
      </Text>
      <SwitchPrompt text="Har du redan ett konto?" action="Logga in" onPress={() => router.replace('/logga-in')} />
    </AuthScreen>
  );
}
