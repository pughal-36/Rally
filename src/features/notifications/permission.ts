import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';

const FIRST_PROMPT_KEY = 'rally.notifications.permission-prompted.v1';

export type PermissionCheckResult = {
  granted: boolean;
  status: string;
  canAskAgain: boolean;
};

/**
 * Checks current notification permission and requests it if not yet granted.
 */
export async function requestNotificationPermission(): Promise<PermissionCheckResult> {
  const existing = await Notifications.getPermissionsAsync();
  if (existing.status === 'granted') {
    return {
      granted: true,
      status: existing.status,
      canAskAgain: existing.canAskAgain,
    };
  }

  const requested = await Notifications.requestPermissionsAsync();
  return {
    granted: requested.status === 'granted',
    status: requested.status,
    canAskAgain: requested.canAskAgain,
  };
}

/**
 * Politely requests notification permission once on the first Home visit.
 */
export async function requestNotificationPermissionOnFirstVisit(): Promise<void> {
  try {
    const alreadyPrompted = await AsyncStorage.getItem(FIRST_PROMPT_KEY);
    if (alreadyPrompted) {
      return;
    }
    await AsyncStorage.setItem(FIRST_PROMPT_KEY, '1');
    const result = await requestNotificationPermission();
    if (result.granted) {
      const { syncReminders } = await import('./scheduler');
      await syncReminders();
    }
  } catch {
    // Ignore permission check errors on initial launch so Home stays usable.
  }
}

/**
 * Subscribes to notification taps and forwards `data.eventId` to the handler.
 */
export function subscribeToNotificationOpens(
  onOpenEvent: (eventId: string) => void
): () => void {
  const subscription = Notifications.addNotificationResponseReceivedListener(
    (response) => {
      const data = response.notification.request.content.data;
      if (
        typeof data === 'object' &&
        data !== null &&
        'eventId' in data &&
        typeof data.eventId === 'string' &&
        data.eventId.length > 0
      ) {
        onOpenEvent(data.eventId);
      }
    }
  );

  return () => {
    subscription.remove();
  };
}
