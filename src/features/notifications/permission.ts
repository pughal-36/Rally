import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { Alert } from 'react-native';

import { syncReminders } from '../../api';

const HOME_PROMPT_KEY = 'rally.notifications.home-prompted.v1';

export async function hasNotificationPermission(): Promise<boolean> {
  const permissions = await Notifications.getPermissionsAsync();
  return permissions.granted;
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (await hasNotificationPermission()) return true;
  const permissions = await Notifications.requestPermissionsAsync();
  return permissions.granted;
}

export async function promptOnFirstHomeVisit(): Promise<void> {
  const alreadyPrompted = await AsyncStorage.getItem(HOME_PROMPT_KEY);
  if (alreadyPrompted) return;

  if (await hasNotificationPermission()) {
    await AsyncStorage.setItem(HOME_PROMPT_KEY, '1');
    return;
  }

  await AsyncStorage.setItem(HOME_PROMPT_KEY, '1');
  Alert.alert(
    'A gentle reminder?',
    'Allow local reminders so you can keep up with campus events and deadlines.',
    [
      { text: 'Maybe later', style: 'cancel' },
      {
        text: 'Set reminders',
        onPress: () => {
          void requestNotificationPermission()
            .then(async (granted) => {
              if (granted) await syncReminders();
            })
            .catch(() => {
              Alert.alert(
                'Reminders unavailable',
                'You can manage event reminders later in your settings.'
              );
            });
        },
      },
    ]
  );
}
