import { ReactNode, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../lib/auth';
import { ContactKind, authTestMode, formatContact } from '../lib/authApi';
import { colors } from '../lib/theme';
import { Button, Card } from './ui';

/** Gemensam ram för inloggningsskärmarna: logga, rubrik och tangentbordshantering. */
export function AuthScreen({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <Brand />
          <View style={{ gap: 6 }}>
            <Text style={styles.title}>{title}</Text>
            {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
          </View>
          {authTestMode && (
            <View style={styles.banner}>
              <Text style={styles.bannerText}>
                Testläge: appen är inte kopplad till servern än. Kontot sparas bara i den här telefonen och koden visas på
                skärmen i stället för att skickas.
              </Text>
            </View>
          )}
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Brand() {
  return (
    <View style={styles.brand}>
      <View style={styles.logo}>
        <Text style={styles.logoText}>N</Text>
      </View>
      <View>
        <Text style={styles.brandName}>NORDLUND</Text>
        <Text style={styles.brandSub}>ATHLETICS</Text>
      </View>
    </View>
  );
}

/** Väljer mellan mejl och telefonnummer. */
export function ContactToggle({ value, onChange }: { value: ContactKind; onChange: (k: ContactKind) => void }) {
  const options: { id: ContactKind; label: string }[] = [
    { id: 'email', label: 'Mejl' },
    { id: 'phone', label: 'Telefon' },
  ];
  return (
    <View style={styles.toggle} accessibilityRole="tablist">
      {options.map((o) => {
        const active = o.id === value;
        return (
          <Pressable
            key={o.id}
            onPress={() => onChange(o.id)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            style={[styles.toggleItem, active && styles.toggleItemActive]}
          >
            <Text style={[styles.toggleText, active && styles.toggleTextActive]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Input({ label, error, ...props }: TextInputProps & { label: string; error?: string | null }) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        placeholderTextColor={colors.muted}
        autoCorrect={false}
        {...props}
        style={[styles.input, error ? { borderColor: colors.danger } : null, props.style]}
        accessibilityLabel={label}
      />
      {error ? <Text style={styles.fieldError}>{error}</Text> : null}
    </View>
  );
}

/** Fält för mejl eller telefon beroende på vad som är valt. */
export function ContactInput({
  kind,
  value,
  onChangeText,
  error,
}: {
  kind: ContactKind;
  value: string;
  onChangeText: (v: string) => void;
  error?: string | null;
}) {
  return kind === 'email' ? (
    <Input
      key="email"
      label="Mejladress"
      value={value}
      onChangeText={onChangeText}
      placeholder="namn@exempel.se"
      keyboardType="email-address"
      autoCapitalize="none"
      autoComplete="email"
      textContentType="emailAddress"
      inputMode="email"
      error={error}
    />
  ) : (
    <Input
      key="phone"
      label="Telefonnummer"
      value={value}
      onChangeText={onChangeText}
      placeholder="070-123 45 67"
      keyboardType="phone-pad"
      autoComplete="tel"
      textContentType="telephoneNumber"
      inputMode="tel"
      error={error}
    />
  );
}

export function PasswordInput({
  label = 'Lösenord',
  isNew,
  error,
  ...props
}: Omit<TextInputProps, 'secureTextEntry'> & { label?: string; isNew?: boolean; error?: string | null }) {
  const [visible, setVisible] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      <Text style={styles.label}>{label}</Text>
      <View>
        <TextInput
          placeholderTextColor={colors.muted}
          autoCapitalize="none"
          autoCorrect={false}
          secureTextEntry={!visible}
          autoComplete={isNew ? 'new-password' : 'current-password'}
          textContentType={isNew ? 'newPassword' : 'password'}
          accessibilityLabel={label}
          {...props}
          style={[styles.input, { paddingRight: 70 }, error ? { borderColor: colors.danger } : null]}
        />
        <Pressable
          onPress={() => setVisible((v) => !v)}
          style={styles.show}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={visible ? 'Dölj lösenordet' : 'Visa lösenordet'}
        >
          <Text style={styles.showText}>{visible ? 'Dölj' : 'Visa'}</Text>
        </Pressable>
      </View>
      {error ? <Text style={styles.fieldError}>{error}</Text> : null}
    </View>
  );
}

export function PrimaryButton({ title, onPress, busy, disabled }: { title: string; onPress: () => void; busy?: boolean; disabled?: boolean }) {
  const off = disabled || busy;
  return (
    <Pressable
      onPress={onPress}
      disabled={off}
      accessibilityRole="button"
      accessibilityState={{ disabled: off, busy }}
      style={({ pressed }) => [styles.primary, { opacity: off ? 0.5 : pressed ? 0.8 : 1 }]}
    >
      <Text style={styles.primaryText}>{busy ? 'Vänta…' : title}</Text>
    </Pressable>
  );
}

export function TextLink({ title, onPress, align = 'center' }: { title: string; onPress: () => void; align?: 'center' | 'left' }) {
  return (
    <Pressable onPress={onPress} hitSlop={8} accessibilityRole="link" style={{ alignSelf: align === 'center' ? 'center' : 'flex-start' }}>
      <Text style={styles.link}>{title}</Text>
    </Pressable>
  );
}

/** "Ny här? Skapa konto" längst ner. */
export function SwitchPrompt({ text, action, onPress }: { text: string; action: string; onPress: () => void }) {
  return (
    <View style={styles.switchRow}>
      <Text style={styles.subtitle}>{text} </Text>
      <Pressable onPress={onPress} hitSlop={8} accessibilityRole="link">
        <Text style={styles.link}>{action}</Text>
      </Pressable>
    </View>
  );
}

export function ErrorBox({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <View style={styles.errorBox} accessibilityRole="alert">
      <Text style={styles.errorText}>{message}</Text>
    </View>
  );
}

export function InfoBox({ children }: { children: ReactNode }) {
  return (
    <View style={styles.infoBox}>
      <Text style={styles.infoText}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { flexGrow: 1, padding: 24, gap: 20, paddingBottom: 40, maxWidth: 480, width: '100%', alignSelf: 'center' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 12, marginBottom: 8 },
  logo: { width: 44, height: 44, borderRadius: 10, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  logoText: { color: colors.accentText, fontSize: 28, fontWeight: '900', fontStyle: 'italic' },
  brandName: { color: colors.text, fontSize: 22, fontWeight: '900', letterSpacing: 0.5 },
  brandSub: { color: colors.accent, fontSize: 11, fontWeight: '700', letterSpacing: 4 },
  title: { color: colors.text, fontSize: 32, fontWeight: '800' },
  subtitle: { color: colors.muted, fontSize: 15, lineHeight: 21 },
  banner: { backgroundColor: '#ffb02026', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: '#ffb02066' },
  bannerText: { color: '#ffd27a', fontSize: 13, lineHeight: 18 },
  toggle: { flexDirection: 'row', backgroundColor: colors.card, borderRadius: 12, padding: 4, borderWidth: 1, borderColor: colors.border },
  toggleItem: { flex: 1, paddingVertical: 10, borderRadius: 9, alignItems: 'center' },
  toggleItemActive: { backgroundColor: colors.cardAlt },
  toggleText: { color: colors.muted, fontSize: 15, fontWeight: '600' },
  toggleTextActive: { color: colors.text },
  label: { color: colors.muted, fontSize: 13, fontWeight: '600' },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    color: colors.text,
    fontSize: 16,
  },
  show: { position: 'absolute', right: 6, top: 0, bottom: 0, justifyContent: 'center', paddingHorizontal: 10 },
  showText: { color: colors.accent, fontSize: 14, fontWeight: '600' },
  fieldError: { color: colors.danger, fontSize: 13 },
  primary: { backgroundColor: colors.accent, borderRadius: 12, paddingVertical: 16, alignItems: 'center' },
  primaryText: { color: colors.accentText, fontSize: 17, fontWeight: '700' },
  link: { color: colors.accent, fontSize: 15, fontWeight: '600' },
  switchRow: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', marginTop: 4 },
  errorBox: { backgroundColor: '#ff5c5c1f', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: '#ff5c5c55' },
  errorText: { color: '#ff9a9a', fontSize: 14, lineHeight: 19 },
  infoBox: { backgroundColor: colors.card, borderRadius: 12, padding: 12, borderWidth: 1, borderColor: colors.border },
  infoText: { color: colors.muted, fontSize: 14, lineHeight: 19 },
});

/** Kontoruta i Min träning: vem som är inloggad, logga ut och ta bort kontot. */
export function AccountCard() {
  const { user, signOut, deleteAccount } = useAuth();
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (!user) return null;
  const contact = user.email
    ? formatContact({ kind: 'email', value: user.email })
    : formatContact({ kind: 'phone', value: user.phone ?? '' });

  async function remove() {
    if (!confirm) return setConfirm(true);
    setBusy(true);
    setError(null);
    try {
      await deleteAccount();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Kunde inte ta bort kontot.');
      setBusy(false);
    }
  }

  return (
    <Card>
      <View style={{ gap: 12 }}>
        <View style={{ gap: 2 }}>
          <Text style={styles.label}>Inloggad som</Text>
          <Text style={{ color: colors.text, fontSize: 16, fontWeight: '600' }}>{user.name || contact}</Text>
          {user.name ? <Text style={{ color: colors.muted, fontSize: 14 }}>{contact}</Text> : null}
        </View>
        <Button title="Logga ut" variant="secondary" onPress={signOut} disabled={busy} />
        <Button
          title={confirm ? 'Tryck igen för att ta bort kontot' : 'Ta bort mitt konto'}
          variant="danger"
          onPress={remove}
          disabled={busy}
        />
        {confirm && (
          <Text style={{ color: colors.muted, fontSize: 13, lineHeight: 18 }}>
            Kontot, profilen och dina följare tas bort för gott. Träningspassen i telefonen finns kvar.
          </Text>
        )}
        <ErrorBox message={error} />
      </View>
    </Card>
  );
}
