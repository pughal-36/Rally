import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';

import { AppError, getSession, syncReminders } from '../src/api';
import type { Student } from '../src/api/types';

type SessionState =
  | { status: 'loading' }
  | { status: 'ready'; student: Student | null }
  | { status: 'error'; message: string };

export default function RootLayout() {
  const router = useRouter();
  const segments = useSegments();
  const routeGroup = segments[0];
  const checkedRouteGroup = useRef<string | undefined>(undefined);
  const sessionCheckInProgress = useRef(false);
  const [sessionState, setSessionState] = useState<SessionState>({
    status: 'loading',
  });

  const loadSession = useCallback(
    async (syncOnOpen = false, showLoading = false) => {
      if (showLoading) {
        setSessionState({ status: 'loading' });
      }
      sessionCheckInProgress.current = true;
      try {
        const student = await getSession();
        if (student && syncOnOpen) {
          try {
            await syncReminders();
          } catch {
            Alert.alert(
              'Reminders not updated',
              'We could not refresh your reminders right now. You can still use the app.'
            );
          }
        }
        sessionCheckInProgress.current = false;
        setSessionState({ status: 'ready', student });
      } catch (error) {
        sessionCheckInProgress.current = false;
        setSessionState({
          status: 'error',
          message:
            error instanceof AppError
              ? error.message
              : 'We could not check your sign-in. Please try again.',
        });
      }
    },
    []
  );

  useEffect(() => {
    void loadSession(true, true);
  }, [loadSession]);

  useEffect(() => {
    if (sessionState.status !== 'ready') {
      return;
    }
    if (checkedRouteGroup.current !== routeGroup) {
      checkedRouteGroup.current = routeGroup;
      if (routeGroup !== undefined) {
        void loadSession();
        return;
      }
    }
    if (sessionCheckInProgress.current) {
      return;
    }

    const inAuthGroup = routeGroup === '(auth)';
    if (sessionState.student && inAuthGroup) {
      router.replace('/(tabs)');
    } else if (!sessionState.student && !inAuthGroup) {
      router.replace('/(auth)/welcome');
    }
  }, [loadSession, router, routeGroup, sessionState]);

  if (sessionState.status === 'loading') {
    return (
      <View style={styles.state}>
        <ActivityIndicator />
        <Text>Checking your account...</Text>
      </View>
    );
  }

  if (sessionState.status === 'error') {
    return (
      <View style={styles.state}>
        <Text>{sessionState.message}</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => void loadSession(true, true)}
        >
          <Text>Try again</Text>
        </Pressable>
      </View>
    );
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}

const styles = StyleSheet.create({
  state: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
