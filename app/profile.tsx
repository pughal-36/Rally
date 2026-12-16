import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { getSession, signOut, updateProfile, type Student } from '../src/api';
import { Badge, Button, Card, Screen, TextField } from '../src/components/ui';
import { DepartmentPicker } from '../src/features/registration/DepartmentPicker';
import {
  getFriendlyAuthErrorMessage,
  hasErrors,
  validateProfileForm,
  type ProfileFormErrors,
  type ProfileFormValues,
} from '../src/features/registration/registrationUtils';
import { YearSelector } from '../src/features/registration/YearSelector';
import { colors, fontSizes, spacing } from '../src/theme';

/**
 * Student profile screen (`app/profile.tsx`).
 * Displays account details, allows editing profile fields, and handles logout.
 */
export default function ProfileScreen() {
  const router = useRouter();

  const [student, setStudent] = useState<Student | null>(null);
  const [form, setForm] = useState<ProfileFormValues>({
    fullName: '',
    department: '',
    year: null,
    college: '',
  });
  const [errors, setErrors] = useState<ProfileFormErrors>({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const current = await getSession();
      setStudent(current);
      if (current) {
        setForm({
          fullName: current.fullName,
          department: current.department,
          year: current.year,
          college: current.college ?? '',
        });
      }
    } catch (error) {
      setLoadError(getFriendlyAuthErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  const updateField = <K extends keyof ProfileFormValues>(
    field: K,
    nextValue: ProfileFormValues[K]
  ) => {
    setForm((prev) => ({ ...prev, [field]: nextValue }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (statusMessage) {
      setStatusMessage(null);
    }
  };

  const handleSave = async () => {
    const nextErrors = validateProfileForm(form);
    setErrors(nextErrors);
    setStatusMessage(null);

    if (hasErrors(nextErrors) || form.year === null) {
      return;
    }

    setSaving(true);
    try {
      const updated = await updateProfile({
        fullName: form.fullName.trim(),
        department: form.department.trim(),
        year: form.year,
        college: form.college.trim() || null,
      });
      setStudent(updated);
      setForm({
        fullName: updated.fullName,
        department: updated.department,
        year: updated.year,
        college: updated.college ?? '',
      });
      setStatusMessage({
        type: 'success',
        text: 'Your profile has been updated.',
      });
    } catch (error) {
      setStatusMessage({
        type: 'error',
        text: getFriendlyAuthErrorMessage(error),
      });
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    setStatusMessage(null);
    setSigningOut(true);
    try {
      await signOut();
      router.replace('/(auth)/welcome');
    } catch (error) {
      setStatusMessage({
        type: 'error',
        text: getFriendlyAuthErrorMessage(error),
      });
    } finally {
      setSigningOut(false);
    }
  };

  if (loading) {
    return (
      <Screen>
        <View style={styles.stateBox}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.stateTitle}>Loading your profile...</Text>
        </View>
      </Screen>
    );
  }

  if (loadError) {
    return (
      <Screen>
        <View style={styles.stateBox}>
          <Text style={styles.stateTitle}>Could not load profile</Text>
          <Text style={styles.stateSubtitle}>{loadError}</Text>
          <Button title="Try again" onPress={() => void loadProfile()} />
        </View>
      </Screen>
    );
  }

  if (!student) {
    return (
      <Screen>
        <View style={styles.stateBox}>
          <Text style={styles.stateTitle}>You are not signed in</Text>
          <Text style={styles.stateSubtitle}>
            Register once or log in to view and edit your student profile.
          </Text>
          <Button
            title="Go to Welcome"
            onPress={() => router.replace('/(auth)/welcome')}
          />
        </View>
      </Screen>
    );
  }

  return (
    <Screen scroll contentContainerStyle={styles.container}>
      <View style={styles.headerRow}>
        <View style={styles.headerText}>
          <Text style={styles.title}>Your profile</Text>
          <Text style={styles.subtitle}>
            Keep your campus details up to date.
          </Text>
        </View>
        <Badge
          label={student.role === 'admin' ? 'Admin' : 'Student'}
          variant={student.role === 'admin' ? 'primary' : 'neutral'}
        />
      </View>

      <Card style={styles.identityCard}>
        <View style={styles.identityRow}>
          <Text style={styles.identityLabel}>Roll number</Text>
          <Text style={styles.identityValue}>{student.rollNo}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.identityRow}>
          <Text style={styles.identityLabel}>Email</Text>
          <Text style={styles.identityValue} numberOfLines={1}>
            {student.email}
          </Text>
        </View>
      </Card>

      {statusMessage ? (
        <Card
          style={[
            styles.statusBanner,
            statusMessage.type === 'success'
              ? styles.successBanner
              : styles.errorBanner,
          ]}
        >
          <Text
            style={[
              styles.statusText,
              {
                color:
                  statusMessage.type === 'success'
                    ? colors.success
                    : colors.danger,
              },
            ]}
          >
            {statusMessage.text}
          </Text>
        </Card>
      ) : null}

      <View style={styles.form}>
        <TextField
          label="Full name"
          value={form.fullName}
          onChangeText={(text) => updateField('fullName', text)}
          placeholder="Your full name"
          autoCapitalize="words"
          error={errors.fullName}
        />

        <DepartmentPicker
          value={form.department}
          onChange={(department) => updateField('department', department)}
          error={errors.department}
        />

        <YearSelector
          value={form.year}
          onChange={(year) => updateField('year', year)}
          error={errors.year}
        />

        <TextField
          label="College (optional)"
          value={form.college}
          onChangeText={(text) => updateField('college', text)}
          placeholder="e.g. Main Engineering Campus"
          autoCapitalize="words"
        />
      </View>

      <View style={styles.actions}>
        <Button
          title="Save changes"
          loading={saving}
          disabled={signingOut}
          onPress={handleSave}
        />
        <Button
          title="Log out"
          variant="danger"
          loading={signingOut}
          disabled={saving}
          onPress={handleLogout}
        />
      </View>

      {student.role === 'admin' ? (
        <Card style={styles.adminCard}>
          <Text style={styles.adminTitle}>Organizer tools</Text>
          <Text style={styles.adminSubtitle}>
            Visible only to accounts with the admin role.
          </Text>
          <Button
            title="Declare winners"
            variant="secondary"
            onPress={() => router.push('/admin/winners')}
          />
          <Button
            title="Redeem coupon"
            variant="secondary"
            onPress={() => router.push('/admin/redeem')}
          />
        </Card>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.lg,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  headerText: {
    flex: 1,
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
  },
  identityCard: {
    gap: spacing.sm,
  },
  identityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  identityLabel: {
    fontSize: fontSizes.sm,
    color: colors.textMuted,
  },
  identityValue: {
    flex: 1,
    textAlign: 'right',
    fontSize: fontSizes.sm,
    fontWeight: '600',
    color: colors.text,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  statusBanner: {
    paddingVertical: spacing.sm,
  },
  successBanner: {
    borderColor: colors.success,
  },
  errorBanner: {
    borderColor: colors.danger,
  },
  statusText: {
    fontSize: fontSizes.sm,
    fontWeight: '600',
  },
  form: {
    gap: spacing.md,
  },
  actions: {
    gap: spacing.sm,
  },
  adminCard: {
    gap: spacing.sm,
  },
  adminTitle: {
    fontSize: fontSizes.md,
    fontWeight: '700',
    color: colors.text,
  },
  adminSubtitle: {
    fontSize: fontSizes.xs,
    color: colors.textMuted,
  },
  stateBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    gap: spacing.sm,
  },
  stateTitle: {
    fontSize: fontSizes.lg,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
  },
  stateSubtitle: {
    fontSize: fontSizes.sm,
    color: colors.textMuted,
    textAlign: 'center',
  },
});
