import { AppError } from './errors';
import type { NotificationPrefs, Slot } from './types';

const ALLOWED_SLOTS: Slot[] = ['morning', 'afternoon', 'evening', 'night'];

export function parseNotificationPrefs(
  enabled: unknown,
  slots: unknown
): NotificationPrefs {
  if (
    typeof enabled !== 'boolean' ||
    !Array.isArray(slots) ||
    !slots.every(
      (slot) =>
        typeof slot === 'string' &&
        ALLOWED_SLOTS.some((allowedSlot) => allowedSlot === slot)
    )
  ) {
    throw new AppError('UNKNOWN');
  }
  return {
    enabled,
    slots: ALLOWED_SLOTS.filter((slot) => slots.includes(slot)),
  };
}

export function normalizeNotificationPrefs(
  prefs: NotificationPrefs
): NotificationPrefs {
  return parseNotificationPrefs(prefs.enabled, prefs.slots);
}
