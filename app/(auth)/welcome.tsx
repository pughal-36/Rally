import { useRef, useState } from 'react';
import {
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import type { ScrollViewInstance } from 'react-native';
import { useRouter } from 'expo-router';

import { Button, Screen } from '../../src/components/ui';
import { colors, radii, spacing, typography } from '../../src/theme';

const slides = [
  {
    eyebrow: 'CAMPUS, IN GOOD COMPANY',
    title: 'Make room for\nsomething memorable.',
    body: 'Discover the talks, workshops, and gatherings happening around you.',
    mark: '01',
    cardTitle: 'A little more\nhappening',
    cardNote: 'YOUR CAMPUS, OPENED UP',
  },
  {
    eyebrow: 'FIND YOUR NEXT THING',
    title: 'Your next story\nstarts here.',
    body: 'From a new skill to a new circle, find an event that feels like yours.',
    mark: '02',
    cardTitle: 'Ideas look good\non everyone',
    cardNote: 'TALKS · WORKSHOPS · CULTURE',
  },
  {
    eyebrow: 'DON’T MISS THE MOMENT',
    title: 'The good things\nare better together.',
    body: 'Save the dates, show up, and make campus feel a little smaller.',
    mark: '03',
    cardTitle: 'See you\nout there',
    cardNote: 'YOUR NEXT RSVP IS CLOSE',
  },
];

export default function WelcomeScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const onScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(event.nativeEvent.contentOffset.x / width);
    setActiveIndex(Math.min(slides.length - 1, Math.max(0, index)));
  };

  const goToSlide = (index: number) => {
    scrollRef.current?.scrollTo({ x: width * index, animated: true });
    setActiveIndex(index);
  };

  return (
    <Screen scroll={false} contentStyle={styles.screen}>
      <View style={styles.header}>
        <View style={styles.brandMark}>
          <Text style={styles.brandInitial}>R</Text>
        </View>
        <Text style={styles.brand}>RALLY</Text>
        <Text style={styles.brandCaption}>CAMPUS EVENT CONNECT</Text>
      </View>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onScrollEnd}
        style={styles.pager}
      >
        {slides.map((slide) => (
          <View key={slide.mark} style={[styles.page, { width }]}>
            <View style={styles.artboard}>
              <View style={styles.artTopline}>
                <Text style={styles.artMark}>RALLY / {slide.mark}</Text>
                <View style={styles.artAccentDot} />
              </View>
              <View style={styles.drawing}>
                <View style={styles.sketchCircle} />
                <View style={styles.calendar}>
                  <View style={styles.calendarTop} />
                  <View style={styles.calendarRingLeft} />
                  <View style={styles.calendarRingRight} />
                  <Text style={styles.calendarMonth}>CAMPUS</Text>
                  <Text style={styles.calendarDay}>{slide.mark}</Text>
                  <View style={styles.calendarRule} />
                  <View style={styles.calendarRuleShort} />
                </View>
                <View style={styles.ticket}>
                  <Text style={styles.ticketSmall}>YOUR NEXT</Text>
                  <Text style={styles.ticketText}>EVENT</Text>
                  <View style={styles.ticketArrow}>
                    <Text style={styles.arrowText}>↗</Text>
                  </View>
                </View>
                <View style={styles.drawingLineOne} />
                <View style={styles.drawingLineTwo} />
              </View>
              <View style={styles.artFooter}>
                <View style={styles.footerRule} />
                <Text style={styles.artNote}>{slide.cardNote}</Text>
              </View>
              <View style={styles.artPill}>
                <Text style={styles.artPillText}>{slide.cardTitle}</Text>
              </View>
            </View>
            <View style={styles.copy}>
              <Text style={styles.eyebrow}>{slide.eyebrow}</Text>
              <Text style={styles.title}>{slide.title}</Text>
              <Text style={styles.body}>{slide.body}</Text>
            </View>
          </View>
        ))}
      </ScrollView>
      <View style={styles.footer}>
        <View style={styles.pagination} accessibilityLabel={`Slide ${activeIndex + 1} of 3`}>
          {slides.map((slide, index) => (
            <View
              key={slide.mark}
              style={[styles.dot, index === activeIndex && styles.activeDot]}
            />
          ))}
        </View>
        {activeIndex < slides.length - 1 ? (
          <Button
            label="Next"
            onPress={() => goToSlide(activeIndex + 1)}
            variant="secondary"
            style={styles.footerButton}
          />
        ) : (
          <Button
            label="Get started"
            onPress={() => router.push('/(auth)/register')}
            style={styles.footerButton}
          />
        )}
        <Button
          label="I already have an account"
          onPress={() => router.push('/(auth)/login')}
          variant="text"
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    paddingHorizontal: spacing.xl,
  },
  header: {
    alignItems: 'center',
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
  },
  brandMark: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.ink,
    marginBottom: spacing.xs,
  },
  brandInitial: {
    color: colors.ink,
    fontFamily: typography.fontFamily.display,
    fontSize: typography.fontSize.subtitle,
    lineHeight: 24,
  },
  brand: {
    color: colors.ink,
    fontSize: typography.fontSize.small,
    fontWeight: '700',
    letterSpacing: 3,
  },
  brandCaption: {
    color: colors.textMuted,
    fontSize: 9,
    letterSpacing: typography.letterSpacing.label,
    marginTop: spacing.xxs,
  },
  pager: {
    flex: 1,
    marginHorizontal: -spacing.xl,
  },
  page: {
    flex: 1,
    paddingHorizontal: spacing.xl,
    justifyContent: 'center',
    paddingBottom: spacing.md,
  },
  artboard: {
    height: 270,
    borderRadius: radii.xl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    overflow: 'hidden',
    justifyContent: 'space-between',
  },
  artTopline: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  artMark: {
    color: colors.textMuted,
    fontFamily: typography.fontFamily.mono,
    fontSize: 10,
    letterSpacing: 0.5,
  },
  artAccentDot: {
    width: 8,
    height: 8,
    borderRadius: radii.pill,
    backgroundColor: colors.accent,
  },
  drawing: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sketchCircle: {
    position: 'absolute',
    width: 142,
    height: 142,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  calendar: {
    position: 'absolute',
    width: 104,
    height: 116,
    left: '22%',
    top: '21%',
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: colors.ink,
    backgroundColor: colors.surface,
    padding: spacing.sm,
    alignItems: 'flex-start',
    transform: [{ rotate: '-7deg' }],
  },
  calendarTop: {
    height: 15,
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.accentSoft,
    borderBottomWidth: 1,
    borderColor: colors.ink,
  },
  calendarRingLeft: {
    position: 'absolute',
    top: -5,
    left: 22,
    width: 5,
    height: 10,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.ink,
    backgroundColor: colors.surface,
  },
  calendarRingRight: {
    position: 'absolute',
    top: -5,
    right: 22,
    width: 5,
    height: 10,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.ink,
    backgroundColor: colors.surface,
  },
  calendarMonth: {
    marginTop: spacing.md,
    color: colors.textSecondary,
    fontSize: 8,
    letterSpacing: 1,
  },
  calendarDay: {
    color: colors.ink,
    fontFamily: typography.fontFamily.display,
    fontSize: typography.fontSize.heading,
    lineHeight: 30,
  },
  calendarRule: {
    width: '100%',
    height: 1,
    marginTop: spacing.xs,
    backgroundColor: colors.border,
  },
  calendarRuleShort: {
    width: '58%',
    height: 1,
    marginTop: spacing.xs,
    backgroundColor: colors.border,
  },
  ticket: {
    position: 'absolute',
    right: '16%',
    top: '40%',
    width: 116,
    height: 78,
    padding: spacing.sm,
    borderWidth: 1.5,
    borderColor: colors.ink,
    backgroundColor: colors.surface,
    transform: [{ rotate: '8deg' }],
  },
  ticketSmall: {
    color: colors.accent,
    fontSize: 8,
    letterSpacing: 1,
  },
  ticketText: {
    color: colors.ink,
    fontFamily: typography.fontFamily.display,
    fontSize: 22,
  },
  ticketArrow: {
    position: 'absolute',
    right: 7,
    bottom: 5,
    width: 20,
    height: 20,
    borderRadius: radii.pill,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowText: {
    color: colors.surface,
    fontSize: 13,
  },
  drawingLineOne: {
    position: 'absolute',
    bottom: '18%',
    left: '14%',
    width: '72%',
    height: 1,
    backgroundColor: colors.ink,
    transform: [{ rotate: '-2deg' }],
  },
  drawingLineTwo: {
    position: 'absolute',
    bottom: '13%',
    left: '25%',
    width: '48%',
    height: 1,
    backgroundColor: colors.border,
    transform: [{ rotate: '2deg' }],
  },
  artFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  footerRule: {
    width: 20,
    height: 1,
    backgroundColor: colors.accent,
  },
  artNote: {
    color: colors.textMuted,
    fontSize: 9,
    letterSpacing: 1,
  },
  artPill: {
    position: 'absolute',
    alignSelf: 'center',
    bottom: 42,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  artPillText: {
    color: colors.textSecondary,
    fontSize: 10,
    letterSpacing: 0.3,
  },
  copy: {
    alignItems: 'center',
    paddingTop: spacing.xl,
  },
  eyebrow: {
    color: colors.accent,
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: typography.letterSpacing.label,
    marginBottom: spacing.sm,
  },
  title: {
    color: colors.ink,
    fontFamily: typography.fontFamily.display,
    fontSize: typography.fontSize.display,
    lineHeight: typography.lineHeight.display,
    textAlign: 'center',
  },
  body: {
    maxWidth: 300,
    color: colors.textSecondary,
    fontSize: typography.fontSize.body,
    lineHeight: typography.lineHeight.body,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  footer: {
    alignItems: 'center',
    gap: spacing.xs,
    paddingBottom: spacing.sm,
  },
  pagination: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    marginBottom: spacing.xs,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.border,
  },
  activeDot: {
    width: 22,
    backgroundColor: colors.accent,
  },
  footerButton: {
    width: '100%',
  },
});
