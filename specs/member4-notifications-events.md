# Member 4: Events, Daily Notifications UI, Docs (Feature 3)

## Goal
Students always see what is on and receive timely daily reminders.

## You own
`app/(tabs)/**`, `app/event/**`, `app/settings/**`, `src/features/events/**`, `src/features/notifications/*` (except `scheduler.ts`), `src/mocks/events.ts`, `src/mocks/notifications.ts`, `README.md`, `docs/**`

## Functions you use
`listEvents`, `getEvent`, `getNotificationPrefs`, `saveNotificationPrefs`, `syncReminders`

## Screens
1. **Home feed** (`(tabs)/index.tsx`): `EventCard` list, category chips, search bar, "Closing soon" section (deadlines in the next 48 hours).
2. **Event details** (`event/[id].tsx`): banner, description, venue, date, live deadline countdown, "Register" button (`Linking.openURL(registrationUrl)`). When the deadline has passed show "Registration closed" and disable the button. Show a QR of `registrationUrl`.
3. **Notification settings** (`settings/notifications.tsx`): master toggle plus Morning, Afternoon, Evening, Night toggles with times. Saves with `saveNotificationPrefs`.
4. **Tab bar** (`(tabs)/_layout.tsx`): Home, Coupons (links to Member 3's screen), Profile (links to Member 2's screen).

## Notifications work
- `permission.ts`: `requestNotificationPermission()` using `expo-notifications`. Ask politely on first Home visit, and again from Settings if denied.
- `copy.ts`: friendly message text for each slot and for "registration closed". Export functions like `morningMessage(events)` returning `{ title, body }`. Use event names, keep under 120 characters, add 1 emoji. Member 1's scheduler imports these.
- Tapping a notification opens `event/<id>` (the scheduler puts `eventId` in the notification data).

## Also deliver
`README.md` (what the app is, how to run it in Expo Go) and `docs/SETUP.md` (steps for teammates: install Node, VS Code, GitHub Desktop, Expo Go, run the app). Keep a test checklist issue per feature.

## Acceptance
- Feed loads, filters by category and searches with mocks.
- Toggling a slot persists after closing and reopening the app.
- With Member 1's scheduler live, a reminder appears on a phone at the chosen time and tapping it opens the right event.

## Starter prompt for your AI
"Read AGENTS.md, specs/data-contract.md and specs/member4-notifications-events.md. Build EventCard and the Home feed with mocks. Explain it to me as a beginner."
