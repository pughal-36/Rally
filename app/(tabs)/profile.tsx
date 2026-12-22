import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';

import { AppError, getSession, signOut, updateProfile } from '../../src/api';
import type { Student } from '../../src/api/types';
import { Badge, Button, Card, Screen, TextField } from '../../src/components/ui';
import { colors, spacing, typography } from '../../src/theme';

type ProfileLoadState =
  | { status: 'loading' }
  | { status: 'ready'; student: Student }
  | { status: 'empty' }
  | { status: 'error'; message: string };

export default function ProfileScreen() {
  const router = useRouter();
  const [state, setState] = useState<ProfileLoadState>({ status: 'loading' });
  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState('');
  const [department, setDepartment] = useState('');
  const [year, setYear] = useState('');
  const [college, setCollege] = useState('');
  const [saveError, setSaveError] = useState('');
  const [loading, setLoading] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const loadProfile = async () => {
    setState({ status: 'loading' });
    try {
      const student = await getSession();
      if (!student) {
        setState({ status: 'empty' });
        return;
      }
      setFullName(student.fullName);
      setDepartment(student.department);
      setYear(String(student.year));
      setCollege(student.college ?? '');
      setState({ status: 'ready', student });
    } catch (error) {
      setState({
        status: 'error',
        message:
          error instanceof AppError
            ? error.message
            : 'We could not load your profile. Please try again.',
      });
    }
  };

  useEffect(() => {
    void loadProfile();
  }, []);

  const save = async () => {
    if (state.status !== 'ready') return;
    if (!fullName.trim() || !department.trim() || !/^[1-4]$/.test(year)) {
      setSaveError('Add your name, department, and a year from 1 to 4.');
      return;
    }
    setSaveError('');
    setLoading(true);
    try {
      const student = await updateProfile({
        fullName: fullName.trim(),
        department: department.trim(),
        year: Number(year),
        college: college.trim() || null,
      });
      setState({ status: 'ready', student });
      setEditing(false);
    } catch (error) {
      setSaveError(
        error instanceof AppError
          ? error.message
          : 'We could not save your changes. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setSigningOut(true);
    try {
      await signOut();
      router.replace('/(auth)/welcome');
    } catch (error) {
      setSaveError(
        error instanceof AppError
          ? error.message
          : 'We could not sign you out. Please try again.'
      );
    } finally {
      setSigningOut(false);
    }
  };

  if (state.status === 'loading') {
    return (
      <Screen
        state="loading"
        stateMessage="Loading your profile…"
      />
    );
  }
  if (state.status === 'error') {
    return (
      <Screen
        state="error"
        stateTitle="Profile unavailable"
        stateMessage={state.message}
        actionLabel="Try again"
        onAction={() => void loadProfile()}
      />
    );
  }
  if (state.status === 'empty') {
    return (
      <Screen
        state="empty"
        stateTitle="Sign in to see your profile"
        stateMessage="Your student details will be here when you’re signed in."
        actionLabel="Go to welcome"
        onAction={() => router.replace('/(auth)/welcome')}
      />
    );
  }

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
          <Text style={styles.kicker}>YOUR CAMPUS IDENTITY</Text>
          <Text style={styles.title}>Your profile.</Text>
          <Text style={styles.intro}>
            Your student details stay with you from event to event.
          </Text>
          <Card style={styles.card}>
            <View style={styles.nameRow}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {state.student.fullName.trim().charAt(0).toUpperCase()}
                </Text>
              </View>
              <View style={styles.nameDetails}>
                <Text style={styles.studentName}>{state.student.fullName}</Text>
                <Badge variant="accent">
                  {state.student.role === 'admin' ? 'Campus admin' : 'Student'}
                </Badge>
              </View>
            </View>
            {saveError ? <Text style={styles.formError}>{saveError}</Text> : null}
            {editing ? (
              <View style={styles.fields}>
                <TextField
                  label="Full name"
                  value={fullName}
                  onChangeText={setFullName}
                  autoCapitalize="words"
                />
                <TextField
                  label="Department"
                  value={department}
                  onChangeText={setDepartment}
                  autoCapitalize="words"
                />
                <TextField
                  label="Year of study"
                  value={year}
                  onChangeText={setYear}
                  keyboardType="number-pad"
                />
                <TextField
                  label="College (optional)"
                  value={college}
                  onChangeText={setCollege}
                  autoCapitalize="words"
                />
              </View>
            ) : (
              <View style={styles.details}>
                <Detail label="Roll number" value={state.student.rollNo} mono />
                <Detail label="College email" value={state.student.email} />
                <Detail label="Department" value={state.student.department} />
                <Detail label="Year" value={`Year ${state.student.year}`} mono />
                {state.student.college ? (
                  <Detail label="College" value={state.student.college} />
                ) : null}
              </View>
            )}
            {editing ? (
              <View style={styles.actions}>
                <Button
                  label="Save changes"
                  loading={loading}
                  disabled={loading}
                  onPress={() => void save()}
                  style={styles.actionButton}
                />
                <Button
                  label="Cancel"
                  variant="secondary"
                  disabled={loading}
                  onPress={() => {
                    setFullName(state.student.fullName);
                    setDepartment(state.student.department);
                    setYear(String(state.student.year));
                    setCollege(state.student.college ?? '');
                    setSaveError('');
                    setEditing(false);
                  }}
                  style={styles.actionButton}
                />
              </View>
            ) : (
              <Button
                label="Edit profile"
                variant="secondary"
                onPress={() => setEditing(true)}
                style={styles.editButton}
              />
            )}
          </Card>
          <Button
            label="Notification settings"
            variant="secondary"
            onPress={() => router.push('/settings/notifications')}
            style={styles.settings}
          />
          <Button
            label="Log out"
            variant="text"
            loading={signingOut}
            disabled={signingOut}
            onPress={() => void logout()}
            style={styles.logout}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

function Detail({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <View style={styles.detail}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={[styles.detailValue, mono && styles.mono]}>{value}</Text>
    </View>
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
    gap: spacing.lg,
    padding: spacing.lg,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  avatar: {
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 26,
    backgroundColor: colors.accentSoft,
  },
  avatarText: {
    color: colors.accent,
    fontFamily: typography.fontFamily.display,
    fontSize: typography.fontSize.heading,
  },
  nameDetails: {
    flex: 1,
    gap: spacing.xs,
  },
  studentName: {
    color: colors.ink,
    fontFamily: typography.fontFamily.display,
    fontSize: typography.fontSize.subtitle,
  },
  details: {
    gap: spacing.md,
  },
  detail: {
    gap: spacing.xxs,
  },
  detailLabel: {
    color: colors.textMuted,
    fontSize: typography.fontSize.caption,
    letterSpacing: 0.5,
  },
  detailValue: {
    color: colors.text,
    fontSize: typography.fontSize.body,
  },
  mono: {
    fontFamily: typography.fontFamily.mono,
    fontVariant: ['tabular-nums'],
  },
  fields: {
    gap: spacing.md,
  },
  formError: {
    color: colors.danger,
    backgroundColor: colors.dangerSoft,
    borderRadius: 12,
    padding: spacing.md,
    fontSize: typography.fontSize.small,
    lineHeight: typography.lineHeight.body,
  },
  actions: {
    gap: spacing.sm,
  },
  actionButton: {
    width: '100%',
  },
  editButton: {
    width: '100%',
  },
  settings: {
    width: '100%',
    marginTop: spacing.md,
  },
  logout: {
    alignSelf: 'center',
    marginTop: spacing.sm,
  },
});
