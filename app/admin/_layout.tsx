import { useCallback, useEffect, useState } from 'react';
import { Stack, useRouter } from 'expo-router';

import { AppError, getSession } from '../../src/api';
import { Screen } from '../../src/components/ui';
import type { Student } from '../../src/api/types';

type AdminState =
  | { status: 'loading' }
  | { status: 'ready'; student: Student }
  | { status: 'denied' }
  | { status: 'error'; message: string };

export default function AdminLayout() {
  const router = useRouter();
  const [state, setState] = useState<AdminState>({ status: 'loading' });

  const loadAccess = useCallback(async () => {
    setState({ status: 'loading' });
    try {
      const student = await getSession();
      if (student?.role === 'admin') {
        setState({ status: 'ready', student });
      } else {
        setState({ status: 'denied' });
      }
    } catch (error) {
      setState({
        status: 'error',
        message:
          error instanceof AppError
            ? error.message
            : 'We could not verify your account. Please try again.',
      });
    }
  }, []);

  useEffect(() => {
    void loadAccess();
  }, [loadAccess]);

  if (state.status === 'loading') {
    return <Screen state="loading" stateMessage="Checking organizer access…" />;
  }
  if (state.status === 'denied') {
    return (
      <Screen
        state="error"
        stateTitle="Organizer access only"
        stateMessage="These tools are available to campus organizers."
        actionLabel="Go back"
        onAction={() => router.replace('/coupons')}
      />
    );
  }
  if (state.status === 'error') {
    return (
      <Screen
        state="error"
        stateTitle="Could not verify access"
        stateMessage={state.message}
        actionLabel="Try again"
        onAction={() => void loadAccess()}
      />
    );
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}
