import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import type { PressableProps, TextStyle, ViewStyle } from 'react-native';

import { colors, radii, spacing, typography } from '../../theme';

type ButtonVariant = 'primary' | 'secondary' | 'text';

type ButtonProps = Omit<PressableProps, 'children' | 'style'> & {
  label?: string;
  title?: string;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  labelStyle?: TextStyle;
};

export function Button({
  label,
  title,
  variant = 'primary',
  loading = false,
  disabled = false,
  style,
  labelStyle,
  accessibilityLabel,
  ...pressableProps
}: ButtonProps) {
  const unavailable = disabled || loading;
  const buttonLabel = label ?? title ?? 'Continue';

  return (
    <Pressable
      {...pressableProps}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? buttonLabel}
      accessibilityState={{ disabled: unavailable, busy: loading }}
      disabled={unavailable}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        unavailable && styles.disabled,
        pressed && !unavailable && styles.pressed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          color={variant === 'primary' ? colors.surface : colors.ink}
          size="small"
        />
      ) : null}
      <Text
        style={[
          styles.label,
          variant === 'primary' && styles.primaryLabel,
          variant === 'text' && styles.textLabel,
          labelStyle,
        ]}
      >
        {loading ? 'Please wait' : buttonLabel}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 54,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  primary: {
    backgroundColor: colors.ink,
  },
  secondary: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  text: {
    minHeight: 40,
    paddingHorizontal: spacing.sm,
  },
  label: {
    color: colors.text,
    fontSize: typography.fontSize.body,
    fontWeight: '600',
    letterSpacing: typography.letterSpacing.body,
  },
  primaryLabel: {
    color: colors.surface,
  },
  textLabel: {
    color: colors.accent,
  },
  disabled: {
    opacity: 0.48,
  },
  pressed: {
    opacity: 0.78,
  },
});
