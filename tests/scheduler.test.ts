import assert from 'node:assert/strict';
import test from 'node:test';

import { AppError, toAppError } from '../src/api/errors';
import { buildSchedule } from '../src/features/notifications/scheduleBuilder';
import type { EventItem, NotificationPrefs, Slot } from '../src/api/types';

function createEvent(
  id: string,
  startsAt: Date,
  registrationDeadline: Date
): EventItem {
  return {
    id,
    title: `Event ${id}`,
    description: '',
    category: 'Workshop',
    venue: 'Campus',
    startsAt: startsAt.toISOString(),
    registrationDeadline: registrationDeadline.toISOString(),
    registrationUrl: 'https://example.com/register',
    bannerUrl: null,
  };
}

function preferences(slots: Slot[], enabled = true): NotificationPrefs {
  return { enabled, slots };
}

test('buildSchedule only creates reminders for enabled slots', () => {
  const now = new Date(2026, 0, 5, 7, 0);
  const event = createEvent(
    'one',
    new Date(2026, 0, 6, 10, 0),
    new Date(2026, 0, 5, 19, 0)
  );
  const schedule = buildSchedule([event], preferences(['evening']), now);

  assert.ok(schedule.some((entry) => entry.kind === 'evening'));
  assert.ok(schedule.some((entry) => entry.kind === 'closed'));
  assert.ok(
    schedule.every(
      (entry) => entry.kind === 'evening' || entry.kind === 'closed'
    )
  );
});

test('buildSchedule returns nothing when notifications are disabled', () => {
  const now = new Date(2026, 0, 5, 7, 0);
  const event = createEvent(
    'one',
    new Date(2026, 0, 6, 10, 0),
    new Date(2026, 0, 5, 19, 0)
  );

  assert.deepEqual(buildSchedule([event], preferences(['morning'], false), now), []);
});

test('evening messages use the next 24 hours from their scheduled time', () => {
  const now = new Date(2026, 0, 5, 7, 0);
  const todayDeadline = createEvent(
    'today',
    new Date(2026, 0, 9, 10, 0),
    new Date(2026, 0, 5, 19, 0)
  );
  const tomorrowDeadline = createEvent(
    'tomorrow',
    new Date(2026, 0, 9, 11, 0),
    new Date(2026, 0, 6, 19, 0)
  );
  const schedule = buildSchedule(
    [todayDeadline, tomorrowDeadline],
    preferences(['evening']),
    now
  );
  const eveningEntries = schedule.filter((entry) => entry.kind === 'evening');

  assert.deepEqual(
    eveningEntries.map((entry) => entry.eventId),
    ['today', 'tomorrow']
  );
});

test('buildSchedule never exceeds 60 notifications', () => {
  const now = new Date(2026, 0, 5, 7, 0);
  const events = Array.from({ length: 100 }, (_, index) => {
    const day = index % 7;
    return createEvent(
      `event-${index}`,
      new Date(2026, 0, 6 + day, 11, 0),
      new Date(2026, 0, 5 + day, 17, 0)
    );
  });
  const schedule = buildSchedule(
    events,
    preferences(['morning', 'afternoon', 'evening', 'night']),
    now
  );

  assert.ok(schedule.length <= 60);
});

test('duplicate registration errors map to a friendly AppError', () => {
  const error = toAppError(
    new Error('duplicate key value violates unique constraint "profiles_roll_no_key"')
  );

  assert.ok(error instanceof AppError);
  assert.equal(error.code, 'ALREADY_REGISTERED');
  assert.equal(
    error.message,
    'This roll number or email is already registered. Try logging in.'
  );
});

test('coupon RPC errors map to contract error codes without exposing backend text', () => {
  const cases = [
    ['NOT_ADMIN', 'NOT_ADMIN'],
    ['COUPON_NOT_FOUND', 'COUPON_NOT_FOUND'],
    ['ALREADY_REDEEMED', 'ALREADY_REDEEMED'],
    ['EXPIRED', 'EXPIRED'],
  ] as const;

  for (const [backendMessage, expectedCode] of cases) {
    const error = toAppError(new Error(`RPC failed: ${backendMessage}`));
    assert.equal(error.code, expectedCode);
    assert.ok(!error.message.includes('RPC failed'));
  }
});
