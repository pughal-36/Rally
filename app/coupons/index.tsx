import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';

import { listMyCoupons } from '../../src/api';
import type { Coupon } from '../../src/api/types';
import { Button, Screen } from '../../src/components/ui';
import { CouponCard } from '../../src/features/coupons/CouponCard';
import {
  getEffectiveCouponStatus,
  getFriendlyCouponsErrorMessage,
  type CouponTab,
} from '../../src/features/coupons/couponUtils';
import { colors, fontSizes, radius, spacing } from '../../src/theme';

const TABS: { key: CouponTab; label: string; emptyCopy: string }[] = [
  {
    key: 'active',
    label: 'Active',
    emptyCopy: 'No active coupons right now.',
  },
  {
    key: 'used',
    label: 'Used',
    emptyCopy: 'No used coupons yet.',
  },
  {
    key: 'expired',
    label: 'Expired',
    emptyCopy: 'No expired coupons.',
  },
];

/**
 * My Coupons list screen (`app/coupons/index.tsx`).
 * Displays the student's earned coupons grouped into Active, Used, and Expired tabs.
 */
export default function MyCouponsScreen() {
  const router = useRouter();

  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [selectedTab, setSelectedTab] = useState<CouponTab>('active');
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const hasLoadedRef = useRef<boolean>(false);

  const fetchCoupons = useCallback(
    async (options?: { isRefresh?: boolean; silent?: boolean }) => {
      const isRefresh = options?.isRefresh ?? false;
      const silent = options?.silent ?? false;
      if (isRefresh) {
        setRefreshing(true);
      } else if (!silent) {
        setLoading(true);
      }
      setErrorMessage(null);

      try {
        const data = await listMyCoupons();
        setCoupons(data);
        hasLoadedRef.current = true;
      } catch (err) {
        setErrorMessage(getFriendlyCouponsErrorMessage(err));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  useFocusEffect(
    useCallback(() => {
      void fetchCoupons({ silent: hasLoadedRef.current });
    }, [fetchCoupons])
  );

  const groupedCoupons = useMemo(() => {
    const groups: Record<CouponTab, Coupon[]> = {
      active: [],
      used: [],
      expired: [],
    };
    const now = Date.now();
    for (const coupon of coupons) {
      const status = getEffectiveCouponStatus(coupon, now);
      groups[status].push(coupon);
    }
    return groups;
  }, [coupons]);

  const visibleCoupons = groupedCoupons[selectedTab];

  const handleOpenCoupon = useCallback(
    (coupon: Coupon) => {
      router.push(`/coupons/${coupon.id}`);
    },
    [router]
  );

  const renderHeader = () => (
    <View style={styles.headerContent}>
      <View style={styles.titleBlock}>
        <Text style={styles.screenTitle}>My Coupons</Text>
        <Text style={styles.screenSubtitle}>
          Win campus events to earn rewards and show the QR code at partner stalls.
        </Text>
      </View>

      <View style={styles.tabsRow} accessibilityRole="tablist">
        {TABS.map((tab) => {
          const isSelected = tab.key === selectedTab;
          const count = groupedCoupons[tab.key].length;
          const label =
            !loading && !errorMessage ? `${tab.label} (${count})` : tab.label;

          return (
            <Pressable
              key={tab.key}
              onPress={() => setSelectedTab(tab.key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: isSelected }}
              style={[styles.tab, isSelected && styles.tabSelected]}
            >
              <Text
                style={[styles.tabText, isSelected && styles.tabTextSelected]}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );

  const renderEmptyOrStatus = () => {
    if (loading) {
      return (
        <View style={styles.stateBox}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.stateTitle}>Loading your coupons...</Text>
        </View>
      );
    }

    if (errorMessage) {
      return (
        <View style={styles.stateBox}>
          <Text style={styles.stateTitle}>Could not load coupons</Text>
          <Text style={styles.stateSubtitle}>{errorMessage}</Text>
          <Button title="Try again" onPress={() => fetchCoupons()} />
        </View>
      );
    }

    const activeTabConfig = TABS.find((tab) => tab.key === selectedTab);
    const hasAnyCoupons = coupons.length > 0;

    return (
      <View style={styles.stateBox}>
        <Text style={styles.stateTitle}>
          {hasAnyCoupons
            ? activeTabConfig?.emptyCopy ?? 'No coupons here.'
            : 'No coupons yet. Win an event to earn one!'}
        </Text>
        {hasAnyCoupons ? (
          <Text style={styles.stateSubtitle}>
            Switch tabs above to view your other coupons.
          </Text>
        ) : null}
      </View>
    );
  };

  return (
    <Screen>
      <FlatList
        data={!loading && !errorMessage ? visibleCoupons : []}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        ListHeaderComponent={renderHeader()}
        ListEmptyComponent={renderEmptyOrStatus}
        ItemSeparatorComponent={() => <View style={styles.verticalGap} />}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchCoupons({ isRefresh: true })}
            tintColor={colors.primary}
          />
        }
        renderItem={({ item }) => (
          <CouponCard coupon={item} onPress={handleOpenCoupon} />
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  listContainer: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
    flexGrow: 1,
  },
  headerContent: {
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  titleBlock: {
    gap: spacing.xs,
  },
  screenTitle: {
    fontSize: fontSizes.xl,
    fontWeight: '700',
    color: colors.text,
  },
  screenSubtitle: {
    fontSize: fontSizes.sm,
    color: colors.textMuted,
  },
  tabsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tabSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  tabText: {
    fontSize: fontSizes.sm,
    fontWeight: '600',
    color: colors.text,
  },
  tabTextSelected: {
    color: colors.primaryText,
  },
  verticalGap: {
    height: spacing.md,
  },
  stateBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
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
