import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import QRCode from 'react-native-qrcode-svg';

import { AppError, getCoupon } from '../../src/api';
import type { Coupon } from '../../src/api/types';
import { Badge, Button, Card, Screen } from '../../src/components/ui';
import {
  formatCouponDate,
  getCouponStatus,
} from '../../src/features/coupons/couponUtils';
import { colors, fontSizes, radius, spacing, typography } from '../../src/theme';

type CouponState =
  | { status: 'loading' }
  | { status: 'ready'; coupon: Coupon }
  | { status: 'error'; message: string };

export default function CouponDetailScreen() {
  const { id } = useLocalSearchParams<{ id?: string | string[] }>();
  const couponId = Array.isArray(id) ? id[0] : id;
  const router = useRouter();
  const [state, setState] = useState<CouponState>({ status: 'loading' });
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState('');

  useEffect(() => {
    if (!couponId) {
      setState({
        status: 'error',
        message: 'We could not find this coupon. Return to your coupons and try again.',
      });
      return;
    }

    let active = true;
    setState({ status: 'loading' });
    void getCoupon(couponId)
      .then((coupon) => {
        if (active) setState({ status: 'ready', coupon });
      })
      .catch((error: unknown) => {
        if (!active) return;
        setState({
          status: 'error',
          message:
            error instanceof AppError
              ? error.message
              : 'We could not open this coupon. Please try again.',
        });
      });

    return () => {
      active = false;
    };
  }, [couponId]);

  if (state.status === 'loading') {
    return <Screen state="loading" stateMessage="Opening your reward…" />;
  }

  if (state.status === 'error') {
    return (
      <Screen
        state="error"
        stateTitle="Coupon unavailable"
        stateMessage={state.message}
        actionLabel="Back to coupons"
        onAction={() => router.replace('/coupons')}
      />
    );
  }

  const { coupon } = state;
  const status = getCouponStatus(coupon);
  const active = status === 'issued';

  const copyCode = async () => {
    setCopyError('');
    try {
      await Clipboard.setStringAsync(coupon.code);
      setCopied(true);
    } catch {
      setCopyError('We could not copy the code. You can select and copy it manually.');
      setCopied(false);
    }
  };

  return (
    <Screen contentStyle={styles.content}>
      <View style={styles.topBar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to coupons"
          onPress={() => router.back()}
          style={({ pressed }) => [
            styles.backButton,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.backArrow}>‹</Text>
        </Pressable>
        <Text style={styles.topLabel}>YOUR REWARD</Text>
        <View style={styles.topSpacer} />
      </View>

      <View style={styles.heading}>
        <Text style={styles.kicker}>{coupon.offer.partnerName.toUpperCase()}</Text>
        <Text style={styles.title}>{coupon.offer.discountText}</Text>
        <Text style={styles.offerTitle}>{coupon.offer.title}</Text>
      </View>

      <Card style={styles.qrCard}>
        {active ? (
          <>
            <Text style={styles.qrKicker}>PRESENT THIS CODE</Text>
            <View style={styles.qrFrame}>
              <QRCode
                value={coupon.code}
                size={196}
                color={colors.ink}
                backgroundColor={colors.surface}
                ecl="M"
              />
            </View>
            <Text style={styles.code}>{coupon.code}</Text>
            <Button
              label={copied ? 'Copied' : 'Copy code'}
              variant="secondary"
              onPress={() => void copyCode()}
              style={styles.copyButton}
            />
            {copyError ? <Text style={styles.copyError}>{copyError}</Text> : null}
          </>
        ) : (
          <View style={styles.inactiveMessage}>
            <Badge variant={status === 'expired' ? 'error' : 'neutral'}>
              {status === 'expired' ? 'Expired' : 'Already used'}
            </Badge>
            <Text style={styles.inactiveTitle}>
              {status === 'expired'
                ? 'This reward has expired.'
                : 'This reward has already been redeemed.'}
            </Text>
          </View>
        )}
      </Card>

      <Card style={styles.termsCard}>
        <Text style={styles.termsHeading}>A FEW DETAILS</Text>
        <Text style={styles.description}>{coupon.offer.description}</Text>
        <View style={styles.rule} />
        <Detail label="FOR" value={coupon.eventTitle} />
        <Detail
          label="VALID UNTIL"
          value={formatCouponDate(coupon.offer.validUntil)}
          mono
        />
        <Detail
          label="ISSUED"
          value={formatCouponDate(coupon.issuedAt)}
          mono
        />
      </Card>

      <Button
        label="Back to my coupons"
        variant="text"
        onPress={() => router.replace('/coupons')}
        style={styles.backLink}
      />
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
    letterSpacing: 1.4,
  },
  topSpacer: {
    width: 40,
  },
  pressed: {
    opacity: 0.65,
  },
  heading: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  kicker: {
    color: colors.accent,
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 1.3,
  },
  title: {
    color: colors.ink,
    fontFamily: typography.fontFamily.display,
    fontSize: typography.fontSize.display,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  offerTitle: {
    color: colors.textSecondary,
    fontSize: fontSizes.sm,
    marginTop: spacing.xs,
  },
  qrCard: {
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.xl,
    borderRadius: radius.xl,
  },
  qrKicker: {
    color: colors.textMuted,
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 1.2,
  },
  qrFrame: {
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  code: {
    color: colors.ink,
    fontFamily: typography.fontFamily.mono,
    fontSize: fontSizes.md,
    fontVariant: ['tabular-nums'],
    letterSpacing: 1,
  },
  copyButton: {
    minWidth: 150,
  },
  copyError: {
    color: colors.danger,
    fontSize: fontSizes.xs,
    textAlign: 'center',
  },
  inactiveMessage: {
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.xl,
  },
  inactiveTitle: {
    color: colors.textSecondary,
    fontFamily: typography.fontFamily.display,
    fontSize: fontSizes.md,
    textAlign: 'center',
  },
  termsCard: {
    gap: spacing.md,
    marginTop: spacing.lg,
    padding: spacing.lg,
  },
  termsHeading: {
    color: colors.accent,
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 1.1,
  },
  description: {
    color: colors.textSecondary,
    fontSize: fontSizes.sm,
    lineHeight: typography.lineHeight.body,
  },
  rule: {
    height: 1,
    backgroundColor: colors.border,
  },
  detail: {
    gap: spacing.xxs,
  },
  detailLabel: {
    color: colors.textMuted,
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 0.8,
  },
  detailValue: {
    color: colors.ink,
    fontSize: fontSizes.sm,
  },
  mono: {
    fontFamily: typography.fontFamily.mono,
    fontVariant: ['tabular-nums'],
  },
  backLink: {
    alignSelf: 'center',
    marginTop: spacing.md,
  },
});
