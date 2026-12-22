import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import type { EventItem } from '../../api/types';
import { Badge, Card } from '../../components/ui';
import { colors, fontSizes, radius, spacing, typography } from '../../theme';
import {
  formatDeadlineLabel,
  formatEventDate,
  isClosingSoon,
  isRegistrationClosed,
} from './eventUtils';

export interface EventCardProps {
  event: EventItem;
  onPress: (event: EventItem) => void;
  /** Compact layout for the horizontal "Closing soon" section. */
  compact?: boolean;
}

/**
 * Displays a single campus event summary card with category, timing, venue,
 * and registration deadline status.
 */
export function EventCard({ event, onPress, compact = false }: EventCardProps) {
  const closed = isRegistrationClosed(event.registrationDeadline);
  const closingSoon = !closed && isClosingSoon(event.registrationDeadline);
  const deadlineLabel = formatDeadlineLabel(event.registrationDeadline);

  return (
    <Pressable
      onPress={() => onPress(event)}
      accessibilityRole="button"
      accessibilityLabel={`${event.title}, ${event.category}, ${deadlineLabel}`}
      style={({ pressed }) => [
        compact ? styles.compactWrapper : styles.fullWrapper,
        pressed && styles.pressed,
      ]}
    >
      <Card style={styles.card}>
        {event.bannerUrl ? (
          <Image
            source={{ uri: event.bannerUrl }}
            style={compact ? styles.compactBanner : styles.banner}
            resizeMode="cover"
          />
        ) : (
          <View
            style={[
              compact ? styles.compactPlaceholder : styles.placeholder,
              styles.placeholderBg,
            ]}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          >
            <View style={styles.placeholderOrbit} />
            <View style={styles.placeholderTicket}>
              <Text style={styles.placeholderKicker}>RALLY / EVENT NOTE</Text>
              <View style={styles.placeholderRule} />
              <Text style={styles.placeholderText} numberOfLines={1}>
                {event.category.toUpperCase()}
              </Text>
            </View>
            <View style={styles.placeholderAccent} />
          </View>
        )}

        <View style={styles.body}>
          <View style={styles.badgeRow}>
            <Badge label={event.category} variant="neutral" />
            {closingSoon ? (
              <Badge label="Closing soon" variant="accent" />
            ) : null}
            {closed ? <Badge label="Closed" variant="error" /> : null}
          </View>

          <Text style={styles.title} numberOfLines={2}>
            {event.title}
          </Text>

          {!compact && event.description ? (
            <Text style={styles.description} numberOfLines={2}>
              {event.description}
            </Text>
          ) : null}

          <View style={styles.metaGroup}>
            <Text style={styles.metaText} numberOfLines={1}>
              {formatEventDate(event.startsAt)}
            </Text>
            <Text style={styles.metaText} numberOfLines={1}>
              {event.venue}
            </Text>
          </View>

          <Text
            style={[
              styles.deadlineText,
              closingSoon && styles.deadlineUrgent,
              closed && styles.deadlineClosed,
            ]}
            numberOfLines={1}
          >
            {deadlineLabel}
          </Text>
        </View>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fullWrapper: {
    width: '100%',
  },
  compactWrapper: {
    width: 260,
  },
  pressed: {
    opacity: 0.85,
  },
  card: {
    overflow: 'hidden',
    padding: 0,
    borderRadius: radius.lg,
  },
  banner: {
    width: '100%',
    height: 140,
    backgroundColor: colors.border,
  },
  compactBanner: {
    width: '100%',
    height: 96,
    backgroundColor: colors.border,
  },
  placeholder: {
    width: '100%',
    height: 144,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  compactPlaceholder: {
    width: '100%',
    height: 96,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  placeholderBg: {
    backgroundColor: colors.surfaceMuted,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  placeholderOrbit: {
    position: 'absolute',
    width: 124,
    height: 124,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  placeholderTicket: {
    width: 168,
    minHeight: 76,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.ink,
    backgroundColor: colors.surface,
    transform: [{ rotate: '-3deg' }],
  },
  placeholderKicker: {
    color: colors.accent,
    fontSize: 8,
    fontWeight: '600',
    letterSpacing: 1,
  },
  placeholderRule: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.xs,
  },
  placeholderText: {
    color: colors.ink,
    fontFamily: typography.fontFamily.display,
    fontSize: fontSizes.lg,
  },
  placeholderAccent: {
    position: 'absolute',
    right: '22%',
    top: '25%',
    width: 9,
    height: 9,
    borderRadius: radius.full,
    backgroundColor: colors.accent,
  },
  body: {
    padding: spacing.md,
    gap: spacing.xs,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginBottom: spacing.xs,
  },
  title: {
    color: colors.ink,
    fontFamily: typography.fontFamily.display,
    fontSize: typography.fontSize.subtitle,
    lineHeight: typography.lineHeight.heading,
  },
  description: {
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
    lineHeight: fontSizes.sm * 1.4,
  },
  metaGroup: {
    marginTop: spacing.xs,
    gap: 2,
  },
  metaText: {
    color: colors.textSecondary,
    fontFamily: typography.fontFamily.mono,
    fontVariant: ['tabular-nums'],
    fontSize: fontSizes.xs,
  },
  deadlineText: {
    marginTop: spacing.xs,
    fontSize: fontSizes.xs,
    fontWeight: '600',
    color: colors.ink,
    borderRadius: radius.sm,
  },
  deadlineUrgent: {
    color: colors.warning,
  },
  deadlineClosed: {
    color: colors.danger,
  },
});
