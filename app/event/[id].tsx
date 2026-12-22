import { useEffect, useState } from 'react';
import {
  Image,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import QRCode from 'react-native-qrcode-svg';

import { AppError, getEvent } from '../../src/api';
import type { EventItem } from '../../src/api/types';
import { Badge, Button, Card, Screen } from '../../src/components/ui';
import {
  formatEventDate,
  isRegistrationClosed,
} from '../../src/features/events/eventUtils';
import { colors, fontSizes, radius, spacing, typography } from '../../src/theme';

type EventLoadState =
  | { status: 'loading' }
  | { status: 'ready'; event: EventItem }
  | { status: 'empty' }
  | { status: 'error'; message: string };

export default function EventDetailsScreen() {
  const { id } = useLocalSearchParams<{ id?: string | string[] }>();
  const eventId = Array.isArray(id) ? id[0] : id;
  const router = useRouter();
  const [state, setState] = useState<EventLoadState>({ status: 'loading' });
  const [now, setNow] = useState(Date.now());
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    if (!eventId) {
      setState({ status: 'empty' });
      return;
    }

    let active = true;
    setState({ status: 'loading' });
    void getEvent(eventId)
      .then((event) => {
        if (active) setState({ status: 'ready', event });
      })
      .catch((error: unknown) => {
        if (!active) return;
        setState({
          status: 'error',
          message:
            error instanceof AppError
              ? error.message
              : 'We could not load this event. Please try again.',
        });
      });

    return () => {
      active = false;
    };
  }, [eventId]);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, []);

  if (state.status === 'loading') {
    return <Screen state="loading" stateMessage="Opening event details…" />;
  }

  if (state.status === 'empty') {
    return (
      <Screen
        state="empty"
        stateTitle="Event not found"
        stateMessage="This event link is missing its event ID."
        actionLabel="Back to campus events"
        onAction={() => router.replace('/(tabs)')}
      />
    );
  }

  if (state.status === 'error') {
    return (
      <Screen
        state="error"
        stateTitle="Event unavailable"
        stateMessage={state.message}
        actionLabel="Back to campus events"
        onAction={() => router.replace('/(tabs)')}
      />
    );
  }

  const { event } = state;
  const closed = isRegistrationClosed(event.registrationDeadline, now);
  const countdown = formatCountdown(event.registrationDeadline, now);

  const openRegistration = async () => {
    setActionError('');
    try {
      await Linking.openURL(event.registrationUrl);
    } catch {
      setActionError(
        'We could not open the registration page. Please try again later.'
      );
    }
  };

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
        <Text style={styles.topLabel}>EVENT NOTE</Text>
        <View style={styles.topSpacer} />
      </View>

      <View style={styles.hero}>
        {event.bannerUrl ? (
          <Image
            source={{ uri: event.bannerUrl }}
            resizeMode="cover"
            style={styles.banner}
          />
        ) : (
          <EventIllustration category={event.category} />
        )}
        <View style={styles.heroCaption}>
          <Text style={styles.heroCaptionText}>RALLY / CAMPUS CALENDAR</Text>
          <Text style={styles.heroCaptionIndex}>01</Text>
        </View>
      </View>

      <View style={styles.body}>
        <View style={styles.badgeRow}>
          <Badge variant="neutral">{event.category}</Badge>
          <Badge variant={closed ? 'error' : 'accent'}>
            {closed ? 'Registration closed' : 'Registration open'}
          </Badge>
        </View>

        <Text style={styles.title}>{event.title}</Text>
        <Text style={styles.description}>
          {event.description || 'More details about this campus event are coming soon.'}
        </Text>

        <Card style={styles.whenCard}>
          <Text style={styles.cardKicker}>THE WHEN & WHERE</Text>
          <Detail label="DATE & TIME" value={formatEventDate(event.startsAt)} />
          <View style={styles.hairline} />
          <Detail label="MEET US AT" value={event.venue} />
        </Card>

        <Card style={styles.deadlineCard}>
          <View style={styles.deadlineTop}>
            <Text style={styles.cardKicker}>REGISTRATION DEADLINE</Text>
            <View style={[styles.deadlineDot, closed && styles.closedDot]} />
          </View>
          <Text style={[styles.countdown, closed && styles.closedText]}>
            {closed ? 'That moment has passed.' : countdown}
          </Text>
          <Text style={styles.deadlineDate}>
            {formatEventDate(event.registrationDeadline)}
          </Text>
        </Card>

        <Card style={styles.qrCard}>
          <Text style={styles.cardKicker}>SAVE THE REGISTRATION LINK</Text>
          <View style={styles.qrFrame}>
            <QRCode
              value={event.registrationUrl}
              size={152}
              color={colors.ink}
              backgroundColor={colors.surface}
              ecl="M"
            />
          </View>
          <Text style={styles.qrCaption}>
            Scan to open the event registration page.
          </Text>
        </Card>

        {actionError ? <Text style={styles.actionError}>{actionError}</Text> : null}
        <Button
          label={closed ? 'Registration closed' : 'Register for this event'}
          disabled={closed}
          onPress={() => void openRegistration()}
          style={styles.registerButton}
        />
      </View>
    </Screen>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detail}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

