import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { signIn } from '../../src/api';
import { Button, Card, Screen, TextField } from '../../src/components/ui';
import {
  getFriendlyAuthErrorMessage,
  hasErrors,
  validateLoginForm,
  type LoginFormErrors,
} from '../../src/features/registration/registrationUtils';
import { colors, fontSizes, spacing } from '../../src/theme';

/**
 * Login screen (`app/(auth)/login.tsx`) for returning students after logout or on a new phone.
 */
export default function LoginScreen() {
  const router = useRouter();
  const { email: prefilledEmail } = useLocalSearchParams<{ email?: string }>();

  const [email, setEmail] = useState(
    typeof prefilledEmail === 'string' ? prefilledEmail : ''
  );
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<LoginFormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (typeof prefilledEmail === 'string' && prefilledEmail.trim()) {
      setEmail(prefilledEmail);
    }
  }, [prefilledEmail]);

  const handleSubmit = async () => {
    const nextErrors = validateLoginForm({ email, password });
    setErrors(nextErrors);
    setSubmitError(null);

    if (hasErrors(nextErrors)) {
      return;
    }

    setSubmitting(true);
    try {
      await signIn(email.trim(), password);
      router.replace('/(tabs)');
    } catch (error) {
      setSubmitError(getFriendlyAuthErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Screen scroll contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Welcome back</Text>
        <Text style={styles.subtitle}>
          Log in with the email and password you used when registering.
        </Text>
      </View>

      {submitError ? (
        <Card style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>{submitError}</Text>
        </Card>
      ) : null}

      <View style={styles.form}>
        <TextField
          label="College email"
          value={email}
          onChangeText={(text) => {
            setEmail(text);
            if (errors.email) {
              setErrors((prev) => ({ ...prev, email: undefined }));
            }
            if (submitError) {
              setSubmitError(null);
            }
          }}
          placeholder="you@college.edu"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          textContentType="emailAddress"
          error={errors.email}
        />

        <TextField
          label="Password"
          value={password}
          onChangeText={(text) => {
            setPassword(text);
            if (errors.password) {
              setErrors((prev) => ({ ...prev, password: undefined }));
            }
            if (submitError) {
              setSubmitError(null);
            }
          }}
          placeholder="Enter your password"
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          textContentType="password"
          error={errors.password}
        />
      </View>

      <View style={styles.footer}>
        <Button title="Log in" loading={submitting} onPress={handleSubmit} />
        <Button
          title="New here? Register"
          variant="secondary"
          disabled={submitting}
          onPress={() => router.push('/(auth)/register')}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    gap: spacing.lg,
  },
  header: {
    gap: spacing.xs,
  },
  title: {
    fontSize: fontSizes.xl,
    fontWeight: '700',
    color: colors.text,
  },
  subtitle: {
    fontSize: fontSizes.sm,
    color: colors.textMuted,
    lineHeight: fontSizes.sm * 1.4,
  },
  errorBanner: {
    borderColor: colors.danger,
  },
  errorBannerText: {
    fontSize: fontSizes.sm,
    fontWeight: '600',
    color: colors.danger,
  },
  form: {
    gap: spacing.md,
  },
  footer: {
    gap: spacing.sm,
  },
});
