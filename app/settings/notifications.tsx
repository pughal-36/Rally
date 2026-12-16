import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Switch, Text, View } from 'react-native';
import * as Notifications from 'expo-notifications';

import {
  AppError,
  getNotificationPrefs,
  saveNotificationPrefs,
  type NotificationPrefs,
  type Slot,
} from '../../src/api';
import { Button, Card, Screen } from '../../src/components/ui';
import { requestNotificationPermission } from '../../src/features/notifications/permission';
import { colors, fontSizes, spacing } from '../../src/theme';

const SLOT_ITEMS: { key: Slot; label: string; time: string; description: string }[] = [
  {
    key: 'morning',
    label: 'Morning',
    time: '08:00 AM',
    description: 'Events happening today',
  },
  {
    key: 'afternoon',
    label: 'Afternoon',
    time: '01:00 PM',
    description: 'Events and deadlines today',
  },
  {
    key: 'evening',
    label: 'Evening',
    time: '06:00 PM',
    description: 'Registrations closing within 24 hours',
  },
  {
    key: 'night',
    label: 'Night',
    time: '09:00 PM',
    description: "Tomorrow's events and deadlines",
  },
];

function getFriendlySettingsError(error: unknown): string {
  if (error instanceof AppError && error.code === 'NETWORK') {
    return 'Unable to connect right now. Check your internet connection and try again.';
  }
  return 'Could not update your notification settings right now. Please try again.';
}

/**
 * Notification settings screen (`app/settings/notifications.tsx`).
 * Controls master toggle, daily reminder slots, and OS notification permission.
 */
export default function NotificationSettingsScreen() {
  const [prefs, setPrefs] = useState<NotificationPrefs | null>(null);
  const [permissionGranted, setPermissionGranted] = useState<boolean>(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [loadedPrefs, permission] = await Promise.all([
        getNotificationPrefs(),
        Notifications.getPermissionsAsync(),
      ]);
      setPrefs(loadedPrefs);
      setPermissionGranted(permission.status === 'granted');
    } catch (error) {
      setLoadError(getFriendlySettingsError(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  const persistPrefs = async (nextPrefs: NotificationPrefs) => {
    const previous = prefs;
    setPrefs(nextPrefs);
    setSaving(true);
    setStatusMessage(null);

    try {
      const saved = await saveNotificationPrefs(nextPrefs);
      setPrefs(saved);
      setStatusMessage({
        type: 'success',
        text: 'Reminder settings saved.',
      });
    } catch (error) {
      setPrefs(previous);
      setStatusMessage({
        type: 'error',
        text: getFriendlySettingsError(error),
      });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleMaster = (enabled: boolean) => {
    if (!prefs) {
      return;
    }
    void persistPrefs({ ...prefs, enabled });
  };

  const handleToggleSlot = (slot: Slot, active: boolean) => {
    if (!prefs) {
      return;
    }
    const nextSlots = active
      ? Array.from(new Set([...prefs.slots, slot]))
      : prefs.slots.filter((item) => item !== slot);
    void persistPrefs({ ...prefs, slots: nextSlots });
  };

  const handleRequestPermission = async () => {
    const result = await requestNotificationPermission();
    setPermissionGranted(result.granted);
    if (!result.granted) {
      setStatusMessage({
        type: 'error',
        text: 'Notifications are turned off in your phone settings.',
      });
    } else if (prefs) {
      void persistPrefs(prefs);
    }
  };

  if (loading) {
    return (
      <Screen>
        <View style={styles.stateBox}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.stateTitle}>Loading notification settings...</Text>
        </View>
      </Screen>
    );
  }

  if (loadError || !prefs) {
    return (
      <Screen>
        <View style={styles.stateBox}>
          <Text style={styles.stateTitle}>Could not load settings</Text>
          <Text style={styles.stateSubtitle}>
            {loadError ?? 'Please try again.'}
          </Text>
          <Button title="Try again" onPress={() => void loadSettings()} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen scroll contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Daily reminders</Text>
        <Text style={styles.subtitle}>
          Choose when Rally reminds you about campus events and deadlines.
        </Text>
      </View>

      {!permissionGranted ? (
        <Card style={styles.permissionCard}>
          <Text style={styles.permissionTitle}>
            Notifications are currently off
          </Text>
          <Text style={styles.permissionSubtitle}>
            Allow notifications so Rally can alert you before registration closes.
          </Text>
          <Button
            title="Enable notifications"
            onPress={() => void handleRequestPermission()}
          />
        </Card>
      ) : null}

      {statusMessage ? (
        <Card
          style={[
            styles.statusCard,
            statusMessage.type === 'success'
              ? styles.successCard
              : styles.errorCard,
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

      <Card style={styles.rowCard}>
        <View style={styles.rowText}>
          <Text style={styles.rowTitle}>Enable event reminders</Text>
          <Text style={styles.rowSubtitle}>
            Turn all scheduled reminders on or off
          </Text>
        </View>
        <Switch
          value={prefs.enabled}
          onValueChange={handleToggleMaster}
          disabled={saving}
          trackColor={{ false: colors.border, true: colors.primary }}
        />
      </Card>

      <View style={styles.slotsSection}>
        <Text style={styles.sectionLabel}>Daily reminder times</Text>
        {SLOT_ITEMS.map((item) => {
          const isSlotOn = prefs.slots.includes(item.key);
          return (
            <Card key={item.key} style={styles.rowCard}>
              <View style={styles.rowText}>
                <Text style={styles.rowTitle}>
                  {item.label} ({item.time})
                </Text>
                <Text style={styles.rowSubtitle}>{item.description}</Text>
              </View>
              <Switch
                value={isSlotOn}
                onValueChange={(value) => handleToggleSlot(item.key, value)}
                disabled={saving || !prefs.enabled}
                trackColor={{ false: colors.border, true: colors.primary }}
              />
            </Card>
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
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
  },
  permissionCard: {
    borderColor: colors.warning,
    gap: spacing.sm,
  },
  permissionTitle: {
    fontSize: fontSizes.md,
    fontWeight: '700',
    color: colors.text,
  },
  permissionSubtitle: {
    fontSize: fontSizes.sm,
    color: colors.textMuted,
  },
  statusCard: {
    paddingVertical: spacing.sm,
  },
  successCard: {
    borderColor: colors.success,
  },
  errorCard: {
    borderColor: colors.danger,
  },
  statusText: {
    fontSize: fontSizes.sm,
    fontWeight: '600',
  },
  slotsSection: {
    gap: spacing.sm,
  },
  sectionLabel: {
    fontSize: fontSizes.sm,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  rowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  rowText: {
    flex: 1,
    gap: spacing.xs,
  },
  rowTitle: {
    fontSize: fontSizes.md,
    fontWeight: '600',
    color: colors.text,
  },
  rowSubtitle: {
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