function EventIllustration({ category }: { category: string }) {
  return (
    <View
      style={styles.illustration}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <View style={styles.illustrationOrbit} />
      <View style={styles.poster}>
        <View style={styles.posterTop} />
        <Text style={styles.posterBrand}>RALLY / EVENT NOTE</Text>
        <Text style={styles.posterTitle}>A DAY{'\n'}WELL SPENT</Text>
        <View style={styles.posterRule} />
        <Text style={styles.posterCategory}>{category.toUpperCase()}</Text>
      </View>
      <View style={styles.illustrationSpark} />
      <View style={styles.illustrationLine} />
    </View>
  );
}

function formatCountdown(deadline: string, now: number): string {
  const remaining = new Date(deadline).getTime() - now;
  if (!Number.isFinite(remaining)) return 'Time to be announced';

  const totalMinutes = Math.max(0, Math.floor(remaining / 60_000));
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;

  if (days > 0) return `${days} days · ${String(hours).padStart(2, '0')} hours`;
  if (hours > 0) return `${hours} hours · ${String(minutes).padStart(2, '0')} min`;
  return `${minutes} minutes left`;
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
    marginBottom: spacing.md,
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
    letterSpacing: 1.4,
  },
  topSpacer: {
    width: 40,
  },
  pressed: {
    opacity: 0.65,
  },
  hero: {
    height: 230,
    overflow: 'hidden',
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  banner: {
    width: '100%',
    height: '100%',
    backgroundColor: colors.surfaceMuted,
  },
  heroCaption: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: 'rgba(255,255,255,0.94)',
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  heroCaptionText: {
    color: colors.textSecondary,
    fontSize: 9,
    letterSpacing: 1,
  },
  heroCaptionIndex: {
    color: colors.accent,
    fontFamily: typography.fontFamily.mono,
    fontSize: 10,
    fontVariant: ['tabular-nums'],
  },
  illustration: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceMuted,
  },
  illustrationOrbit: {
    position: 'absolute',
    width: 188,
    height: 188,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  poster: {
    width: 164,
    height: 132,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.ink,
    backgroundColor: colors.surface,
    transform: [{ rotate: '-4deg' }],
  },
  posterTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 9,
    backgroundColor: colors.accentSoft,
    borderBottomWidth: 1,
    borderBottomColor: colors.ink,
  },
  posterBrand: {
    color: colors.accent,
    fontSize: 8,
    letterSpacing: 1,
    marginTop: spacing.xs,
  },
  posterTitle: {
    color: colors.ink,
    fontFamily: typography.fontFamily.display,
    fontSize: 24,
    lineHeight: 25,
    marginTop: spacing.xs,
  },
  posterRule: {
    width: '100%',
    height: 1,
    backgroundColor: colors.border,
    marginTop: spacing.xs,
  },
  posterCategory: {
    color: colors.textSecondary,
    fontSize: 8,
    letterSpacing: 0.8,
    marginTop: spacing.xs,
  },
  illustrationSpark: {
    position: 'absolute',
    top: 42,
    right: '22%',
    width: 9,
    height: 9,
    borderRadius: radius.full,
    backgroundColor: colors.accent,
  },
  illustrationLine: {
    position: 'absolute',
    bottom: 28,
    left: '18%',
    right: '18%',
    height: 1,
    backgroundColor: colors.ink,
  },
  body: {
    paddingTop: spacing.xl,
    gap: spacing.md,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  title: {
    color: colors.ink,
    fontFamily: typography.fontFamily.display,
    fontSize: typography.fontSize.display,
    lineHeight: typography.lineHeight.display,
  },
  description: {
    color: colors.textSecondary,
    fontSize: fontSizes.md,
    lineHeight: typography.lineHeight.body,
  },
  whenCard: {
    gap: spacing.md,
    padding: spacing.lg,
  },
  cardKicker: {
    color: colors.accent,
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 1.1,
  },
  detail: {
    gap: spacing.xs,
  },
  detailLabel: {
    color: colors.textMuted,
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 1,
  },
  detailValue: {
    color: colors.ink,
    fontFamily: typography.fontFamily.display,
    fontSize: fontSizes.md,
  },
  hairline: {
    height: 1,
    backgroundColor: colors.border,
  },
  deadlineCard: {
    gap: spacing.sm,
    padding: spacing.lg,
    backgroundColor: colors.accentSoft,
    borderColor: colors.accentSoft,
  },
  qrCard: {
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
  },
  qrFrame: {
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  qrCaption: {
    color: colors.textSecondary,
    fontSize: fontSizes.xs,
    textAlign: 'center',
  },
  deadlineTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  deadlineDot: {
    width: 8,
    height: 8,
    borderRadius: radius.full,
    backgroundColor: colors.accent,
  },
  closedDot: {
    backgroundColor: colors.danger,
  },
  countdown: {
    color: colors.ink,
    fontFamily: typography.fontFamily.mono,
    fontSize: fontSizes.md,
    fontVariant: ['tabular-nums'],
  },
  closedText: {
    color: colors.danger,
  },
  deadlineDate: {
    color: colors.textSecondary,
    fontSize: fontSizes.xs,
  },
  actionError: {
    color: colors.danger,
    fontSize: fontSizes.sm,
    lineHeight: typography.lineHeight.body,
  },
  registerButton: {
    marginTop: spacing.xs,
  },
});
