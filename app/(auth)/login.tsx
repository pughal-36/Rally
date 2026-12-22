import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
} from 'react-native';
import { useRouter } from 'expo-router';

import { AppError, signIn } from '../../src/api';
import { Button, Card, Screen, TextField } from '../../src/components/ui';
import { colors, spacing, typography } from '../../src/theme';

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    const nextEmailError = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
      ? ''
      : 'Enter a valid email address.';
    const nextPasswordError = password ? '' : 'Enter your password.';
    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);
    setFormError('');
    if (nextEmailError || nextPasswordError) return;

    setLoading(true);
    try {
      await signIn(email.trim(), password);
      router.replace('/(tabs)');
    } catch (error) {
      setFormError(
        error instanceof AppError
          ? error.message
          : 'We could not sign you in. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen scroll={false} contentStyle={styles.screen}>
      <KeyboardAvoidingView
        style={styles.keyboard}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.kicker}>WELCOME BACK</Text>
          <Text style={styles.title}>Good to have\nyou here.</Text>
          <Text style={styles.intro}>
            Sign in to pick up where your campus stories left off.
          </Text>
          <Card style={styles.card}>
            {formError ? <Text style={styles.formError}>{formError}</Text> : null}
            <TextField
              label="College email"
              placeholder="you@college.edu"
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              textContentType="emailAddress"
              returnKeyType="next"
              value={email}
              onChangeText={(value) => {
                setEmail(value);
                setEmailError('');
              }}
              onBlur={() => {
                if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
                  setEmailError('Enter a valid email address.');
                }
              }}
              error={emailError}
            />
            <TextField
              label="Password"
              placeholder="Your password"
              autoCapitalize="none"
              autoCorrect={false}
              secureTextEntry
              textContentType="password"
              returnKeyType="done"
              value={password}
              onChangeText={(value) => {
                setPassword(value);
                setPasswordError('');
              }}
              onBlur={() => {
                if (!password) setPasswordError('Enter your password.');
              }}
              error={passwordError}
            />
            <Button
              label="Sign in"
              loading={loading}
              disabled={loading}
              onPress={() => void submit()}
              style={styles.submit}
            />
          </Card>
          <Button
            label="New here? Create an account"
            variant="text"
            onPress={() => router.push('/(auth)/register')}
            style={styles.registerLink}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  keyboard: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xxxl,
  },
  kicker: {
    color: colors.accent,
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: typography.letterSpacing.label,
  },
  title: {
    color: colors.ink,
    fontFamily: typography.fontFamily.display,
    fontSize: typography.fontSize.display,
    lineHeight: typography.lineHeight.display,
    marginTop: spacing.sm,
  },
  intro: {
    color: colors.textSecondary,
    fontSize: typography.fontSize.body,
    lineHeight: typography.lineHeight.body,
    marginTop: spacing.sm,
    marginBottom: spacing.xl,
  },
  card: {
    gap: spacing.md,
    padding: spacing.lg,
  },
  formError: {
    color: colors.danger,
    backgroundColor: colors.dangerSoft,
    borderRadius: 12,
    padding: spacing.md,
    fontSize: typography.fontSize.small,
    lineHeight: typography.lineHeight.body,
  },
  submit: {
    marginTop: spacing.xs,
  },
  registerLink: {
    alignSelf: 'center',
    marginTop: spacing.md,
  },
});
