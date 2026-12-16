import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';

import {
  AppError,
  declareWinners,
  getSession,
  listEvents,
  listOffersForEvent,
  type DeclareWinnersResult,
  type EventItem,
  type Offer,
} from '../../src/api';
import { Badge, Button, Card, Screen, TextField } from '../../src/components/ui';
import { colors, fontSizes, radius, spacing } from '../../src/theme';

type WinnerRow = {
  id: string;
  rollNo: string;
  position: string;
};

function getAdminErrorMessage(error: unknown): string {
  if (error instanceof AppError) {
    switch (error.code) {
      case 'NOT_ADMIN':
        return 'Only organizers with admin access can declare winners.';
      case 'NETWORK':
        return 'Unable to connect right now. Check your internet connection and try again.';
      default:
        return error.message || 'Could not declare winners. Please try again.';
    }
  }
  return 'Could not declare winners. Please try again.';
}

/**
 * Admin Declare Winners screen (`app/admin/winners.tsx`).
 * Lets admins pick an event, pick an offer, enter winner roll numbers, and issue coupons.
 */
export default function DeclareWinnersScreen() {
  const router = useRouter();

  const [checkingAccess, setCheckingAccess] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string>('');
  const [offers, setOffers] = useState<Offer[]>([]);
  const [selectedOfferId, setSelectedOfferId] = useState<string>('');
  const [loadingOffers, setLoadingOffers] = useState(false);

  const [rows, setRows] = useState<WinnerRow[]>([
    { id: 'row-1', rollNo: '', position: '1' },
  ]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [result, setResult] = useState<DeclareWinnersResult | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadInitialData = useCallback(async () => {
    setCheckingAccess(true);
    setLoadError(null);
    try {
      const student = await getSession();
      if (!student || student.role !== 'admin') {
        setIsAdmin(false);
        return;
      }
      setIsAdmin(true);
      const eventList = await listEvents();
      setEvents(eventList);
      if (eventList.length > 0) {
        setSelectedEventId(eventList[0].id);
      }
    } catch (error) {
      setLoadError(getAdminErrorMessage(error));
    } finally {
      setCheckingAccess(false);
    }
  }, []);

  useEffect(() => {
    void loadInitialData();
  }, [loadInitialData]);

  useEffect(() => {
    if (!isAdmin || !selectedEventId) {
      setOffers([]);
      setSelectedOfferId('');
      return;
    }

    let cancelled = false;
    const loadOffers = async () => {
      setLoadingOffers(true);
      setSubmitError(null);
      try {
        const list = await listOffersForEvent(selectedEventId);
        if (cancelled) {
          return;
        }
        setOffers(list);
        setSelectedOfferId(list[0]?.id ?? '');
      } catch (error) {
        if (!cancelled) {
          setSubmitError(getAdminErrorMessage(error));
        }
      } finally {
        if (!cancelled) {
          setLoadingOffers(false);
        }
      }
    };

    void loadOffers();
    return () => {
      cancelled = true;
    };
  }, [isAdmin, selectedEventId]);

  const handleAddRow = () => {
    setRows((prev) => [
      ...prev,
      {
        id: `row-${Date.now()}-${prev.length + 1}`,
        rollNo: '',
        position: String(prev.length + 1),
      },
    ]);
  };

  const handleRemoveRow = (id: string) => {
    setRows((prev) => (prev.length > 1 ? prev.filter((r) => r.id !== id) : prev));
  };

  const handleUpdateRow = (
    id: string,
    field: 'rollNo' | 'position',
    value: string
  ) => {
    setRows((prev) =>
      prev.map((row) =>
        row.id === id
          ? {
              ...row,
              [field]: field === 'rollNo' ? value.toUpperCase() : value,
            }
          : row
      )
    );
    if (submitError) {
      setSubmitError(null);
    }
    if (result) {
      setResult(null);
    }
  };

  const handleSubmit = async () => {
    setSubmitError(null);
    setResult(null);

    if (!selectedEventId) {
      setSubmitError('Please select an event.');
      return;
    }
    if (!selectedOfferId) {
      setSubmitError('Please select an offer for this event.');
      return;
    }

    const parsedWinners = rows
      .map((row) => ({
        rollNo: row.rollNo.trim().toUpperCase(),
        position: Number.parseInt(row.position, 10),
      }))
      .filter((row) => row.rollNo.length > 0);

    if (parsedWinners.length === 0) {
      setSubmitError('Enter at least one winner roll number.');
      return;
    }

    if (
      parsedWinners.some(
        (winner) => !Number.isFinite(winner.position) || winner.position < 1
      )
    ) {
      setSubmitError('Every winner needs a valid position (1 or higher).');
      return;
    }

    setSubmitting(true);
    try {
      const response = await declareWinners(
        selectedEventId,
        selectedOfferId,
        parsedWinners
      );
      setResult(response);
    } catch (error) {
      setSubmitError(getAdminErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  if (checkingAccess) {
    return (
      <Screen>
        <View style={styles.stateBox}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.stateTitle}>Checking organizer access...</Text>
        </View>
      </Screen>
    );
  }

  if (loadError) {
    return (
      <Screen>
        <View style={styles.stateBox}>
          <Text style={styles.stateTitle}>Could not load winner setup</Text>
          <Text style={styles.stateSubtitle}>{loadError}</Text>
          <Button title="Try again" onPress={() => void loadInitialData()} />
        </View>
      </Screen>
    );
  }

  if (!isAdmin) {
    return (
      <Screen>
        <View style={styles.stateBox}>
          <Text style={styles.stateTitle}>Admin access required</Text>
          <Text style={styles.stateSubtitle}>
            Only event organizers can declare winners and issue coupons.
          </Text>
          <Button title="Back" onPress={() => router.back()} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen scroll contentContainerStyle={styles.container}>
      <View style={styles.topRow}>
        <Button
          title="Back"
          variant="secondary"
          onPress={() => router.back()}
          style={styles.backButton}
        />
        <Badge label="Admin" variant="primary" />
      </View>

      <View style={styles.header}>
        <Text style={styles.title}>Declare winners</Text>
        <Text style={styles.subtitle}>
          Select an event and offer, then enter winning student roll numbers.
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>1. Select event</Text>
        {events.length === 0 ? (
          <Card>
            <Text style={styles.emptyText}>No events available yet.</Text>
          </Card>
        ) : (
          <View style={styles.optionList}>
            {events.map((event) => {
              const selected = event.id === selectedEventId;
              return (
                <Pressable
                  key={event.id}
                  onPress={() => setSelectedEventId(event.id)}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  style={[
                    styles.optionChip,
                    selected && styles.optionChipSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.optionText,
                      selected && styles.optionTextSelected,
                    ]}
                  >
                    {event.title}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>2. Select coupon offer</Text>
        {loadingOffers ? (
          <ActivityIndicator size="small" color={colors.primary} />
        ) : offers.length === 0 ? (
          <Card>
            <Text style={styles.emptyText}>
              No coupon offers are attached to this event.
            </Text>
          </Card>
        ) : (
          <View style={styles.optionList}>
            {offers.map((offer) => {
              const selected = offer.id === selectedOfferId;
              return (
                <Pressable
                  key={offer.id}
                  onPress={() => setSelectedOfferId(offer.id)}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  style={[
                    styles.optionChip,
                    selected && styles.optionChipSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.optionText,
                      selected && styles.optionTextSelected,
                    ]}
                  >
                    {offer.partnerName} — {offer.discountText} ({offer.title})
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>3. Winner roll numbers</Text>
        {rows.map((row, index) => (
          <Card key={row.id} style={styles.rowCard}>
            <View style={styles.rowHeader}>
              <Text style={styles.rowTitle}>Winner #{index + 1}</Text>
              {rows.length > 1 ? (
                <Pressable
                  onPress={() => handleRemoveRow(row.id)}
                  accessibilityRole="button"
                >
                  <Text style={styles.removeText}>Remove</Text>
                </Pressable>
              ) : null}
            </View>
            <View style={styles.rowInputs}>
              <TextField
                label="Roll number"
                value={row.rollNo}
                onChangeText={(text) => handleUpdateRow(row.id, 'rollNo', text)}
                placeholder="e.g. 22CS104"
                autoCapitalize="characters"
                autoCorrect={false}
                containerStyle={styles.rollInput}
              />
              <TextField
                label="Position"
                value={row.position}
                onChangeText={(text) =>
                  handleUpdateRow(row.id, 'position', text)
                }
                keyboardType="number-pad"
                placeholder="1"
                containerStyle={styles.posInput}
              />
            </View>
          </Card>
        ))}

        <Button
          title="Add another winner"
          variant="secondary"
          onPress={handleAddRow}
          disabled={submitting}
        />
      </View>

      {submitError ? (
        <Card style={styles.errorBanner}>
          <Text style={styles.errorText}>{submitError}</Text>
        </Card>
      ) : null}

      {result ? (
        <Card style={styles.successBanner}>
          <Text style={styles.successTitle}>
            Issued {result.issued} coupon{result.issued === 1 ? '' : 's'}.
          </Text>
          {result.unknownRollNos.length > 0 ? (
            <Text style={styles.warningText}>
              Unknown roll numbers: {result.unknownRollNos.join(', ')}
            </Text>
          ) : (
            <Text style={styles.successSubtitle}>
              All roll numbers were matched and received their QR coupon.
            </Text>
          )}
        </Card>
      ) : null}

      <Button
        title="Issue winner coupons"
        loading={submitting}
        onPress={() => void handleSubmit()}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.lg,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    minHeight: 40,
    paddingHorizontal: spacing.md,
  },
  header: {
    gap: spacing.xs,
  },
  title: {
    fontSize: fontSizes.xl,
    fontWeight: '700',
    color: colors.text,
  },
  subtitle: {
    fontSize: fontSizes.sm,
    color: colors.textMuted,
  },
  section: {
    gap: spacing.sm,
  },
  sectionTitle: {
    fontSize: fontSizes.md,
    fontWeight: '700',
    color: colors.text,
  },
  optionList: {
    gap: spacing.xs,
  },
  optionChip: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  optionChipSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  optionText: {
    fontSize: fontSizes.sm,
    fontWeight: '600',
    color: colors.text,
  },
  optionTextSelected: {
    color: colors.primaryText,
  },
  emptyText: {
    fontSize: fontSizes.sm,
    color: colors.textMuted,
  },
  rowCard: {
    gap: spacing.sm,
  },
  rowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowTitle: {
    fontSize: fontSizes.sm,
    fontWeight: '700',
    color: colors.text,
  },
  removeText: {
    fontSize: fontSizes.xs,
    fontWeight: '700',
    color: colors.danger,
  },
  rowInputs: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  rollInput: {
    flex: 2,
  },
  posInput: {
    flex: 1,
  },
  errorBanner: {
    borderColor: colors.danger,
  },
  errorText: {
    fontSize: fontSizes.sm,
    fontWeight: '600',
    color: colors.danger,
  },
  successBanner: {
    borderColor: colors.success,
    gap: spacing.xs,
  },
  successTitle: {
    fontSize: fontSizes.md,
    fontWeight: '700',
    color: colors.success,
  },
  successSubtitle: {
    fontSize: fontSizes.sm,
    color: colors.textMuted,
  },
  warningText: {
    fontSize: fontSizes.sm,
    fontWeight: '600',
    color: colors.warning,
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
