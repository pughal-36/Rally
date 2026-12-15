import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { colors, fontSizes, radius, spacing } from '../../theme';

export type BadgeVariant =
  | 'primary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'neutral';

export interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  style?: StyleProp<ViewStyle>;
}

const VARIANT_STYLES: Record<
  BadgeVariant,
  { container: ViewStyle; textColor: string }
> = {
  primary: {
    container: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    textColor: colors.primaryText,
  },
  success: {
    container: {
      backgroundColor: colors.success,
      borderColor: colors.success,
    },
    textColor: colors.primaryText,
  },
  warning: {
    container: {
      backgroundColor: colors.warning,
      borderColor: colors.warning,
    },
    textColor: colors.primaryText,
  },
  danger: {
    container: {
      backgroundColor: colors.danger,
      borderColor: colors.danger,
    },
    textColor: colors.primaryText,
  },
  neutral: {
    container: {
      backgroundColor: colors.background,
      borderColor: colors.border,
    },
    textColor: colors.textMuted,
  },
};

/**
 * Compact status or category pill using theme tokens.
 */
export function Badge({ label, variant = 'primary', style }: BadgeProps) {
  const variantStyle = VARIANT_STYLES[variant];

  return (
    <View style={[styles.base, variantStyle.container, style]}>
      <Text
        style={[styles.label, { color: variantStyle.textColor }]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignSelf: 'flex-start',
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  label: {
    fontSize: fontSizes.xs,
    fontWeight: '700',
  },
});
