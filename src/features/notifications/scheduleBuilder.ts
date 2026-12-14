import type { EventItem, NotificationPrefs, Slot } from '../../api/types';

const DAYS_TO_SCHEDULE = 7;
const MAX_SCHEDULED_NOTIFICATIONS = 60;
const SLOT_TIMES: Record<Slot, { hour: number; minute: number }> = {
  morning: { hour: 8, minute: 0 },
  afternoon: { hour: 13, minute: 0 },
  evening: { hour: 18, minute: 0 },
  night: { hour: 21, minute: 0 },
};

export type ScheduleEntry = {
  date: Date;
  title: string;
  body: string;
  eventId: string;
  kind: Slot | 'closed';
};

function eventDate(value: string): Date | null {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function sameDay(left: Date, right: Date): boolean {
  return (
    left.getFullYear() === right.getFullYear() &&
    left.getMonth() === right.getMonth() &&
    left.getDate() === right.getDate()
  );
}

function nextDay(date: Date): Date {
  const result = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  result.setDate(result.getDate() + 1);
  return result;
}

function names(events: EventItem[]): string {
  const titles = events.slice(0, 3).map((event) => event.title);
  const suffix = events.length > titles.length ? ' and more' : '';
  return `${titles.join(', ')}${suffix}`;
}

function limitedBody(body: string): string {
  return body.length <= 120 ? body : `${body.slice(0, 117).trimEnd()}...`;
}

function slotMessage(
  slot: Slot,
  events: EventItem[]
): Omit<ScheduleEntry, 'date' | 'eventId' | 'kind'> {
  const eventNames = names(events);
  switch (slot) {
    case 'morning':
      return {
        title: 'Events happening today',
        body: limitedBody(`${eventNames}. Have a great day! ☀️`),
      };
    case 'afternoon':
      return {
        title: 'Campus events and deadlines',
        body: limitedBody(`${eventNames}. Check today's event details. 🔔`),
      };
    case 'evening':
      return {
        title: 'Registrations closing soon',
        body: limitedBody(`${eventNames}. Register before the deadline! ⏳`),
      };
    case 'night':
      return {
        title: 'Events and deadlines tomorrow',
        body: limitedBody(`${eventNames}. Plan ahead! 🌙`),
      };
  }
}

function getSlotDate(now: Date, offset: number, slot: Slot): Date {
  const time = SLOT_TIMES[slot];
  return new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + offset,
    time.hour,
    time.minute
  );
}

function makeSlotEntry(
  slot: Slot,
  offset: number,
  events: EventItem[],
  now: Date
): ScheduleEntry | null {
  const date = getSlotDate(now, offset, slot);
  if (date.getTime() <= now.getTime() || events.length === 0) {
    return null;
  }
  const message = slotMessage(slot, events);
  return {
    ...message,
    date,
    eventId: events[0].id,
    kind: slot,
  };
}

export function buildSchedule(
  events: EventItem[],
  prefs: NotificationPrefs,
  now: Date = new Date()
): ScheduleEntry[] {
  if (!prefs.enabled || Number.isNaN(now.getTime())) {
    return [];
  }

  const validEvents = events.filter(
    (event) =>
      eventDate(event.startsAt) !== null &&
      eventDate(event.registrationDeadline) !== null
  );
  const entries: ScheduleEntry[] = [];
  const enabledSlots = Array.from(new Set(prefs.slots)).filter((slot) =>
    Object.prototype.hasOwnProperty.call(SLOT_TIMES, slot)
  );

  for (let offset = 0; offset < DAYS_TO_SCHEDULE; offset += 1) {
    const day = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + offset
    );
    const tomorrow = nextDay(day);
    const nextMorning = nextDay(tomorrow);
    const todayEvents = validEvents.filter((event) => {
      const startsAt = eventDate(event.startsAt);
      return startsAt !== null && sameDay(startsAt, day) && startsAt > now;
    });
    const todayDeadlines = validEvents.filter((event) => {
      const deadline = eventDate(event.registrationDeadline);
      return deadline !== null && sameDay(deadline, day) && deadline > now;
    });
    const tomorrowEvents = validEvents.filter((event) => {
      const startsAt = eventDate(event.startsAt);
      return (
        startsAt !== null &&
        startsAt >= tomorrow &&
        startsAt < nextMorning
      );
    });
    const tomorrowDeadlines = validEvents.filter((event) => {
      const deadline = eventDate(event.registrationDeadline);
      return (
        deadline !== null &&
        deadline >= tomorrow &&
        deadline < nextMorning
      );
    });

    for (const slot of enabledSlots) {
      const slotDate = getSlotDate(now, offset, slot);
      const slotEvents =
        slot === 'morning'
          ? todayEvents
          : slot === 'afternoon'
            ? [...new Set([...todayEvents, ...todayDeadlines])]
            : slot === 'evening'
              ? validEvents.filter((event) => {
                  const deadline = eventDate(event.registrationDeadline);
                  return (
                    deadline !== null &&
                    deadline > slotDate &&
                    deadline <=
                      new Date(slotDate.getTime() + 24 * 60 * 60 * 1000)
                  );
                })
              : [...new Set([...tomorrowEvents, ...tomorrowDeadlines])];
      const entry = makeSlotEntry(slot, offset, slotEvents, now);
      if (entry) {
        entries.push(entry);
      }
    }

    if (offset === 0) {
      for (const event of validEvents) {
        const deadline = eventDate(event.registrationDeadline);
        if (
          deadline !== null &&
          deadline > now &&
          deadline <= new Date(now.getTime() + DAYS_TO_SCHEDULE * 24 * 60 * 60 * 1000)
        ) {
          entries.push({
            date: deadline,
            title: 'Registration closed',
            body: limitedBody(`Registration for ${event.title} has closed. 🔒`),
            eventId: event.id,
            kind: 'closed',
          });
        }
      }
    }
  }

  return entries
    .sort((left, right) => left.date.getTime() - right.date.getTime())
    .slice(0, MAX_SCHEDULED_NOTIFICATIONS);
}
