import type { PropsWithChildren } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, radii, spacing, typography } from '../../theme';

type BadgeVariant =
  | 'neutral'
  | 'accent'
  | 'success'
  | 'error'
  | 'primary'
  | 'warning'
  | 'danger';

type BadgeProps = PropsWithChildren<{
  label?: string;
  variant?: BadgeVariant;
}>;

export function Badge({
  children,
  label,
  variant = 'neutral',
}: BadgeProps) {
  const normalizedVariant =
    variant === 'primary'
      ? 'accent'
      : variant === 'warning'
        ? 'neutral'
        : variant === 'danger'
          ? 'error'
          : variant;
  const badgeLabel = children ?? label;

  return (
    <View style={[styles.badge, styles[normalizedVariant]]}>
      <Text style={[styles.label, styles[`${normalizedVariant}Label`]]}>
        {badgeLabel}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderRadius: radii.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
  },
  neutral: {
    backgroundColor: colors.surfaceMuted,
  },
  accent: {
    backgroundColor: colors.accentSoft,
  },
  success: {
    backgroundColor: colors.successSoft,
  },
  error: {
    backgroundColor: colors.dangerSoft,
  },
  label: {
    fontSize: typography.fontSize.caption,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  neutralLabel: {
    color: colors.textSecondary,
  },
  accentLabel: {
    color: colors.accent,
  },
  successLabel: {
    color: colors.success,
  },
  errorLabel: {
    color: colors.danger,
  },
});
