import { router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import {
  AuthScreen,
  ContactInput,
  ContactToggle,
  ErrorBox,
  Input,
  PasswordInput,
  PrimaryButton,
  SwitchPrompt,
} from '../../components/authUi';
import { useAuth } from '../../lib/auth';
import { ContactKind, PASSWORD_MIN, normalizeContact, passwordProblem } from '../../lib/authApi';
import { colors } from '../../lib/theme';

type Errors = { name?: string; contact?: string; password?: string };

export default function Registrera() {
  const { signUp } = useAuth();
  const [kind, setKind] = useState<ContactKind>('email');
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    setError(null);
    const c = normalizeContact(kind, contact);
    const next: Errors = {};
    if (!name.trim()) next.name = 'Skriv vad du heter.';
    if (!c) next.contact = kind === 'email' ? 'Skriv en giltig mejladress.' : 'Skriv ett giltigt telefonnummer, t.ex. 070-123 45 67.';
    const pw = passwordProblem(password);
    if (pw) next.password = pw;
    setErrors(next);
    if (!c || Object.keys(next).length > 0) return;

    setBusy(true);
    try {
      const needsCode = await signUp(c, password, name.trim().slice(0, 40));
      if (needsCode) router.push({ pathname: '/verifiera', params: { kind: c.kind, value: c.value, purpose: 'signup' } });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Något gick fel. Försök igen.');
    }
    setBusy(false);
  }

  return (
    <AuthScreen title="Skapa konto" subtitle="Registrera dig med mejl eller telefonnummer. Vi skickar en kod för att bekräfta att det är du.">
      <ContactToggle
        value={kind}
        onChange={(k) => {
          setKind(k);
          setContact('');
          setErrors((e) => ({ ...e, contact: undefined }));
        }}
      />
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
        <ContactInput kind={kind} value={contact} onChangeText={setContact} error={errors.contact} />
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
      <ErrorBox message={error} />
      <PrimaryButton title={kind === 'email' ? 'Skapa konto och skicka kod' : 'Skapa konto och skicka sms'} onPress={submit} busy={busy} />
      <Text style={{ color: colors.muted, fontSize: 12, lineHeight: 17, textAlign: 'center' }}>
        Din träning sparas i telefonen. Kontot behövs för din profil, forumet och för att följa andra.
      </Text>
      <SwitchPrompt text="Har du redan ett konto?" action="Logga in" onPress={() => router.replace('/logga-in')} />
    </AuthScreen>
  );
}
