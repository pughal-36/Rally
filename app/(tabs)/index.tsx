import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';

import { listEvents } from '../../src/api';
import type { EventItem } from '../../src/api/types';
import { Button, Card, Screen, TextField } from '../../src/components/ui';
import { EventCard } from '../../src/features/events/EventCard';
import { promptOnFirstHomeVisit } from '../../src/features/notifications/permission';
import {
  getFriendlyEventsErrorMessage,
  isClosingSoon,
} from '../../src/features/events/eventUtils';
import { colors, fontSizes, radius, spacing, typography } from '../../src/theme';

const ALL_CATEGORY = 'All';
const DEFAULT_CATEGORIES = [ALL_CATEGORY, 'Hackathon', 'Workshop', 'Quiz', 'Talk'];
const SEARCH_DEBOUNCE_MS = 250;

export default function HomeFeedScreen() {
  const router = useRouter();

  const [events, setEvents] = useState<EventItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>(ALL_CATEGORY);
  const [searchInput, setSearchInput] = useState<string>('');
  const [debouncedQuery, setDebouncedQuery] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchInput.trim());
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    void promptOnFirstHomeVisit().catch(() => {
      Alert.alert(
        'Reminders unavailable',
        'You can manage event reminders later in your notification settings.'
      );
    });
  }, []);

  const fetchEvents = useCallback(
    async (options?: { isRefresh?: boolean }) => {
      const isRefresh = options?.isRefresh ?? false;
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setErrorMessage(null);

      try {
        const data = await listEvents({
          category:
            selectedCategory === ALL_CATEGORY ? undefined : selectedCategory,
          query: debouncedQuery || undefined,
        });
        setEvents(data);
      } catch (error) {
        setErrorMessage(getFriendlyEventsErrorMessage(error));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [selectedCategory, debouncedQuery]
  );

  useEffect(() => {
    void fetchEvents();
  }, [fetchEvents]);

  const closingSoonEvents = useMemo(
    () => events.filter((event) => isClosingSoon(event.registrationDeadline)),
    [events]
  );

  const categories = useMemo(() => {
    const available = new Set<string>(DEFAULT_CATEGORIES);
    for (const event of events) {
      if (event.category) available.add(event.category);
    }
    return Array.from(available);
  }, [events]);

  const hasActiveFilters =
    selectedCategory !== ALL_CATEGORY || debouncedQuery.length > 0;

  const handleOpenEvent = useCallback(
    (event: EventItem) => {
      router.push(`/event/${event.id}`);
    },
    [router]
  );

  const handleClearFilters = useCallback(() => {
    setSelectedCategory(ALL_CATEGORY);
    setSearchInput('');
    setDebouncedQuery('');
  }, []);

  const renderHeader = () => (
    <View style={styles.headerContent}>
      <View style={styles.brandRow}>
        <View style={styles.brand}>
          <View style={styles.brandMark}>
            <Text style={styles.brandInitial}>R</Text>
          </View>
          <View>
            <Text style={styles.brandName}>RALLY</Text>
            <Text style={styles.brandCaption}>CAMPUS EVENT CONNECT</Text>
          </View>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open your profile"
          onPress={() => router.push('/profile')}
          style={({ pressed }) => [
            styles.profileButton,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.profileInitial}>P</Text>
        </Pressable>
      </View>

      <View style={styles.heroCard}>
        <View style={styles.heroCopy}>
          <Text style={styles.eyebrow}>MAKE ROOM FOR MORE</Text>
          <Text style={styles.heroTitle}>Campus life,{'\n'}well noticed.</Text>
          <Text style={styles.heroSubtitle}>
            Find your next something.
          </Text>
        </View>
        <HeroSketch />
      </View>

      <TextField
        value={searchInput}
        onChangeText={setSearchInput}
        placeholder="Search events, places, or ideas"
        accessibilityLabel="Search campus events"
        returnKeyType="search"
        style={styles.searchField}
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsRow}
      >
        {categories.map((category) => {
          const isSelected = category === selectedCategory;
          return (
            <Pressable
              key={category}
              onPress={() => setSelectedCategory(category)}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              style={[styles.chip, isSelected && styles.chipSelected]}
            >
              <Text
                style={[styles.chipText, isSelected && styles.chipTextSelected]}
              >
                {category}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {closingSoonEvents.length > 0 ? (
        <View style={styles.sectionBlock}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionKicker}>A FRIENDLY REMINDER</Text>
              <Text style={styles.sectionTitle}>Closing soon</Text>
            </View>
            <Text style={styles.sectionHint}>NEXT 48 HOURS</Text>
          </View>
          <FlatList
            horizontal
            data={closingSoonEvents}
            keyExtractor={(item) => `closing-${item.id}`}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalList}
            ItemSeparatorComponent={() => <View style={styles.horizontalGap} />}
            renderItem={({ item }) => (
              <EventCard event={item} onPress={handleOpenEvent} compact />
            )}
          />
        </View>
      ) : null}

      <View style={styles.sectionHeader}>
        <View>
          <Text style={styles.sectionKicker}>SAVE A DATE, MAKE A MEMORY</Text>
          <Text style={styles.sectionTitle}>
            {selectedCategory === ALL_CATEGORY
              ? 'Coming up'
              : `${selectedCategory} events`}
          </Text>
        </View>
        <Text style={styles.eventCount}>
          {events.length.toString().padStart(2, '0')}
        </Text>
      </View>
    </View>
  );

  const renderEmptyOrStatus = () => {
    if (loading) {
      return (
        <View style={styles.stateWrap}>
          <Card style={styles.stateCard}>
            <ActivityIndicator size="large" color={colors.accent} />
            <Text style={styles.stateTitle}>Finding what’s happening…</Text>
            <Text style={styles.stateSubtitle}>
              Just a moment while we gather campus events.
            </Text>
          </Card>
        </View>
      );
    }

    if (errorMessage) {
      return (
        <View style={styles.stateWrap}>
          <Card style={styles.stateCard}>
            <Text style={styles.stateKicker}>A SMALL PAUSE</Text>
            <Text style={styles.stateTitle}>We couldn’t get the latest.</Text>
            <Text style={styles.stateSubtitle}>{errorMessage}</Text>
            <Button
              label="Try again"
              onPress={() => void fetchEvents()}
              style={styles.stateButton}
            />
          </Card>
        </View>
      );
    }

    return (
      <View style={styles.stateWrap}>
        <Card style={styles.stateCard}>
          <View style={styles.emptyMark}>
            <Text style={styles.emptyInitial}>R</Text>
          </View>
          <Text style={styles.stateTitle}>
            {hasActiveFilters ? 'Nothing quite like that yet.' : 'The calendar is open.'}
          </Text>
          <Text style={styles.stateSubtitle}>
            {hasActiveFilters
              ? 'Try another search or browse every category.'
              : 'New campus events will find their way here soon.'}
          </Text>
          {hasActiveFilters ? (
            <Button
              label="Clear filters"
              variant="secondary"
              onPress={handleClearFilters}
              style={styles.stateButton}
            />
          ) : null}
        </Card>
      </View>
    );
  };

  return (
    <Screen scroll={false} contentStyle={styles.screen}>
      <FlatList
        data={!loading && !errorMessage ? events : []}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmptyOrStatus}
        ItemSeparatorComponent={() => <View style={styles.verticalGap} />}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void fetchEvents({ isRefresh: true })}
            tintColor={colors.accent}
          />
        }
        renderItem={({ item }) => (
          <EventCard event={item} onPress={handleOpenEvent} />
        )}
      />
    </Screen>
  );
}

