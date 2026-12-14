# Roadmap (5 weeks)

| Week | Member 1 (Lead) | Member 2 | Member 3 | Member 4 |
|---|---|---|---|---|
| 1 Setup | Expo app, GitHub rules, Supabase schema and seed, `src/api` with mocks | Install tools, merge `theme.ts` and UI kit | Install tools, learn lists, build `CouponCard` on mocks | Install tools, build `EventCard`, write `docs/SETUP.md` |
| 2 Core screens | Real auth, events, session redirect | Welcome and Register screens | My Coupons list | Home feed, event details |
| 3 Features | Coupon RPC wiring, scheduler | Login and Profile | Coupon QR detail, Declare winners | Notification settings, permission, `copy.ts` |
| 4 Go live | Turn mocks off, wire `syncReminders`, create admins | Fix auth bugs, polish | Redeem scanner | Search, filters, Closing soon, tab bar |
| 5 Polish | Final review, bug fixes | Bug fixes in own screens | Bug fixes | Test rounds on 5 phones, README, demo video, pitch deck |

Weekly: one 30-minute call where Member 1 walks through one PR. In Week 5, swap bug-fix tasks between members so everyone understands the whole app.

## Demo script (final)
1. Fresh install: register once. 2. Browse events, open one, tap Register. 3. Admin declares a winner. 4. Winner sees a coupon QR. 5. Admin scans and redeems it. 6. Show reminders scheduled and open one.
