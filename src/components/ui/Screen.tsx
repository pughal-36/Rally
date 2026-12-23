import type { PropsWithChildren } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from './Button';
import { colors, spacing, typography } from '../../theme';

type ScreenState = 'default' | 'loading' | 'empty' | 'error';

type ScreenProps = PropsWithChildren<{
  scroll?: boolean;
  state?: ScreenState;
  stateTitle?: string;
  stateMessage?: string;
  actionLabel?: string;
  onAction?: () => void;
  style?: ViewStyle;
  contentStyle?: ViewStyle;
}>;

export function Screen({
  children,
  scroll = true,
  state = 'default',
  stateTitle,
  stateMessage,
  actionLabel,
  onAction,
  style,
  contentStyle,
}: ScreenProps) {
  const content =
    state === 'loading' ? (
      <View style={styles.state}>
        <ActivityIndicator color={colors.accent} size="large" />
        <Text style={styles.message}>{stateMessage ?? 'Loading…'}</Text>
      </View>
    ) : state === 'empty' || state === 'error' ? (
      <View style={styles.state}>
        <Text
          style={[
            styles.title,
            state === 'error' && styles.error,
          ]}
        >
          {stateTitle ??
            (state === 'empty' ? 'Nothing here yet' : 'Something went wrong')}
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
    );

  return (
    <SafeAreaView style={[styles.safeArea, style]}>
      {scroll ? (
        <ScrollView
          contentContainerStyle={[styles.scrollContent, contentStyle]}
          keyboardShouldPersistTaps="handled"
        >
          {content}
        </ScrollView>
      ) : (
        <View style={[styles.fixedContent, contentStyle]}>{content}</View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    flexGrow: 1,
  },
  fixedContent: {
    flex: 1,
  },
  state: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xxxl,
    gap: spacing.md,
  },
  title: {
    color: colors.ink,
    fontFamily: typography.fontFamily.display,
    fontSize: typography.fontSize.heading,
    textAlign: 'center',
  },
  message: {
    color: colors.textSecondary,
    fontSize: typography.fontSize.body,
    lineHeight: typography.lineHeight.body,
    textAlign: 'center',
  },
  error: {
    color: colors.danger,
  },
  action: {
    marginTop: spacing.sm,
  },
});