function HeroSketch() {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={styles.heroSketch}
    >
      <View style={styles.sketchOrbit} />
      <View style={styles.sketchBackCard}>
        <View style={styles.sketchAccent} />
        <View style={styles.sketchLineShort} />
        <View style={styles.sketchLine} />
        <View style={styles.sketchLine} />
      </View>
      <View style={styles.sketchFrontCard}>
        <View style={styles.sketchCardHeader} />
        <Text style={styles.sketchMonth}>CAMPUS</Text>
        <Text style={styles.sketchDate}>12</Text>
        <View style={styles.sketchCardRule} />
      </View>
      <View style={styles.sketchGround} />
      <View style={styles.sketchSpark} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  listContainer: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xxxl,
    flexGrow: 1,
  },
  headerContent: {
    gap: spacing.lg,
    marginBottom: spacing.lg,
  },
  brandRow: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  brandMark: {
    width: 38,
    height: 38,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandInitial: {
    color: colors.ink,
    fontFamily: typography.fontFamily.display,
    fontSize: 22,
  },
  brandName: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 2.4,
  },
  brandCaption: {
    color: colors.textMuted,
    fontSize: 8,
    letterSpacing: 1.1,
    marginTop: 2,
  },
  profileButton: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  profileInitial: {
    color: colors.ink,
    fontFamily: typography.fontFamily.display,
    fontSize: 18,
  },
  pressed: {
    opacity: 0.65,
  },
  heroCard: {
    minHeight: 184,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingLeft: spacing.lg,
    paddingRight: spacing.sm,
  },
  heroCopy: {
    flex: 1,
    zIndex: 1,
    paddingVertical: spacing.lg,
  },
  eyebrow: {
    color: colors.accent,
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 1.25,
    marginBottom: spacing.xs,
  },
  heroTitle: {
    color: colors.ink,
    fontFamily: typography.fontFamily.display,
    fontSize: 28,
    lineHeight: 32,
  },
  heroSubtitle: {
    color: colors.textSecondary,
    fontSize: fontSizes.xs,
    marginTop: spacing.sm,
  },
  heroSketch: {
    width: 132,
    height: 150,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sketchOrbit: {
    position: 'absolute',
    width: 116,
    height: 116,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  sketchBackCard: {
    position: 'absolute',
    left: 7,
    top: 34,
    width: 61,
    height: 82,
    padding: spacing.xs,
    borderWidth: 1,
    borderColor: colors.ink,
    backgroundColor: colors.surface,
    transform: [{ rotate: '-9deg' }],
  },
  sketchAccent: {
    width: 25,
    height: 4,
    backgroundColor: colors.accentSoft,
    marginBottom: spacing.xs,
  },
  sketchLineShort: {
    width: 28,
    height: 1,
    backgroundColor: colors.ink,
    marginTop: spacing.xs,
  },
  sketchLine: {
    width: 37,
    height: 1,
    backgroundColor: colors.border,
    marginTop: spacing.xs,
  },
  sketchFrontCard: {
    position: 'absolute',
    right: 4,
    top: 38,
    width: 67,
    height: 86,
    padding: spacing.xs,
    borderWidth: 1,
    borderColor: colors.ink,
    backgroundColor: colors.surface,
    transform: [{ rotate: '7deg' }],
  },
  sketchCardHeader: {
    position: 'absolute',
    height: 14,
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.accentSoft,
    borderBottomWidth: 1,
    borderBottomColor: colors.ink,
  },
  sketchMonth: {
    color: colors.textSecondary,
    fontSize: 7,
    letterSpacing: 1,
    marginTop: spacing.md,
  },
  sketchDate: {
    color: colors.ink,
    fontFamily: typography.fontFamily.display,
    fontSize: 29,
    lineHeight: 32,
  },
  sketchCardRule: {
    width: '100%',
    height: 1,
    backgroundColor: colors.border,
    marginTop: spacing.xs,
  },
  sketchGround: {
    position: 'absolute',
    bottom: 19,
    left: 13,
    width: 101,
    height: 1,
    backgroundColor: colors.ink,
  },
  sketchSpark: {
    position: 'absolute',
    top: 25,
    right: 16,
    width: 7,
    height: 7,
    borderRadius: radius.full,
    backgroundColor: colors.accent,
  },
  searchField: {
    minHeight: 50,
    borderRadius: radius.full,
    paddingHorizontal: spacing.lg,
  },
  chipsRow: {
    gap: spacing.xs,
    paddingRight: spacing.md,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipSelected: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  chipText: {
    fontSize: fontSizes.xs,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  chipTextSelected: {
    color: colors.surface,
  },
  sectionBlock: {
    gap: spacing.sm,
    paddingTop: spacing.xs,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  sectionKicker: {
    color: colors.textMuted,
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 1.1,
    marginBottom: spacing.xxs,
  },
  sectionTitle: {
    color: colors.ink,
    fontFamily: typography.fontFamily.display,
    fontSize: typography.fontSize.heading,
  },
  sectionHint: {
    color: colors.accent,
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 0.7,
    paddingBottom: spacing.xs,
  },
  eventCount: {
    color: colors.accent,
    fontFamily: typography.fontFamily.mono,
    fontVariant: ['tabular-nums'],
    fontSize: fontSizes.sm,
    paddingBottom: spacing.xs,
  },
  horizontalList: {
    paddingVertical: spacing.xs,
    paddingRight: spacing.md,
  },
  horizontalGap: {
    width: spacing.sm,
  },
  verticalGap: {
    height: spacing.md,
  },
  stateWrap: {
    flex: 1,
    justifyContent: 'center',
    paddingBottom: spacing.xxxl,
  },
  stateCard: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xxxl,
  },
  stateKicker: {
    color: colors.accent,
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 1.2,
  },
  stateTitle: {
    color: colors.ink,
    fontFamily: typography.fontFamily.display,
    fontSize: typography.fontSize.subtitle,
    textAlign: 'center',
  },
  stateSubtitle: {
    color: colors.textSecondary,
    fontSize: fontSizes.sm,
    lineHeight: typography.lineHeight.body,
    textAlign: 'center',
  },
  stateButton: {
    minWidth: 150,
    marginTop: spacing.xs,
  },
  emptyMark: {
    width: 42,
    height: 42,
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
    fontSize: typography.fontSize.subtitle,
  },
});
