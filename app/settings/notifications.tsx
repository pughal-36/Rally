import { useCallback, useEffect, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';

import {
  AppError,
  getNotificationPrefs,
  saveNotificationPrefs,
  syncReminders,
} from '../../src/api';
import type { NotificationPrefs, Slot } from '../../src/api/types';
import { Button, Card, Screen } from '../../src/components/ui';
import {
  hasNotificationPermission,
  requestNotificationPermission,
} from '../../src/features/notifications/permission';
import { colors, fontSizes, radius, spacing, typography } from '../../src/theme';

type SettingsState =
  | { status: 'loading' }
  | {
      status: 'ready';
      prefs: NotificationPrefs;
      permissionGranted: boolean;
    }
  | { status: 'error'; message: string };

const slotRows: { slot: Slot; title: string; time: string; note: string }[] = [
  {
    slot: 'morning',
    title: 'A fresh start',
    time: '08:00',
    note: 'Events happening today',
  },
  {
    slot: 'afternoon',
    title: 'A midday nudge',
    time: '13:00',
    note: 'Today’s events and deadlines',
  },
  {
    slot: 'evening',
    title: 'Before the day ends',
    time: '18:00',
    note: 'Registrations closing soon',
  },
  {
    slot: 'night',
    title: 'For tomorrow',
    time: '21:00',
    note: 'What’s coming up next',
  },
];

export default function NotificationSettingsScreen() {
  const router = useRouter();
  const [state, setState] = useState<SettingsState>({ status: 'loading' });
  const [saving, setSaving] = useState(false);
  const [checkingPermission, setCheckingPermission] = useState(false);
  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const loadSettings = useCallback(async () => {
    setState({ status: 'loading' });
    setErrorMessage('');
    try {
      const [prefs, permissionGranted] = await Promise.all([
        getNotificationPrefs(),
        hasNotificationPermission(),
      ]);
      setState({ status: 'ready', prefs, permissionGranted });
    } catch (error) {
      setState({
        status: 'error',
        message:
          error instanceof AppError
            ? error.message
            : 'We could not load your reminder settings. Please try again.',
      });
    }
  }, []);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  const updatePrefs = (patch: Partial<NotificationPrefs>) => {
    if (state.status !== 'ready') return;
    setMessage('');
    setErrorMessage('');
    setState({
      ...state,
      prefs: { ...state.prefs, ...patch },
    });
  };

  const toggleSlot = (slot: Slot, enabled: boolean) => {
    if (state.status !== 'ready') return;
    const slots = enabled
      ? [...state.prefs.slots, slot]
      : state.prefs.slots.filter((item) => item !== slot);
    updatePrefs({ slots });
  };

  const toggleMaster = async (enabled: boolean) => {
    if (state.status !== 'ready') return;
    if (enabled && !state.permissionGranted) {
      setCheckingPermission(true);
      setErrorMessage('');
      try {
        const permissionGranted = await requestNotificationPermission();
        if (!permissionGranted) {
          setErrorMessage(
            'Notifications are still turned off. You can enable them in your device settings.'
          );
          return;
        }
        setState({
          status: 'ready',
          prefs: { ...state.prefs, enabled: true },
          permissionGranted: true,
        });
      } catch {
        setErrorMessage(
          'We could not request notification access. Please try again in a moment.'
        );
      } finally {
        setCheckingPermission(false);
      }
      return;
    }
    updatePrefs({ enabled });
  };

  const save = async () => {
    if (state.status !== 'ready') return;
    setSaving(true);
    setErrorMessage('');
    setMessage('');
    try {
      const prefs = await saveNotificationPrefs(state.prefs);
      setState({ ...state, prefs });
      setMessage('Your reminder schedule is up to date.');
    } catch (error) {
      setErrorMessage(
        error instanceof AppError
          ? error.message
          : 'We could not save your settings. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  const enablePermission = async () => {
    setCheckingPermission(true);
    setErrorMessage('');
    setMessage('');
    try {
      const permissionGranted = await requestNotificationPermission();
      if (!permissionGranted) {
        setErrorMessage(
          'Permission was not granted. You can change this in your device settings.'
        );
        return;
      }
      const result = await syncReminders();
      if (state.status === 'ready') {
        setState({ ...state, permissionGranted: true });
      }
      setMessage(
        result.scheduled > 0
          ? `Notifications are ready. ${result.scheduled} reminders are scheduled.`
          : 'Notifications are ready. New reminders will appear when there are events to share.'
      );
    } catch (error) {
      setErrorMessage(
        error instanceof AppError
          ? error.message
          : 'We could not turn on reminders. Please try again.'
      );
    } finally {
      setCheckingPermission(false);
    }
  };

  if (state.status === 'loading') {
    return <Screen state="loading" stateMessage="Loading your reminders…" />;
  }
  if (state.status === 'error') {
    return (
      <Screen
        state="error"
        stateTitle="Settings unavailable"
        stateMessage={state.message}
        actionLabel="Try again"
        onAction={() => void loadSettings()}
      />
    );
  }

  return (
    <Screen contentStyle={styles.content}>
      <View style={styles.topBar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={() => router.back()}
          style={({ pressed }) => [
            styles.backButton,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.backArrow}>‹</Text>
        </Pressable>
        <Text style={styles.topLabel}>A NOTE WHEN IT MATTERS</Text>
        <View style={styles.topSpacer} />
      </View>

      <Text style={styles.kicker}>YOUR DAILY RHYTHM</Text>
      <Text style={styles.title}>A little heads-up.</Text>
      <Text style={styles.intro}>
        Choose when Rally can remind you about events and registration deadlines.
      </Text>

      {!state.permissionGranted ? (
        <Card style={styles.permissionCard}>
          <Text style={styles.permissionTitle}>Allow local reminders</Text>
          <Text style={styles.permissionCopy}>
            Rally uses on-device notifications only. You can change this anytime.
          </Text>
          <Button
            label="Enable notifications"
            loading={checkingPermission}
            disabled={checkingPermission}
            onPress={() => void enablePermission()}
            style={styles.permissionButton}
          />
        </Card>
      ) : null}

      <Card style={styles.masterCard}>
        <View style={styles.masterCopy}>
          <Text style={styles.masterTitle}>Daily event reminders</Text>
          <Text style={styles.masterSubtitle}>
            {state.prefs.enabled ? 'Your chosen times are on.' : 'All reminders are paused.'}
          </Text>
        </View>
        <Switch
          accessibilityLabel="Enable daily event reminders"
          value={state.prefs.enabled}
          onValueChange={(enabled) => void toggleMaster(enabled)}
          disabled={checkingPermission}
          trackColor={{ false: colors.border, true: colors.accent }}
          thumbColor={colors.surface}
        />
      </Card>

      <View style={styles.slotHeading}>
        <Text style={styles.slotHeadingTitle}>Choose your moments</Text>
        <Text style={styles.slotHeadingNote}>LOCAL TIME</Text>
      </View>

      <View style={styles.slotList}>
        {slotRows.map(({ slot, title, time, note }) => {
          const enabled = state.prefs.slots.includes(slot);
          return (
            <Card key={slot} style={styles.slotCard}>
              <View style={styles.slotCopy}>
                <View style={styles.slotTitleRow}>
                  <Text style={styles.slotTitle}>{title}</Text>
                  <Text style={styles.slotTime}>{time}</Text>
                </View>
                <Text style={styles.slotNote}>{note}</Text>
              </View>
              <Switch
                accessibilityLabel={`${title} reminder at ${time}`}
                value={enabled}
                onValueChange={(value) => toggleSlot(slot, value)}
                disabled={!state.prefs.enabled || checkingPermission}
                trackColor={{ false: colors.border, true: colors.accent }}
                thumbColor={colors.surface}
              />
            </Card>
          );
        })}
      </View>

      {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}
      {message ? <Text style={styles.success}>{message}</Text> : null}
      <Button
        label="Save reminder settings"
        loading={saving}
        disabled={saving}
        onPress={() => void save()}
        style={styles.saveButton}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxxl,
  },
  topBar: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xl,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  backArrow: {
    color: colors.ink,
    fontSize: 28,
    lineHeight: 32,
    marginTop: -4,
  },
  topLabel: {
    color: colors.textMuted,
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 1.1,
  },
  topSpacer: {
    width: 40,
  },
  pressed: {
    opacity: 0.65,
  },
  kicker: {
    color: colors.accent,
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 1.2,
  },
  title: {
    color: colors.ink,
    fontFamily: typography.fontFamily.display,
    fontSize: typography.fontSize.display,
    lineHeight: typography.lineHeight.display,
    marginTop: spacing.xs,
  },
  intro: {
    color: colors.textSecondary,
    fontSize: fontSizes.sm,
    lineHeight: typography.lineHeight.body,
    marginTop: spacing.sm,
    marginBottom: spacing.xl,
  },
  permissionCard: {
    gap: spacing.sm,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  permissionTitle: {
    color: colors.ink,
    fontFamily: typography.fontFamily.display,
    fontSize: fontSizes.md,
  },
  permissionCopy: {
    color: colors.textSecondary,
    fontSize: fontSizes.xs,
    lineHeight: typography.lineHeight.body,
  },
  permissionButton: {
    marginTop: spacing.xs,
  },
  masterCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
  },
  masterCopy: {
    flex: 1,
    gap: spacing.xs,
  },
  masterTitle: {
    color: colors.ink,
    fontSize: fontSizes.sm,
    fontWeight: '600',
  },
  masterSubtitle: {
    color: colors.textSecondary,
    fontSize: fontSizes.xs,
    lineHeight: typography.lineHeight.compact,
  },
  slotHeading: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginTop: spacing.xl,
    marginBottom: spacing.sm,
  },
  slotHeadingTitle: {
    color: colors.ink,
    fontFamily: typography.fontFamily.display,
    fontSize: fontSizes.md,
  },
  slotHeadingNote: {
    color: colors.textMuted,
    fontFamily: typography.fontFamily.mono,
    fontSize: 8,
    letterSpacing: 0.8,
  },
  slotList: {
    gap: spacing.sm,
  },
  slotCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
  },
  slotCopy: {
    flex: 1,
    gap: spacing.xs,
  },
  slotTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  slotTitle: {
    color: colors.text,
    fontSize: fontSizes.sm,
    fontWeight: '600',
  },
  slotTime: {
    color: colors.accent,
    fontFamily: typography.fontFamily.mono,
    fontSize: fontSizes.xs,
    fontVariant: ['tabular-nums'],
  },
  slotNote: {
    color: colors.textSecondary,
    fontSize: fontSizes.xs,
  },
  error: {
    color: colors.danger,
    fontSize: fontSizes.xs,
    lineHeight: typography.lineHeight.body,
    marginTop: spacing.md,
  },
  success: {
    color: colors.success,
    fontSize: fontSizes.xs,
    lineHeight: typography.lineHeight.body,
    marginTop: spacing.md,
  },
  saveButton: {
    marginTop: spacing.xl,
  },
});
