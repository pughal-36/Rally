import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';

import type { Coupon } from '../../api/types';
import { Badge, Card } from '../../components/ui';
import {
  formatCouponValidityLabel,
  getEffectiveCouponStatus,
} from './couponUtils';
import { colors, fontSizes, radius, spacing, typography } from '../../theme';

type CouponCardProps = {
  coupon: Coupon;
  onPress: (coupon: Coupon) => void;
  style?: StyleProp<ViewStyle>;
};

const statusLabel = {
  active: 'Ready to use',
  used: 'Used',
  expired: 'Expired',
} as const;

export function CouponCard({ coupon, onPress, style }: CouponCardProps) {
  const status = getEffectiveCouponStatus(coupon);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${coupon.offer.partnerName}, ${coupon.offer.discountText}, ${statusLabel[status]}`}
      onPress={() => onPress(coupon)}
      style={({ pressed }) => [pressed && styles.pressed, style]}
    >
      <Card style={styles.card}>
        <View style={styles.top}>
          <Text style={styles.partner}>{coupon.offer.partnerName}</Text>
          <View style={styles.ticketMark}>
            <Text style={styles.ticketMarkText}>R</Text>
          </View>
        </View>
        <Text style={styles.discount}>{coupon.offer.discountText}</Text>
        <Text style={styles.offerTitle}>{coupon.offer.title}</Text>
        <View style={styles.rule} />
        <View style={styles.footer}>
          <View style={styles.footerCopy}>
            <Text style={styles.eventTitle} numberOfLines={1}>
              {coupon.eventTitle}
            </Text>
            <Text style={styles.validUntil}>
              {formatCouponValidityLabel(coupon).toUpperCase()}
            </Text>
          </View>
          <Badge
            variant={
              status === 'active'
                ? 'accent'
                : status === 'used'
                  ? 'neutral'
                  : 'error'
            }
          >
            {statusLabel[status]}
          </Badge>
        </View>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderStyle: 'solid',
  },
  pressed: {
    opacity: 0.78,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  partner: {
    color: colors.textSecondary,
    fontSize: fontSizes.xs,
    fontWeight: '600',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  ticketMark: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
  },
  ticketMarkText: {
    color: colors.accent,
    fontFamily: typography.fontFamily.display,
    fontSize: fontSizes.md,
  },
  discount: {
    color: colors.ink,
    fontFamily: typography.fontFamily.display,
    fontSize: typography.fontSize.heading,
  },
  offerTitle: {
    color: colors.textSecondary,
    fontSize: fontSizes.sm,
    lineHeight: typography.lineHeight.body,
  },
  rule: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.xs,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  footerCopy: {
    flex: 1,
    gap: spacing.xxs,
  },
  eventTitle: {
    color: colors.ink,
    fontSize: fontSizes.xs,
    fontWeight: '600',
  },
  validUntil: {
    color: colors.textMuted,
    fontFamily: typography.fontFamily.mono,
    fontSize: 8,
    fontVariant: ['tabular-nums'],
    letterSpacing: 0.35,
  },
});
