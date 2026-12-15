import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fontSizes, radius, spacing } from '../../theme';
import { YEARS } from './registrationUtils';

export interface YearSelectorProps {
  label?: string;
  value: number | null;
  onChange: (year: number) => void;
  error?: string;
}

/**
 * Segmented selector for academic year (1 to 4).
 */
export function YearSelector({
  label = 'Year of study',
  value,
  onChange,
  error,
}: YearSelectorProps) {
  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>

      <View style={styles.row}>
        {YEARS.map((year) => {
          const isSelected = value === year;
          return (
            <Pressable
              key={year}
              onPress={() => onChange(year)}
              accessibilityRole="button"
              accessibilityLabel={`Year ${year}`}
              accessibilityState={{ selected: isSelected }}
              style={({ pressed }) => [
                styles.chip,
                isSelected && styles.chipSelected,
                Boolean(error) && !isSelected && styles.chipError,
                pressed && styles.pressed,
              ]}
            >
              <Text
                style={[styles.chipText, isSelected && styles.chipTextSelected]}
              >
                Year {year}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {error ? (
        <Text style={styles.errorText} accessibilityRole="alert">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: spacing.xs,
  },
  label: {
    fontSize: fontSizes.sm,
    fontWeight: '600',
    color: colors.text,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  chip: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.xs,
  },
  chipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipError: {
    borderColor: colors.danger,
  },
  pressed: {
    opacity: 0.85,
  },
  chipText: {
    fontSize: fontSizes.sm,
    fontWeight: '600',
    color: colors.text,
  },
  chipTextSelected: {
    color: colors.primaryText,
  },
  errorText: {
    fontSize: fontSizes.xs,
    color: colors.danger,
  },
});
