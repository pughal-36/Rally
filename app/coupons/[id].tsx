import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { useLocalSearchParams, useRouter } from 'expo-router';
import QRCode from 'react-native-qrcode-svg';

import { getCoupon, type Coupon } from '../../src/api';
import { Badge, Button, Card, Screen } from '../../src/components/ui';
import {
  formatCouponValidityLabel,
  getEffectiveCouponStatus,
  getFriendlyCouponsErrorMessage,
  type CouponTab,
} from '../../src/features/coupons/couponUtils';
import { colors, fontSizes, spacing } from '../../src/theme';

const STATUS_BADGE: Record<
  CouponTab,
  { label: string; variant: 'primary' | 'warning' | 'danger' }
> = {
  active: { label: 'Active', variant: 'primary' },
  used: { label: 'Used', variant: 'warning' },
  expired: { label: 'Expired', variant: 'danger' },
};

/**
 * Coupon detail screen (`app/coupons/[id].tsx`).
 * Displays a scannable QR of `coupon.code`, copy button, terms, and validity.
 */
export default function CouponDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string | string[] }>();
  const couponId = Array.isArray(id) ? id[0] ?? '' : id ?? '';

  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const fetchCoupon = useCallback(async () => {
    if (!couponId) {
      setErrorMessage('Coupon not found.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setErrorMessage(null);
    try {
      const data = await getCoupon(couponId);
      setCoupon(data);
    } catch (error) {
      setErrorMessage(getFriendlyCouponsErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [couponId]);

  useEffect(() => {
    void fetchCoupon();
  }, [fetchCoupon]);

  const handleCopyCode = async () => {
    if (!coupon) {
      return;
    }
    await Clipboard.setStringAsync(coupon.code);
    setCopied(true);
    if (copyTimerRef.current) {
      clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <Screen>
        <View style={styles.stateBox}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.stateTitle}>Loading coupon...</Text>
        </View>
      </Screen>
    );
  }

  if (errorMessage || !coupon) {
    return (
      <Screen>
        <View style={styles.stateBox}>
          <Text style={styles.stateTitle}>Could not open coupon</Text>
          <Text style={styles.stateSubtitle}>
            {errorMessage ?? 'This coupon could not be found.'}
          </Text>
          <Button title="Try again" onPress={() => void fetchCoupon()} />
          <Button
            title="Back to coupons"
            variant="secondary"
            onPress={() => router.back()}
          />
        </View>
      </Screen>
    );
  }

  const effectiveStatus = getEffectiveCouponStatus(coupon);
  const badge = STATUS_BADGE[effectiveStatus];
  const validityLabel = formatCouponValidityLabel(coupon);

  return (
    <Screen scroll contentContainerStyle={styles.container}>
      <View style={styles.topBar}>
        <Button
          title="Back"
          variant="secondary"
          onPress={() => router.back()}
          style={styles.backButton}
        />
        <Badge label={badge.label} variant={badge.variant} />
      </View>

      <Card style={styles.headerCard}>
        <Text style={styles.partnerName}>{coupon.offer.partnerName}</Text>
        <Text style={styles.discountText}>{coupon.offer.discountText}</Text>
        <Text style={styles.offerTitle}>{coupon.offer.title}</Text>
        <Text style={styles.eventTitle}>Won at {coupon.eventTitle}</Text>
      </Card>

      <Card style={styles.qrCard}>
        <Text style={styles.qrHint}>
          Show this QR code to the partner to redeem your reward
        </Text>
        <View style={styles.qrFrame}>
          <QRCode
            value={coupon.code}
            size={200}
            color={colors.text}
            backgroundColor={colors.surface}
          />
        </View>
        <Text style={styles.codeText} selectable>
          {coupon.code}
        </Text>
        <Button
          title={copied ? 'Copied!' : 'Copy code'}
          variant="secondary"
          onPress={() => void handleCopyCode()}
          style={styles.copyButton}
        />
      </Card>

      <Card style={styles.termsCard}>
        <Text style={styles.sectionLabel}>Terms & validity</Text>
        <Text style={styles.description}>{coupon.offer.description}</Text>
        <Text
          style={[
            styles.validityText,
            effectiveStatus === 'expired' && styles.expiredText,
          ]}
        >
          {validityLabel}
        </Text>
      </Card>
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
  },
  backButton: {
    minHeight: 40,
    paddingHorizontal: spacing.md,
  },
  headerCard: {
    gap: spacing.xs,
  },
  partnerName: {
    fontSize: fontSizes.xs,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  discountText: {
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
  qrCard: {
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.lg,
  },
  qrHint: {
    fontSize: fontSizes.sm,
    color: colors.textMuted,
    textAlign: 'center',
  },
  qrFrame: {
    padding: spacing.md,
    backgroundColor: colors.surface,
  },
  codeText: {
    fontSize: fontSizes.lg,
    fontWeight: '700',
    letterSpacing: 1.2,
    color: colors.text,
  },
  copyButton: {
    width: '100%',
  },
  termsCard: {
    gap: spacing.xs,
  },
  sectionLabel: {
    fontSize: fontSizes.sm,
    fontWeight: '700',
    color: colors.text,
  },
  description: {
    fontSize: fontSizes.sm,
    color: colors.textMuted,
    lineHeight: fontSizes.sm * 1.45,
  },
  validityText: {
    marginTop: spacing.xs,
    fontSize: fontSizes.sm,
    fontWeight: '600',
    color: colors.primary,
  },
  expiredText: {
    color: colors.danger,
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
