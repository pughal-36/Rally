import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import type { EventItem } from '../../api/types';
import { Badge, Card } from '../../components/ui';
import { colors, fontSizes, radius, spacing } from '../../theme';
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
          >
            <Text style={styles.placeholderText} numberOfLines={1}>
              {event.category.toUpperCase()}
            </Text>
          </View>
        )}

        <View style={styles.body}>
          <View style={styles.badgeRow}>
            <Badge label={event.category} variant="primary" />
            {closingSoon ? (
              <Badge label="Closing soon" variant="warning" />
            ) : null}
            {closed ? <Badge label="Closed" variant="danger" /> : null}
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
    height: 72,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  compactPlaceholder: {
    width: '100%',
    height: 52,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  placeholderBg: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  placeholderText: {
    fontSize: fontSizes.xs,
    fontWeight: '700',
    letterSpacing: 1,
    color: colors.primary,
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
    fontSize: fontSizes.lg,
    fontWeight: '700',
    color: colors.text,
  },
  description: {
    fontSize: fontSizes.sm,
    color: colors.textMuted,
    lineHeight: fontSizes.sm * 1.4,
  },
  metaGroup: {
    marginTop: spacing.xs,
    gap: 2,
  },
  metaText: {
    fontSize: fontSizes.sm,
    color: colors.textMuted,
  },
  deadlineText: {
    marginTop: spacing.xs,
    fontSize: fontSizes.xs,
    fontWeight: '600',
    color: colors.primary,
    borderRadius: radius.sm,
  },
  deadlineUrgent: {
    color: colors.warning,
  },
  deadlineClosed: {
    color: colors.danger,
  },
});
