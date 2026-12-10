import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { AuthScreen, ErrorBox, PasswordInput, PrimaryButton, TextLink } from '../../components/authUi';
import { useAuth } from '../../lib/auth';
import { PASSWORD_MIN, passwordProblem } from '../../lib/authApi';

export default function NyttLosenord() {
  const { finishPasswordReset, hasPendingReset } = useAuth();
  const [password, setPassword] = useState('');
  const [repeat, setRepeat] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    setError(null);
    const problem = passwordProblem(password);
    if (problem) return setError(problem);
    if (password !== repeat) return setError('Lösenorden är inte likadana.');
    setBusy(true);
    try {
      await finishPasswordReset(password);
      // Inloggad: appen byter själv till startsidan.
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Något gick fel. Försök igen.');
      setBusy(false);
    }
  }

  if (!hasPendingReset) {
    return (
      <AuthScreen title="Nytt lösenord" subtitle="Börja med att be om en kod under Glömt lösenordet.">
        <TextLink title="Till inloggningen" onPress={() => router.replace('/logga-in')} />
      </AuthScreen>
    );
  }

  return (
    <AuthScreen title="Nytt lösenord" subtitle="Koden stämde. Välj ett nytt lösenord så loggar vi in dig.">
      <View style={{ gap: 14 }}>
        <PasswordInput label="Nytt lösenord" isNew value={password} onChangeText={setPassword} placeholder={`Minst ${PASSWORD_MIN} tecken`} />
        <PasswordInput label="Upprepa lösenordet" isNew value={repeat} onChangeText={setRepeat} onSubmitEditing={submit} returnKeyType="go" />
      </View>
      <ErrorBox message={error} />
      <PrimaryButton title="Spara och logga in" onPress={submit} busy={busy} />
    </AuthScreen>
  );
}
