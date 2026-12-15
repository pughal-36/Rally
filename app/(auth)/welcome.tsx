import React, { useState } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { useRouter } from 'expo-router';

import { Badge, Button, Card, Screen } from '../../src/components/ui';
import { colors, fontSizes, radius, spacing } from '../../src/theme';

const INTRO_SLIDES = [
  {
    id: 'register-once',
    badge: 'Step 1',
    title: 'Register once, never again',
    description:
      'Enter your student roll number and department one time. Rally remembers you every time you open the app.',
  },
  {
    id: 'daily-reminders',
    badge: 'Step 2',
    title: 'Never miss a deadline',
    description:
      'Browse campus hackathons, workshops, and quizzes with timely local reminders before registration closes.',
  },
  {
    id: 'winner-coupons',
    badge: 'Step 3',
    title: 'Claim winner rewards',
    description:
      'Win campus events to unlock partner discount coupons with an instant QR code ready to scan.',
  },
] as const;

/**
 * Welcome screen (`app/(auth)/welcome.tsx`).
 * Introduces Rally and lets students start one-time registration or log in.
 */
export default function WelcomeScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const [activeSlide, setActiveSlide] = useState(0);
  const slideWidth = Math.max(width - spacing.md * 2, 260);

  const handleSlideScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / slideWidth);
    if (index >= 0 && index < INTRO_SLIDES.length) {
      setActiveSlide(index);
    }
  };

  return (
    <Screen scroll contentContainerStyle={styles.container}>
      <View style={styles.hero}>
        <View style={styles.logoMark}>
          <Text style={styles.logoMarkText}>R</Text>
        </View>
        <Text style={styles.appName}>Rally</Text>
        <Text style={styles.subtitle}>Campus Event Connect</Text>
        <Text style={styles.pitch}>
          Never miss a campus event, registration deadline, or winner reward.
        </Text>
      </View>

      <View style={styles.carouselSection}>
        <FlatList
          horizontal
          pagingEnabled
          data={INTRO_SLIDES}
          keyExtractor={(item) => item.id}
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={handleSlideScroll}
          renderItem={({ item }) => (
            <View style={{ width: slideWidth }}>
              <Card style={styles.slideCard}>
                <Badge label={item.badge} variant="primary" />
                <Text style={styles.slideTitle}>{item.title}</Text>
                <Text style={styles.slideDescription}>{item.description}</Text>
              </Card>
            </View>
          )}
        />

        <View style={styles.dotsRow}>
          {INTRO_SLIDES.map((slide, index) => (
            <View
              key={slide.id}
              style={[
                styles.dot,
                index === activeSlide && styles.dotActive,
              ]}
            />
          ))}
        </View>
      </View>

      <View style={styles.actions}>
        <Button
          title="Get started"
          onPress={() => router.push('/(auth)/register')}
        />
        <Button
          title="Already registered? Log in"
          variant="secondary"
          onPress={() => router.push('/(auth)/login')}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'space-between',
    gap: spacing.lg,
  },
  hero: {
    alignItems: 'center',
    paddingTop: spacing.lg,
    gap: spacing.sm,
  },
  logoMark: {
    width: 64,
    height: 64,
    borderRadius: radius.lg,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  logoMarkText: {
    fontSize: fontSizes.xl,
    fontWeight: '700',
    color: colors.primaryText,
  },
  appName: {
    fontSize: fontSizes.xl,
    fontWeight: '700',
    color: colors.text,
  },
  subtitle: {
    fontSize: fontSizes.sm,
    fontWeight: '600',
    color: colors.primary,
  },
  pitch: {
    fontSize: fontSizes.md,
    color: colors.textMuted,
    textAlign: 'center',
    paddingHorizontal: spacing.md,
    lineHeight: fontSizes.md * 1.4,
  },
  carouselSection: {
    gap: spacing.sm,
  },
  slideCard: {
    gap: spacing.sm,
    minHeight: 156,
    justifyContent: 'center',
  },
  slideTitle: {
    fontSize: fontSizes.lg,
    fontWeight: '700',
    color: colors.text,
  },
  slideDescription: {
    fontSize: fontSizes.sm,
    color: colors.textMuted,
    lineHeight: fontSizes.sm * 1.45,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: radius.full,
    backgroundColor: colors.border,
  },
  dotActive: {
    width: 20,
    backgroundColor: colors.primary,
  },
  actions: {
    gap: spacing.sm,
  },
});
