import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { AppError, registerStudent } from '../../src/api';
import { Button, Card, Screen, TextField } from '../../src/components/ui';
import { DepartmentPicker } from '../../src/features/registration/DepartmentPicker';
import {
  getFriendlyAuthErrorMessage,
  hasErrors,
  normalizeRollNo,
  validateRegisterForm,
  type RegisterFormErrors,
  type RegisterFormValues,
} from '../../src/features/registration/registrationUtils';
import { YearSelector } from '../../src/features/registration/YearSelector';
import { colors, fontSizes, spacing } from '../../src/theme';

const INITIAL_VALUES: RegisterFormValues = {
  fullName: '',
  rollNo: '',
  email: '',
  department: '',
  year: null,
  college: '',
  password: '',
  confirmPassword: '',
};

/**
 * One-time student registration screen (`app/(auth)/register.tsx`).
 */
export default function RegisterScreen() {
  const router = useRouter();

  const [values, setValues] = useState<RegisterFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<RegisterFormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isDuplicateAccount, setIsDuplicateAccount] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const updateField = <K extends keyof RegisterFormValues>(
    field: K,
    nextValue: RegisterFormValues[K]
  ) => {
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (submitError) {
      setSubmitError(null);
      setIsDuplicateAccount(false);
    }
  };

  const validateSingleField = (field: keyof RegisterFormValues) => {
    const nextErrors = validateRegisterForm(values);
    setErrors((prev) => ({ ...prev, [field]: nextErrors[field] }));
  };

  const handleSubmit = async () => {
    const nextErrors = validateRegisterForm(values);
    setErrors(nextErrors);
    setSubmitError(null);
    setIsDuplicateAccount(false);

    if (hasErrors(nextErrors) || values.year === null) {
      return;
    }

    setSubmitting(true);
    try {
      await registerStudent({
        fullName: values.fullName.trim(),
        rollNo: values.rollNo.trim().toUpperCase(),
        email: values.email.trim(),
        password: values.password,
        department: values.department.trim(),
        year: values.year,
        college: values.college.trim() || undefined,
      });
      router.replace('/(tabs)');
    } catch (error) {
      setIsDuplicateAccount(
        error instanceof AppError && error.code === 'ALREADY_REGISTERED'
      );
      setSubmitError(getFriendlyAuthErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Screen scroll contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Student registration</Text>
        <Text style={styles.subtitle}>
          Enter your details once. You will go straight to events from now on.
        </Text>
      </View>

      {submitError ? (
        <Card style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>{submitError}</Text>
          {isDuplicateAccount ? (
            <Button
              title="Go to Login"
              variant="secondary"
              onPress={() =>
                router.push({
                  pathname: '/(auth)/login',
                  params: { email: values.email.trim() },
                })
              }
            />
          ) : null}
        </Card>
      ) : null}

      <View style={styles.form}>
        <TextField
          label="Full name"
          value={values.fullName}
          onChangeText={(text) => updateField('fullName', text)}
          onBlur={() => validateSingleField('fullName')}
          placeholder="e.g. Aarav Sharma"
          autoCapitalize="words"
          textContentType="name"
          error={errors.fullName}
        />

        <TextField
          label="Roll number"
          value={values.rollNo}
          onChangeText={(text) => updateField('rollNo', normalizeRollNo(text))}
          onBlur={() => validateSingleField('rollNo')}
          placeholder="e.g. 22CS104"
          autoCapitalize="characters"
          autoCorrect={false}
          helperText="Uppercase letters and numbers only"
          error={errors.rollNo}
        />

        <TextField
          label="College email"
          value={values.email}
          onChangeText={(text) => updateField('email', text)}
          onBlur={() => validateSingleField('email')}
          placeholder="you@college.edu"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          textContentType="emailAddress"
          error={errors.email}
        />

        <DepartmentPicker
          value={values.department}
          onChange={(department) => updateField('department', department)}
          error={errors.department}
        />

        <YearSelector
          value={values.year}
          onChange={(year) => updateField('year', year)}
          error={errors.year}
        />

        <TextField
          label="College (optional)"
          value={values.college}
          onChangeText={(text) => updateField('college', text)}
          placeholder="e.g. Main Engineering Campus"
          autoCapitalize="words"
        />

        <TextField
          label="Password"
          value={values.password}
          onChangeText={(text) => updateField('password', text)}
          onBlur={() => validateSingleField('password')}
          placeholder="At least 6 characters"
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          textContentType="newPassword"
          error={errors.password}
        />

        <TextField
          label="Confirm password"
          value={values.confirmPassword}
          onChangeText={(text) => updateField('confirmPassword', text)}
          onBlur={() => validateSingleField('confirmPassword')}
          placeholder="Re-enter your password"
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          textContentType="newPassword"
          error={errors.confirmPassword}
        />
      </View>

      <View style={styles.footer}>
        <Button
          title="Complete registration"
          loading={submitting}
          onPress={handleSubmit}
        />
        <Button
          title="Already registered? Log in"
          variant="secondary"
          disabled={submitting}
          onPress={() => router.push('/(auth)/login')}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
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
    gap: spacing.sm,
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
    paddingTop: spacing.xs,
  },
});
