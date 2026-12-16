import type { EventItem } from '../../api/types';

export type NotificationCopy = {
  title: string;
  body: string;
};

function summarizeEventNames(events: EventItem[]): string {
  const titles = events.slice(0, 3).map((event) => event.title);
  const suffix = events.length > titles.length ? ' and more' : '';
  return `${titles.join(', ')}${suffix}`;
}

function clampBody(body: string): string {
  return body.length <= 120 ? body : `${body.slice(0, 117).trimEnd()}...`;
}

export function morningMessage(events: EventItem[]): NotificationCopy {
  return {
    title: 'Events happening today',
    body: clampBody(`${summarizeEventNames(events)}. Have a great day! ☀️`),
  };
}

export function afternoonMessage(events: EventItem[]): NotificationCopy {
  return {
    title: 'Campus events and deadlines',
    body: clampBody(
      `${summarizeEventNames(events)}. Check today's event details. 🔔`
    ),
  };
}

export function eveningMessage(events: EventItem[]): NotificationCopy {
  return {
    title: 'Registrations closing soon',
    body: clampBody(
      `${summarizeEventNames(events)}. Register before the deadline! ⏳`
    ),
  };
}

export function nightMessage(events: EventItem[]): NotificationCopy {
  return {
    title: 'Events and deadlines tomorrow',
    body: clampBody(`${summarizeEventNames(events)}. Plan ahead! 🌙`),
  };
}

export function registrationClosedMessage(
  event: EventItem
): NotificationCopy {
  return {
    title: 'Registration just closed',
    body: clampBody(`Registration just closed for ${event.title}. 🔒`),
  };
}
