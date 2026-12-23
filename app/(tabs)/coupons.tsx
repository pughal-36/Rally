import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';

import { AppError, getSession, listMyCoupons } from '../../src/api';
import type { Coupon } from '../../src/api/types';
import { Badge, Button, Card, Screen } from '../../src/components/ui';
import { CouponCard } from '../../src/features/coupons/CouponCard';
import { getCouponStatus } from '../../src/features/coupons/couponUtils';
import { colors, fontSizes, radius, spacing, typography } from '../../src/theme';

type CouponFilter = 'issued' | 'redeemed' | 'expired';

const filters: { key: CouponFilter; label: string }[] = [
  { key: 'issued', label: 'Active' },
  { key: 'redeemed', label: 'Used' },
  { key: 'expired', label: 'Expired' },
];

export default function CouponsScreen() {
  const router = useRouter();
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [filter, setFilter] = useState<CouponFilter>('issued');
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const loadCoupons = useCallback(async () => {
    setLoading(true);
    setErrorMessage('');
    try {
      const [currentCoupons, student] = await Promise.all([
        listMyCoupons(),
        getSession(),
      ]);
      setCoupons(currentCoupons);
      setIsAdmin(student?.role === 'admin');
    } catch (error) {
      setErrorMessage(
        error instanceof AppError
          ? error.message
          : 'We could not load your coupons. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCoupons();
  }, [loadCoupons]);

  const filteredCoupons = useMemo(
    () => coupons.filter((coupon) => getCouponStatus(coupon) === filter),
    [coupons, filter]
  );

  return (
    <Screen scroll={false} contentStyle={styles.screen}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.kicker}>A LITTLE SOMETHING, EARNED</Text>
            <Text style={styles.title}>Your coupons.</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Notification settings"
            onPress={() => router.push('/settings/notifications')}
            style={({ pressed }) => [
              styles.settingsButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.settingsMark}>···</Text>
          </Pressable>
        </View>
        <Text style={styles.subtitle}>
          Wins worth keeping. Treats worth sharing.
        </Text>

        {isAdmin ? (
          <View style={styles.adminActions}>
            <Button
              label="Declare winners"
              onPress={() => router.push('/admin/winners')}
              style={styles.adminButton}
            />
            <Button
              label="Redeem"
              variant="secondary"
              onPress={() => router.push('/admin/redeem')}
              style={styles.adminButton}
            />
          </View>
        ) : null}

        <View style={styles.filterRow}>
          {filters.map(({ key, label }) => {
            const selected = filter === key;
            const count = coupons.filter(
              (coupon) => getCouponStatus(coupon) === key
            ).length;
            return (
              <Pressable
                key={key}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => setFilter(key)}
                style={[styles.filter, selected && styles.selectedFilter]}
              >
                <Text
                  style={[
                    styles.filterLabel,
                    selected && styles.selectedFilterLabel,
                  ]}
                >
                  {label}
                </Text>
                <Text
                  style={[
                    styles.filterCount,
                    selected && styles.selectedFilterLabel,
                  ]}
                >
                  {count.toString().padStart(2, '0')}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <ScrollView
        style={styles.listScroll}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          <View style={styles.stateWrap}>
            <ActivityIndicator size="large" color={colors.accent} />
            <Text style={styles.stateMessage}>Gathering your rewards…</Text>
          </View>
        ) : errorMessage ? (
          <View style={styles.stateWrap}>
            <Card style={styles.stateCard}>
              <Badge variant="error">A SMALL PAUSE</Badge>
              <Text style={styles.stateTitle}>Coupons are unavailable.</Text>
              <Text style={styles.stateMessage}>{errorMessage}</Text>
              <Button label="Try again" onPress={() => void loadCoupons()} />
            </Card>
          </View>
        ) : coupons.length === 0 ? (
          <View style={styles.stateWrap}>
            <Card style={styles.stateCard}>
              <View style={styles.emptyMark}>
                <Text style={styles.emptyInitial}>R</Text>
              </View>
              <Text style={styles.stateTitle}>No coupons yet.</Text>
              <Text style={styles.stateMessage}>
                Win an event to earn one!
              </Text>
            </Card>
          </View>
        ) : filteredCoupons.length === 0 ? (
          <View style={styles.stateWrap}>
            <Card style={styles.stateCard}>
              <Text style={styles.stateTitle}>
                No {filter === 'issued' ? 'active' : filter} coupons.
              </Text>
              <Text style={styles.stateMessage}>
                Try another tab to see the rest of your rewards.
              </Text>
            </Card>
          </View>
        ) : (
          <View style={styles.listWrap}>
            <Text style={styles.listCaption}>
              {filteredCoupons.length.toString().padStart(2, '0')} IN YOUR COLLECTION
            </Text>
            {filteredCoupons.map((coupon) => (
              <CouponCard
                key={coupon.id}
                coupon={coupon}
                onPress={() => router.push(`/coupons/${coupon.id}`)}
              />
            ))}
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xl,
  },
  header: {
    gap: spacing.sm,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  kicker: {
    color: colors.accent,
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 1.15,
  },
  title: {
    color: colors.ink,
    fontFamily: typography.fontFamily.display,
    fontSize: typography.fontSize.display,
    lineHeight: typography.lineHeight.display,
    marginTop: spacing.xs,
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: fontSizes.sm,
    lineHeight: typography.lineHeight.body,
  },
  settingsButton: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  settingsMark: {
    color: colors.ink,
    fontFamily: typography.fontFamily.display,
    fontSize: 25,
    lineHeight: 28,
    marginTop: -7,
  },
  pressed: {
    opacity: 0.65,
  },
  adminActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  adminButton: {
    flex: 1,
    minHeight: 46,
    paddingHorizontal: spacing.sm,
  },
  filterRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginTop: spacing.sm,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  filter: {
    flex: 1,
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  selectedFilter: {
    borderColor: colors.accent,
    backgroundColor: colors.accent,
  },
  filterLabel: {
    color: colors.textSecondary,
    fontSize: fontSizes.xs,
    fontWeight: '600',
  },
  filterCount: {
    color: colors.textMuted,
    fontFamily: typography.fontFamily.mono,
    fontSize: 9,
    fontVariant: ['tabular-nums'],
  },
  selectedFilterLabel: {
    color: colors.surface,
  },
  listScroll: {
    flex: 1,
  },
  listContent: {
    flexGrow: 1,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxxl,
  },
  stateWrap: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: spacing.xl,
  },
  stateCard: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xxxl,
  },
  stateTitle: {
    color: colors.ink,
    fontFamily: typography.fontFamily.display,
    fontSize: typography.fontSize.subtitle,
    textAlign: 'center',
  },
  stateMessage: {
    color: colors.textSecondary,
    fontSize: fontSizes.sm,
    lineHeight: typography.lineHeight.body,
    textAlign: 'center',
  },
  emptyMark: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
    marginBottom: spacing.xs,
  },
  emptyInitial: {
    color: colors.accent,
    fontFamily: typography.fontFamily.display,
    fontSize: fontSizes.lg,
  },
  listWrap: {
    flexGrow: 1,
    gap: spacing.md,
    paddingTop: spacing.md,
  },
  listCaption: {
    color: colors.textMuted,
    fontFamily: typography.fontFamily.mono,
    fontSize: 9,
    fontVariant: ['tabular-nums'],
    letterSpacing: 0.8,
  },
});
