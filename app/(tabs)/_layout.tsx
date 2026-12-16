import React, { useEffect } from 'react';
import { Text, type ColorValue } from 'react-native';
import { Tabs, useRouter } from 'expo-router';

import {
  requestNotificationPermissionOnFirstVisit,
  subscribeToNotificationOpens,
} from '../../src/features/notifications/permission';
import { colors, fontSizes } from '../../src/theme';

function TabIcon({ symbol, color }: { symbol: string; color: ColorValue }) {
  return <Text style={{ color, fontSize: fontSizes.md }}>{symbol}</Text>;
}

/**
 * Bottom tab bar layout (`app/(tabs)/_layout.tsx`).
 * Includes Home, Coupons, Settings, and Profile tabs, plus notification setup.
 */
export default function TabsLayout() {
  const router = useRouter();

  useEffect(() => {
    void requestNotificationPermissionOnFirstVisit();

    return subscribeToNotificationOpens((eventId) => {
      router.push(`/event/${eventId}`);
    });
  }, [router]);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
        },
        tabBarLabelStyle: {
          fontSize: fontSizes.xs,
          fontWeight: '600',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Events',
          tabBarIcon: ({ color }) => <TabIcon symbol="📅" color={color} />,
        }}
      />
      <Tabs.Screen
        name="coupons"
        options={{
          title: 'Coupons',
          tabBarIcon: ({ color }) => <TabIcon symbol="🎟️" color={color} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ color }) => <TabIcon symbol="🔔" color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }) => <TabIcon symbol="👤" color={color} />,
        }}
      />
    </Tabs>
  );
}
