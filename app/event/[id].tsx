import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import QRCode from 'react-native-qrcode-svg';

import { getEvent, type EventItem } from '../../src/api';
import { Badge, Button, Card, Screen } from '../../src/components/ui';
import {
  formatDeadlineLabel,
  formatEventDate,
  getFriendlyEventsErrorMessage,
  isClosingSoon,
  isRegistrationClosed,
} from '../../src/features/events/eventUtils';
import { colors, fontSizes, radius, spacing } from '../../src/theme';

/**
 * Event details screen (`app/event/[id].tsx`).
 * Displays event info, live deadline countdown, registration link, and QR code.
 */
export default function EventDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string | string[] }>();
  const eventId = Array.isArray(id) ? id[0] ?? '' : id ?? '';

  const [event, setEvent] = useState<EventItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const fetchEvent = useCallback(async () => {
    if (!eventId) {
      setErrorMessage('Event not found.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setErrorMessage(null);
    try {
      const item = await getEvent(eventId);
      setEvent(item);
    } catch (error) {
      setErrorMessage(getFriendlyEventsErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    void fetchEvent();
  }, [fetchEvent]);

  useEffect(() => {
    const timer = setInterval(() => {
      setNowMs(Date.now());
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  const handleOpenRegistration = async () => {
    if (!event || !event.registrationUrl) {
      Alert.alert(
        'Registration link unavailable',
        'This event does not have a registration link yet.'
      );
      return;
    }

    try {
      const supported = await Linking.canOpenURL(event.registrationUrl);
      if (!supported) {
        Alert.alert(
          'Cannot open link',
          'Your device could not open this registration link.'
        );
        return;
      }
      await Linking.openURL(event.registrationUrl);
    } catch {
      Alert.alert(
        'Cannot open link',
        'Something went wrong while opening the registration page.'
      );
    }
  };

  if (loading) {
    return (
      <Screen>
        <View style={styles.stateBox}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.stateTitle}>Loading event details...</Text>
        </View>
      </Screen>
    );
  }

  if (errorMessage || !event) {
    return (
      <Screen>
        <View style={styles.stateBox}>
          <Text style={styles.stateTitle}>Could not load event</Text>
          <Text style={styles.stateSubtitle}>
            {errorMessage ?? 'This event could not be found.'}
          </Text>
          <Button title="Try again" onPress={() => void fetchEvent()} />
          <Button
            title="Back to events"
            variant="secondary"
            onPress={() => router.back()}
          />
        </View>
      </Screen>
    );
  }

  const closed = isRegistrationClosed(event.registrationDeadline, nowMs);
  const closingSoon =
    !closed && isClosingSoon(event.registrationDeadline, nowMs);
  const countdownLabel = formatDeadlineLabel(event.registrationDeadline, nowMs);

  return (
    <Screen scroll contentContainerStyle={styles.container}>
      <View style={styles.topBar}>
        <Button
          title="Back"
          variant="secondary"
          onPress={() => router.back()}
          style={styles.backButton}
        />
        <View style={styles.badgeRow}>
          <Badge label={event.category} variant="primary" />
          {closingSoon ? <Badge label="Closing soon" variant="warning" /> : null}
          {closed ? <Badge label="Closed" variant="danger" /> : null}
        </View>
      </View>

      <Card style={styles.heroCard}>
        {event.bannerUrl ? (
          <Image
            source={{ uri: event.bannerUrl }}
            style={styles.banner}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.placeholder}>
            <Text style={styles.placeholderText}>
              {event.category.toUpperCase()}
            </Text>
          </View>
        )}

        <View style={styles.heroBody}>
          <Text style={styles.title}>{event.title}</Text>
          <Text style={styles.description}>{event.description}</Text>

          <View style={styles.metaList}>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>When</Text>
              <Text style={styles.metaValue}>
                {formatEventDate(event.startsAt)}
              </Text>
            </View>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Venue</Text>
              <Text style={styles.metaValue}>{event.venue}</Text>
            </View>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Deadline</Text>
              <Text
                style={[
                  styles.metaValue,
                  closingSoon && styles.urgentText,
                  closed && styles.closedText,
                ]}
              >
                {countdownLabel}
              </Text>
            </View>
          </View>
        </View>
      </Card>

      <Button
        title={closed ? 'Registration closed' : 'Register'}
        disabled={closed}
        onPress={() => void handleOpenRegistration()}
      />

      {event.registrationUrl ? (
        <Card style={styles.qrCard}>
          <Text style={styles.qrTitle}>Registration QR</Text>
          <Text style={styles.qrSubtitle}>
            Scan to open the registration page on another device
          </Text>
          <View style={styles.qrFrame}>
            <QRCode
              value={event.registrationUrl}
              size={160}
              color={colors.text}
              backgroundColor={colors.surface}
            />
          </View>
        </Card>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  backButton: {
    minHeight: 40,
    paddingHorizontal: spacing.md,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  heroCard: {
    padding: 0,
    overflow: 'hidden',
  },
  banner: {
    width: '100%',
    height: 180,
    backgroundColor: colors.border,
  },
  placeholder: {
    width: '100%',
    height: 88,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  placeholderText: {
    fontSize: fontSizes.xs,
    fontWeight: '700',
    letterSpacing: 1,
    color: colors.primary,
  },
  heroBody: {
    padding: spacing.md,
    gap: spacing.md,
  },
  title: {
    fontSize: fontSizes.xl,
    fontWeight: '700',
    color: colors.text,
  },
  description: {
    fontSize: fontSizes.md,
    color: colors.textMuted,
    lineHeight: fontSizes.md * 1.45,
  },
  metaList: {
    gap: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  metaLabel: {
    fontSize: fontSizes.sm,
    color: colors.textMuted,
  },
  metaValue: {
    flex: 1,
    textAlign: 'right',
    fontSize: fontSizes.sm,
    fontWeight: '600',
    color: colors.text,
  },
  urgentText: {
    color: colors.warning,
  },
  closedText: {
    color: colors.danger,
  },
  qrCard: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  qrTitle: {
    fontSize: fontSizes.md,
    fontWeight: '700',
    color: colors.text,
  },
  qrSubtitle: {
    fontSize: fontSizes.xs,
    color: colors.textMuted,
    textAlign: 'center',
  },
  qrFrame: {
    padding: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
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
