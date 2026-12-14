import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Coupon } from '../../api/types';
import { Badge, Card } from '../../components/ui';
import { colors, fontSizes, radius, spacing } from '../../theme';
import {
  formatCouponValidityLabel,
  getEffectiveCouponStatus,
  type CouponTab,
} from './couponUtils';

export interface CouponCardProps {
  coupon: Coupon;
  onPress: (coupon: Coupon) => void;
}

const STATUS_BADGE: Record<
  CouponTab,
  { label: string; variant: 'primary' | 'warning' | 'danger' }
> = {
  active: { label: 'Active', variant: 'primary' },
  used: { label: 'Used', variant: 'warning' },
  expired: { label: 'Expired', variant: 'danger' },
};

/**
 * Displays a single student coupon with partner name, discount highlight,
 * event name, expiry/validity date, and status badge.
 */
export function CouponCard({ coupon, onPress }: CouponCardProps) {
  const effectiveStatus = getEffectiveCouponStatus(coupon);
  const badge = STATUS_BADGE[effectiveStatus];
  const validityLabel = formatCouponValidityLabel(coupon);
  const isInactive = effectiveStatus !== 'active';

  return (
    <Pressable
      onPress={() => onPress(coupon)}
      accessibilityRole="button"
      accessibilityLabel={`${coupon.offer.partnerName}, ${coupon.offer.discountText}, ${badge.label}, ${validityLabel}`}
      style={({ pressed }) => [
        styles.wrapper,
        isInactive && styles.inactive,
        pressed && styles.pressed,
      ]}
    >
      <Card style={styles.card}>
        <View style={styles.topRow}>
          <Text style={styles.partnerName} numberOfLines={1}>
            {coupon.offer.partnerName}
          </Text>
          <Badge label={badge.label} variant={badge.variant} />
        </View>

        <Text style={styles.discountText} numberOfLines={1}>
          {coupon.offer.discountText}
        </Text>

        <Text style={styles.offerTitle} numberOfLines={2}>
          {coupon.offer.title}
        </Text>

        <Text style={styles.eventTitle} numberOfLines={1}>
          Won at {coupon.eventTitle}
        </Text>

        <View style={styles.footer}>
          <Text
            style={[
              styles.validityText,
              effectiveStatus === 'expired' && styles.expiredText,
            ]}
            numberOfLines={1}
          >
            {validityLabel}
          </Text>
          <Text style={styles.actionHint}>
            {effectiveStatus === 'active' ? 'Tap for QR' : 'View details'}
          </Text>
        </View>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  inactive: {
    opacity: 0.72,
  },
  pressed: {
    opacity: 0.85,
  },
  card: {
    padding: spacing.md,
    gap: spacing.xs,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  partnerName: {
    flex: 1,
    fontSize: fontSizes.sm,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  discountText: {
    marginTop: spacing.xs,
    fontSize: fontSizes.xl,
    fontWeight: '700',
    color: colors.primary,
  },
  offerTitle: {
    fontSize: fontSizes.lg,
    fontWeight: '600',
    color: colors.text,
  },
  eventTitle: {
    fontSize: fontSizes.sm,
    color: colors.textMuted,
  },
  footer: {
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    borderRadius: radius.sm,
  },
  validityText: {
    flex: 1,
    fontSize: fontSizes.xs,
    fontWeight: '600',
    color: colors.textMuted,
  },
  expiredText: {
    color: colors.danger,
  },
  actionHint: {
    fontSize: fontSizes.xs,
    fontWeight: '700',
    color: colors.primary,
  },
});
