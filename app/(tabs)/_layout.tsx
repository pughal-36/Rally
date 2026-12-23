import { StyleSheet, View } from 'react-native';
import type { ColorValue } from 'react-native';
import { Tabs } from 'expo-router';

import { colors, spacing, typography } from '../../src/theme';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          height: 68,
          paddingTop: spacing.sm,
          paddingBottom: spacing.sm,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          backgroundColor: colors.surface,
        },
        tabBarLabelStyle: {
          fontFamily: typography.fontFamily.body,
          fontSize: 10,
          fontWeight: '600',
          letterSpacing: 0.3,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <TabGlyph kind="home" color={color} />,
        }}
      />
      <Tabs.Screen
        name="coupons"
        options={{
          title: 'Coupons',
          tabBarIcon: ({ color }) => <TabGlyph kind="coupon" color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }) => <TabGlyph kind="profile" color={color} />,
        }}
      />
    </Tabs>
  );
}

function TabGlyph({
  kind,
  color,
}: {
  kind: 'home' | 'coupon' | 'profile';
  color: ColorValue | null;
}) {
  const tint = color ?? colors.textMuted;

  if (kind === 'home') {
    return (
      <View style={styles.glyph}>
        <View style={[styles.roofLeft, { borderColor: tint }]} />
        <View style={[styles.roofRight, { borderColor: tint }]} />
        <View style={[styles.house, { borderColor: tint }]} />
      </View>
    );
  }
  if (kind === 'coupon') {
    return (
      <View style={[styles.glyph, styles.ticket, { borderColor: tint }]}>
        <View style={[styles.ticketRule, { backgroundColor: tint }]} />
        <View style={[styles.ticketRuleShort, { backgroundColor: tint }]} />
      </View>
    );
  }
  return (
    <View style={styles.glyph}>
      <View style={[styles.personHead, { borderColor: tint }]} />
      <View style={[styles.personBody, { borderColor: tint }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  glyph: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roofLeft: {
    position: 'absolute',
    top: 3,
    left: 3,
    width: 10,
    height: 10,
    borderTopWidth: 1.5,
    borderLeftWidth: 1.5,
    transform: [{ rotate: '45deg' }],
  },
  roofRight: {
    position: 'absolute',
    top: 3,
    right: 3,
    width: 10,
    height: 10,
    borderTopWidth: 1.5,
    borderRightWidth: 1.5,
    transform: [{ rotate: '-45deg' }],
  },
  house: {
    position: 'absolute',
    bottom: 1,
    width: 13,
    height: 10,
    borderWidth: 1.5,
  },
  ticket: {
    width: 16,
    height: 18,
    alignItems: 'flex-start',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderRadius: 3,
    paddingHorizontal: 3,
    gap: 3,
  },
  ticketRule: {
    width: 8,
    height: 1.5,
  },
  ticketRuleShort: {
    width: 5,
    height: 1.5,
  },
  personHead: {
    width: 7,
    height: 7,
    borderWidth: 1.5,
    borderRadius: 4,
  },
  personBody: {
    position: 'absolute',
    bottom: 0,
    width: 15,
    height: 8,
    borderWidth: 1.5,
    borderBottomWidth: 0,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
});
