import * as Notifications from 'expo-notifications';

import { buildSchedule } from './scheduleBuilder';

export { buildSchedule } from './scheduleBuilder';

export async function syncReminders(): Promise<{ scheduled: number }> {
  const api = await import('../../api');
  const [events, prefs] = await Promise.all([
    api.listEvents(),
    api.getNotificationPrefs(),
  ]);
  const schedule = buildSchedule(events, prefs);
  const permission = await Notifications.getPermissionsAsync();
  if (permission.status !== 'granted') {
    await Notifications.cancelAllScheduledNotificationsAsync();
    return { scheduled: 0 };
  }

  await Notifications.cancelAllScheduledNotificationsAsync();
  try {
    for (const entry of schedule) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: entry.title,
          body: entry.body,
          data: { eventId: entry.eventId },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: entry.date,
        },
      });
    }
  } catch (error) {
    await Notifications.cancelAllScheduledNotificationsAsync();
    throw error;
  }
  return { scheduled: schedule.length };
}
