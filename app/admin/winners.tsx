import { useCallback, useEffect, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';

import {
  AppError,
  declareWinners,
  listEvents,
  listOffersForEvent,
} from '../../src/api';
import type { EventItem, Offer, WinnerInput } from '../../src/api/types';
import { Badge, Button, Card, Screen, TextField } from '../../src/components/ui';
import { colors, fontSizes, radius, spacing, typography } from '../../src/theme';

type WinnerRow = {
  id: string;
  rollNo: string;
  position: string;
};

const initialRows: WinnerRow[] = [{ id: 'winner-1', rollNo: '', position: '1' }];

export default function DeclareWinnersScreen() {
  const router = useRouter();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [selectedOffer, setSelectedOffer] = useState<Offer | null>(null);
  const [rows, setRows] = useState<WinnerRow[]>(initialRows);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [loadingOffers, setLoadingOffers] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [offerError, setOfferError] = useState('');
  const [resultMessage, setResultMessage] = useState('');
  const [unknownRollNos, setUnknownRollNos] = useState<string[]>([]);

  const loadEvents = useCallback(async () => {
    setLoadingEvents(true);
    setErrorMessage('');
    try {
      setEvents(await listEvents());
    } catch (error) {
      setErrorMessage(
        error instanceof AppError
          ? error.message
          : 'We could not load events. Please try again.'
      );
    } finally {
      setLoadingEvents(false);
    }
  }, []);

  useEffect(() => {
    void loadEvents();
  }, [loadEvents]);

  const selectEvent = async (event: EventItem) => {
    setSelectedEvent(event);
    setSelectedOffer(null);
    setOffers([]);
    setOfferError('');
    setResultMessage('');
    setUnknownRollNos([]);
    setLoadingOffers(true);
    try {
      setOffers(await listOffersForEvent(event.id));
    } catch (error) {
      setOfferError(
        error instanceof AppError
          ? error.message
          : 'We could not load offers for this event.'
      );
    } finally {
      setLoadingOffers(false);
    }
  };

  const updateRow = (id: string, patch: Partial<WinnerRow>) => {
    setRows((current) =>
      current.map((row) => (row.id === id ? { ...row, ...patch } : row))
    );
    setErrorMessage('');
    setResultMessage('');
  };

  const addRow = () => {
    setRows((current) => [
      ...current,
      {
        id: `winner-${Date.now()}-${current.length}`,
        rollNo: '',
        position: String(current.length + 1),
      },
    ]);
  };

  const submit = async () => {
    if (!selectedEvent || !selectedOffer) {
      setErrorMessage('Choose an event and an offer before continuing.');
      return;
    }
    const winners: WinnerInput[] = [];
    for (const row of rows) {
      const position = Number(row.position);
      if (!row.rollNo.trim() || !Number.isInteger(position) || position < 1) {
        setErrorMessage('Enter a roll number and a valid position for each winner.');
        return;
      }
      winners.push({ rollNo: row.rollNo.trim().toUpperCase(), position });
    }
    setSubmitting(true);
    setErrorMessage('');
    setResultMessage('');
    setUnknownRollNos([]);
    try {
      const result = await declareWinners(
        selectedEvent.id,
        selectedOffer.id,
        winners
      );
      setResultMessage(
        `${result.issued} coupon${result.issued === 1 ? '' : 's'} issued.`
      );
      setUnknownRollNos(result.unknownRollNos);
    } catch (error) {
      setErrorMessage(
        error instanceof AppError
          ? error.message
          : 'We could not declare winners. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Screen contentStyle={styles.content}>
      <View style={styles.topBar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to coupons"
          onPress={() => router.replace('/coupons')}
          style={({ pressed }) => [
            styles.backButton,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.backArrow}>‹</Text>
        </Pressable>
        <Badge variant="accent">ORGANIZER</Badge>
      </View>

      <Text style={styles.kicker}>A MOMENT TO CELEBRATE</Text>
      <Text style={styles.title}>Declare the winners.</Text>
      <Text style={styles.intro}>
        Choose the event, select an offer, then add each winning student.
      </Text>

      <SectionHeading number="01" title="Choose an event" />
      {loadingEvents ? (
        <Card style={styles.stateCard}>
          <Text style={styles.stateText}>Loading campus events…</Text>
        </Card>
      ) : errorMessage && events.length === 0 ? (
        <Card style={styles.stateCard}>
          <Text style={styles.error}>{errorMessage}</Text>
          <Button
            label="Try again"
            variant="secondary"
            onPress={() => void loadEvents()}
          />
        </Card>
      ) : events.length === 0 ? (
        <Card style={styles.stateCard}>
          <Text style={styles.stateText}>No events are available yet.</Text>
        </Card>
      ) : (
        <View style={styles.choiceList}>
          {events.map((event) => {
            const selected = selectedEvent?.id === event.id;
            return (
              <Pressable
                key={event.id}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => void selectEvent(event)}
                style={[
                  styles.choice,
                  selected && styles.selectedChoice,
                ]}
              >
                <View style={styles.choiceCopy}>
                  <Text style={styles.choiceTitle}>{event.title}</Text>
                  <Text style={styles.choiceMeta}>{event.category}</Text>
                </View>
                <View style={[styles.radio, selected && styles.radioSelected]} />
              </Pressable>
            );
          })}
        </View>
      )}

      {selectedEvent ? (
        <>
          <SectionHeading number="02" title="Choose an offer" />
          {loadingOffers ? (
            <Card style={styles.stateCard}>
              <Text style={styles.stateText}>Finding the offers…</Text>
            </Card>
          ) : offerError ? (
            <Text style={styles.error}>{offerError}</Text>
          ) : offers.length === 0 ? (
            <Card style={styles.stateCard}>
              <Text style={styles.stateText}>
                There are no offers for this event yet.
              </Text>
            </Card>
          ) : (
            <View style={styles.choiceList}>
              {offers.map((offer) => {
                const selected = selectedOffer?.id === offer.id;
                return (
                  <Pressable
                    key={offer.id}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    onPress={() => {
                      setSelectedOffer(offer);
                      setErrorMessage('');
                    }}
                    style={[
                      styles.choice,
                      selected && styles.selectedChoice,
                    ]}
                  >
                    <View style={styles.choiceCopy}>
                      <Text style={styles.choiceTitle}>{offer.title}</Text>
                      <Text style={styles.choiceMeta}>
                        {offer.partnerName} · {offer.discountText}
                      </Text>
                    </View>
                    <View style={[styles.radio, selected && styles.radioSelected]} />
                  </Pressable>
                );
              })}
            </View>
          )}
        </>
      ) : null}

      {selectedOffer ? (
        <>
          <SectionHeading number="03" title="Add winners" />
          <View style={styles.rows}>
            {rows.map((row, index) => (
              <Card key={row.id} style={styles.winnerCard}>
                <View style={styles.rowHeader}>
                  <Text style={styles.rowNumber}>
                    WINNER {String(index + 1).padStart(2, '0')}
                  </Text>
                  {rows.length > 1 ? (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Remove winner ${index + 1}`}
                      onPress={() =>
                        setRows((current) =>
                          current.filter((item) => item.id !== row.id)
                        )
                      }
                    >
                      <Text style={styles.removeText}>REMOVE</Text>
                    </Pressable>
                  ) : null}
                </View>
                <View style={styles.rowFields}>
                  <View style={styles.rollField}>
                    <TextField
                      label="Roll number"
                      placeholder="e.g. 24CSE102"
                      autoCapitalize="characters"
                      autoCorrect={false}
                      value={row.rollNo}
                      onChangeText={(value) =>
                        updateRow(row.id, { rollNo: value.toUpperCase() })
                      }
                    />
                  </View>
                  <View style={styles.positionField}>
                    <TextField
                      label="Position"
                      keyboardType="number-pad"
                      value={row.position}
                      onChangeText={(value) =>
                        updateRow(row.id, { position: value })
                      }
                    />
                  </View>
                </View>
              </Card>
            ))}
          </View>
          <Button
            label="Add another winner"
            variant="secondary"
            onPress={addRow}
            style={styles.addButton}
          />
        </>
      ) : null}

      {errorMessage && events.length > 0 ? (
        <Text style={styles.error}>{errorMessage}</Text>
      ) : null}
      {resultMessage ? (
        <Card style={styles.resultCard}>
          <Text style={styles.resultTitle}>{resultMessage}</Text>
          {unknownRollNos.length > 0 ? (
            <Text style={styles.resultCopy}>
              We could not match: {unknownRollNos.join(', ')}
            </Text>
          ) : (
            <Text style={styles.resultCopy}>
              Winners can now find their rewards in My Coupons.
            </Text>
          )}
        </Card>
      ) : null}
      <Button
        label="Issue winning coupons"
        loading={submitting}
        disabled={submitting || !selectedOffer}
        onPress={() => void submit()}
        style={styles.submitButton}
      />
    </Screen>
  );
}

function SectionHeading({ number, title }: { number: string; title: string }) {
  return (
    <View style={styles.sectionHeading}>
      <Text style={styles.sectionNumber}>{number}</Text>
      <Text style={styles.sectionTitle}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxxl,
  },
  topBar: {
    minHeight: 48,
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
  pressed: {
    opacity: 0.65,
  },
  kicker: {
    color: colors.accent,
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 1.2,
  },
  title: {
    color: colors.ink,
    fontFamily: typography.fontFamily.display,
    fontSize: typography.fontSize.display,
    lineHeight: typography.lineHeight.display,
    marginTop: spacing.xs,
  },
  intro: {
    color: colors.textSecondary,
    fontSize: fontSizes.sm,
    lineHeight: typography.lineHeight.body,
    marginTop: spacing.sm,
    marginBottom: spacing.xl,
  },
  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.sm,
    marginTop: spacing.xl,
    marginBottom: spacing.sm,
  },
  sectionNumber: {
    color: colors.accent,
    fontFamily: typography.fontFamily.mono,
    fontSize: 9,
    fontVariant: ['tabular-nums'],
  },
  sectionTitle: {
    color: colors.ink,
    fontFamily: typography.fontFamily.display,
    fontSize: fontSizes.lg,
  },
  choiceList: {
    gap: spacing.xs,
  },
  choice: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  selectedChoice: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
  },
  choiceCopy: {
    flex: 1,
    gap: spacing.xxs,
  },
  choiceTitle: {
    color: colors.ink,
    fontSize: fontSizes.sm,
    fontWeight: '600',
  },
  choiceMeta: {
    color: colors.textSecondary,
    fontSize: fontSizes.xs,
  },
  radio: {
    width: 18,
    height: 18,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.textMuted,
  },
  radioSelected: {
    borderWidth: 5,
    borderColor: colors.accent,
    backgroundColor: colors.surface,
  },
  stateCard: {
    alignItems: 'center',
    padding: spacing.md,
  },
  stateText: {
    color: colors.textSecondary,
    fontSize: fontSizes.xs,
    textAlign: 'center',
  },
  rows: {
    gap: spacing.sm,
  },
  winnerCard: {
    gap: spacing.md,
    padding: spacing.md,
  },
  rowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowNumber: {
    color: colors.accent,
    fontFamily: typography.fontFamily.mono,
    fontSize: 9,
    letterSpacing: 0.8,
  },
  removeText: {
    color: colors.danger,
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 0.7,
  },
  rowFields: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  rollField: {
    flex: 1,
  },
  positionField: {
    width: 92,
  },
  addButton: {
    marginTop: spacing.sm,
  },
  error: {
    color: colors.danger,
    fontSize: fontSizes.xs,
    lineHeight: typography.lineHeight.body,
    marginTop: spacing.md,
  },
  resultCard: {
    gap: spacing.xs,
    marginTop: spacing.md,
    backgroundColor: colors.successSoft,
    borderColor: colors.successSoft,
  },
  resultTitle: {
    color: colors.success,
    fontFamily: typography.fontFamily.display,
    fontSize: fontSizes.md,
  },
  resultCopy: {
    color: colors.textSecondary,
    fontSize: fontSizes.xs,
    lineHeight: typography.lineHeight.body,
  },
  submitButton: {
    marginTop: spacing.xl,
  },
});
