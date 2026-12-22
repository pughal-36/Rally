import type { PropsWithChildren } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import type { ViewStyle } from 'react-native';

import { Button } from './Button';
import { colors, radii, shadows, spacing, typography } from '../../theme';

type CardState = 'default' | 'loading' | 'empty' | 'error';

type CardProps = PropsWithChildren<{
  state?: CardState;
  stateTitle?: string;
  stateMessage?: string;
  actionLabel?: string;
  onAction?: () => void;
  style?: ViewStyle;
}>;

export function Card({
  children,
  state = 'default',
  stateTitle,
  stateMessage,
  actionLabel,
  onAction,
  style,
}: CardProps) {
  const isStatus = state !== 'default';

  return (
    <View
      accessibilityState={isStatus ? { busy: state === 'loading' } : undefined}
      style={[styles.card, style]}
    >
      {state === 'loading' ? (
        <ActivityIndicator color={colors.accent} />
      ) : isStatus ? (
        <View style={styles.status}>
          <Text style={[styles.title, state === 'error' && styles.error]}>
            {stateTitle ??
              (state === 'empty'
                ? 'Nothing here yet'
                : 'We could not load this')}
          </Text>
          {stateMessage ? (
            <Text style={styles.message}>{stateMessage}</Text>
          ) : null}
          {actionLabel && onAction ? (
            <Button
              label={actionLabel}
              onPress={onAction}
              variant="secondary"
              style={styles.action}
            />
          ) : null}
        </View>
      ) : (
        children
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radii.lg,
    padding: spacing.xl,
    ...shadows.card,
  },
  status: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: {
    color: colors.ink,
    fontFamily: typography.fontFamily.display,
    fontSize: typography.fontSize.subtitle,
    textAlign: 'center',
  },
  message: {
    color: colors.textSecondary,
    fontSize: typography.fontSize.small,
    lineHeight: typography.lineHeight.body,
    textAlign: 'center',
  },
  error: {
    color: colors.danger,
  },
  action: {
    marginTop: spacing.xs,
  },
});
