import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { AuthScreen, ErrorBox, InfoBox, PrimaryButton, TextLink } from '../../components/authUi';
import { useAuth } from '../../lib/auth';
import { CodePurpose, Contact, ContactKind, authTestMode, formatContact, testModeCode } from '../../lib/authApi';
import { colors } from '../../lib/theme';

const RESEND_SECONDS = 60;

/** Ange koden som skickats med mejl eller sms. */
export default function Verifiera() {
  const params = useLocalSearchParams<{ kind: ContactKind; value: string; purpose: CodePurpose }>();
  const contact: Contact = { kind: params.kind === 'phone' ? 'phone' : 'email', value: params.value ?? '' };
  const purpose: CodePurpose = params.purpose === 'recovery' ? 'recovery' : 'signup';
  const { verifyCode, resendCode } = useAuth();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(RESEND_SECONDS);
  const [testCode, setTestCode] = useState(() => testModeCode(contact, purpose));

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  async function submit() {
    setError(null);
    if (code.length < 6) {
      setError('Skriv hela koden.');
      return;
    }
    setBusy(true);
    try {
      await verifyCode(contact, code, purpose);
      // Nytt konto: inloggad och appen byter själv till startsidan. Glömt lösenord: välj ett nytt.
      if (purpose === 'recovery') router.replace('/nytt-losenord');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Något gick fel. Försök igen.');
      setBusy(false);
    }
  }

  async function resend() {
    setError(null);
    setInfo(null);
    try {
      await resendCode(contact, purpose);
      setWait(RESEND_SECONDS);
      setCode('');
      setTestCode(testModeCode(contact, purpose));
      setInfo(contact.kind === 'email' ? 'Vi har skickat en ny kod till din mejl.' : 'Vi har skickat ett nytt sms.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Kunde inte skicka en ny kod.');
    }
  }

  const where = contact.kind === 'email' ? 'mejlet vi skickade till' : 'sms:et vi skickade till';

  return (
    <AuthScreen title="Ange koden" subtitle={`Skriv koden från ${where} ${formatContact(contact)}.`}>
      {authTestMode && testCode && (
        <InfoBox>
          Testläge, inget skickas. Din kod är <Text style={{ color: colors.text, fontWeight: '700' }}>{testCode}</Text>
        </InfoBox>
      )}
      <TextInput
        value={code}
        onChangeText={(v) => setCode(v.replace(/\D/g, '').slice(0, 10))}
        placeholder="123456"
        placeholderTextColor={colors.border}
        keyboardType="number-pad"
        inputMode="numeric"
        autoComplete="one-time-code"
        textContentType="oneTimeCode"
        autoFocus
        maxLength={10}
        onSubmitEditing={submit}
        accessibilityLabel="Kod"
        style={styles.code}
      />
      {info && <InfoBox>{info}</InfoBox>}
      <ErrorBox message={error} />
      <PrimaryButton title={purpose === 'signup' ? 'Bekräfta' : 'Fortsätt'} onPress={submit} busy={busy} />
      <View style={{ gap: 14, alignItems: 'center' }}>
        {wait > 0 ? (
          <Text style={styles.muted}>Ingen kod? Du kan be om en ny om {wait} s.</Text>
        ) : (
          <TextLink title="Skicka en ny kod" onPress={resend} />
        )}
        {contact.kind === 'email' && <Text style={styles.muted}>Hittar du inte mejlet? Titta i skräpposten.</Text>}
        <TextLink title={contact.kind === 'email' ? 'Ändra mejladress' : 'Ändra telefonnummer'} onPress={() => router.back()} />
      </View>
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  code: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingVertical: 16,
    color: colors.text,
    fontSize: 30,
    fontWeight: '700',
    letterSpacing: 10,
    textAlign: 'center',
  },
  muted: { color: colors.muted, fontSize: 14, textAlign: 'center' },
});
