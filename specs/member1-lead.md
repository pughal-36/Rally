# Member 1 (Lead): Supabase, API Layer, Session, Reminder Engine

## Goal
Make the database, the `src/api` layer and the reminder scheduler real, so the other three only build screens.

## You own
`supabase/**`, `specs/**`, `AGENTS.md`, `src/lib/**`, `src/api/**`, `app/_layout.tsx`, `src/features/notifications/scheduler.ts`, GitHub settings.

## Tasks in order
1. **Project:** `npx create-expo-app` with the Expo Router template. Add `AGENTS.md`, `specs/`, `supabase/`. Install `@supabase/supabase-js`, `@react-native-async-storage/async-storage`, `react-native-url-polyfill`. Push to GitHub, enable branch protection on `main`, add 3 collaborators.
2. **Supabase:** new project. Run `supabase/schema.sql` then `supabase/seed.sql` in the SQL Editor. Turn OFF "Confirm email". Copy URL and anon key into `.env` and share via a private chat (never commit `.env`; commit `.env.example`).
3. **`src/lib/supabase.ts`:** client with AsyncStorage session storage and `autoRefreshToken`.
4. **`src/api`:** `types.ts`, `errors.ts` (`AppError`), `index.ts` exporting every function in the data contract. Each function has a real version and a mock version chosen by `EXPO_PUBLIC_USE_MOCKS`. Ship the mock version first (Week 1) so others can start.
5. **Register:** `supabase.auth.signUp({ email, password, options: { data: { full_name, roll_no, department, year, college } } })`. The database trigger creates the profile. Map duplicate errors to `ALREADY_REGISTERED`.
6. **`app/_layout.tsx`:** on start call `getSession()`; redirect to `(auth)/welcome` or Home.
7. **Coupons:** `declareWinners` and `redeemCoupon` call `supabase.rpc('declare_winners' | 'redeem_coupon')`. Map exception messages to error codes.
8. **`scheduler.ts`:** `syncReminders()` fetches events and prefs, builds the schedule from the table in `specs/data-contract.md`, cancels old ones (`cancelAllScheduledNotificationsAsync`), schedules new ones with date triggers. Pure function `buildSchedule(events, prefs, now)` so it can be tested. Call it on app open and after saving prefs. Wording comes from Member 4's `copy.ts`.
9. **Go live:** announce "set `EXPO_PUBLIC_USE_MOCKS=false`". Make yourself and the organizers admins with the SQL line at the bottom of `supabase/seed.sql`.
10. **Review PRs** and run the final test round.

## Acceptance
- A new student registers once, closes and reopens Expo Go, and lands on Home.
- A non-admin calling `declare_winners` gets `NOT_ADMIN`.
- Scheduling gives at most 60 notifications and respects disabled slots.

## Starter prompt for your AI
"Read AGENTS.md and specs/data-contract.md. Do task N of specs/member1-lead.md. Keep mocks and real versions in sync."
