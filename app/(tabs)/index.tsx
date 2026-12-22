import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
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
import { Button, Screen, TextField } from '../../src/components/ui';
import { EventCard } from '../../src/features/events/EventCard';
import {
  getFriendlyEventsErrorMessage,
  isClosingSoon,
} from '../../src/features/events/eventUtils';
import { colors, fontSizes, radius, spacing } from '../../src/theme';

const ALL_CATEGORY = 'All';
const DEFAULT_CATEGORIES = [ALL_CATEGORY, 'Hackathon', 'Workshop', 'Quiz', 'Talk'];
const SEARCH_DEBOUNCE_MS = 250;

/**
 * Home feed screen (`app/(tabs)/index.tsx`).
 * Shows search, category chips, a "Closing soon" (48h) strip, and all campus events.
 */
export default function HomeFeedScreen() {
  const router = useRouter();

  const [events, setEvents] = useState<EventItem[]>([]);
  const [knownCategories, setKnownCategories] = useState<string[]>(DEFAULT_CATEGORIES);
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
        setKnownCategories((prev) => {
          const set = new Set<string>(prev);
          for (const event of data) {
            if (event.category) {
              set.add(event.category);
            }
          }
          return Array.from(set);
        });
      } catch (err) {
        setErrorMessage(getFriendlyEventsErrorMessage(err));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [selectedCategory, debouncedQuery]
  );

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const closingSoonEvents = useMemo(
    () => events.filter((event) => isClosingSoon(event.registrationDeadline)),
    [events]
  );

  const categories = knownCategories;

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
      <View style={styles.titleBlock}>
        <Text style={styles.screenTitle}>Campus Events</Text>
        <Text style={styles.screenSubtitle}>
          Stay on top of hackathons, workshops, quizzes, and talks.
        </Text>
      </View>

      <TextField
        value={searchInput}
        onChangeText={setSearchInput}
        placeholder="Search events, venues, or topics..."
        accessibilityLabel="Search campus events"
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
            <Text style={styles.sectionTitle}>Closing soon</Text>
            <Text style={styles.sectionHint}>Next 48 hours</Text>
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
        <Text style={styles.sectionTitle}>
          {selectedCategory === ALL_CATEGORY
            ? 'Upcoming events'
            : `${selectedCategory} events`}
        </Text>
      </View>
    </View>
  );

  const renderEmptyOrStatus = () => {
    if (loading) {
      return (
        <View style={styles.stateBox}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.stateTitle}>Loading campus events...</Text>
        </View>
      );
    }

    if (errorMessage) {
      return (
        <View style={styles.stateBox}>
          <Text style={styles.stateTitle}>Something went wrong</Text>
          <Text style={styles.stateSubtitle}>{errorMessage}</Text>
          <Button title="Try again" onPress={() => fetchEvents()} />
        </View>
      );
    }

    return (
      <View style={styles.stateBox}>
        <Text style={styles.stateTitle}>
          {hasActiveFilters ? 'No matching events' : 'No upcoming events yet'}
        </Text>
        <Text style={styles.stateSubtitle}>
          {hasActiveFilters
            ? 'Try a different keyword or switch back to all categories.'
            : 'Check back soon for new campus activities and deadlines.'}
        </Text>
        {hasActiveFilters ? (
          <Button
            title="Clear filters"
            variant="secondary"
            onPress={handleClearFilters}
          />
        ) : null}
      </View>
    );
  };

  return (
    <Screen>
      <FlatList
        data={!loading && !errorMessage ? events : []}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        ListHeaderComponent={renderHeader()}
        ListEmptyComponent={renderEmptyOrStatus}
        ItemSeparatorComponent={() => <View style={styles.verticalGap} />}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchEvents({ isRefresh: true })}
            tintColor={colors.primary}
          />
        }
        renderItem={({ item }) => (
          <EventCard event={item} onPress={handleOpenEvent} />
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
  chipsRow: {
    gap: spacing.sm,
    paddingVertical: spacing.xs,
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
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: fontSizes.sm,
    fontWeight: '600',
    color: colors.text,
  },
  chipTextSelected: {
    color: colors.primaryText,
  },
  sectionBlock: {
    gap: spacing.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: fontSizes.lg,
    fontWeight: '700',
    color: colors.text,
  },
  sectionHint: {
    fontSize: fontSizes.xs,
    fontWeight: '600',
    color: colors.warning,
  },
  horizontalList: {
    paddingVertical: spacing.xs,
  },
  horizontalGap: {
    width: spacing.sm,
  },
  verticalGap: {
    height: spacing.md,
  },
  stateBox: {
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
