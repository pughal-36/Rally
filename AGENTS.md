# AGENTS.md — Campus Event Connect (final prototype)

A mobile app so students never miss campus events. Runs in **Expo Go**. Backend is **Supabase**.
v1 scope, nothing more:
1. One-time student registration (details collected at first launch, never asked again)
2. Coupon offers for winners
3. Daily event notifications

## Stack
- Expo (SDK supported by current Expo Go), TypeScript, Expo Router
- Supabase: Auth (email + password), Postgres, Row Level Security, SQL functions (RPC)
- Notifications: `expo-notifications` LOCAL scheduled notifications only (remote push does not work in Expo Go)
- QR: `react-native-qrcode-svg` (show), `expo-camera` (scan)
- Session storage: `@react-native-async-storage/async-storage`
- Everything must run in Expo Go. Install with `npx expo install <pkg>`. If a package needs a "development build" or "native code", do NOT use it; ask Member 1.

## Folder structure and owners (edit ONLY your own files)
| Path | Owner |
|---|---|
| `supabase/**`, `specs/**`, `AGENTS.md`, `src/lib/**`, `src/api/**`, `app/_layout.tsx`, `src/features/notifications/scheduler.ts` | Member 1 (Lead) |
| `src/theme.ts`, `src/components/ui/**`, `app/(auth)/**`, `app/profile.tsx`, `src/features/registration/**` | Member 2 |
| `app/coupons/**`, `app/admin/**`, `src/features/coupons/**` | Member 3 |
| `app/(tabs)/**`, `app/event/**`, `app/settings/**`, `src/features/events/**`, `src/features/notifications/*` except `scheduler.ts`, `README.md`, `docs/**` | Member 4 |
| `src/mocks/<feature>.ts` | Member who owns that feature |

## Rules for AI agents (read before every task)
1. Read this file, then `specs/data-contract.md`, then your own `specs/memberN-*.md`. Build only what your spec lists.
2. Screens call ONLY functions exported from `src/api/index.ts`. Never import `supabase` in a screen.
3. Develop with `EXPO_PUBLIC_USE_MOCKS=true` in `.env`. When Member 1 announces the database is live, set it to `false`. Screens must not need changes.
4. Never edit another member's files or `specs/data-contract.md`. Need a change? Write it in the PR under "Contract request".
5. Colors, fonts, spacing come from `src/theme.ts` only. Use components from `src/components/ui` where they exist.
6. Never use the Supabase `service_role` key anywhere in the app. Only `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`.
7. Every screen needs loading, empty and error states. Show friendly messages, never raw error text.
8. The person prompting you is a beginner. After finishing, explain what you changed in 3 to 5 plain lines.
9. Before a PR: run `npx tsc --noEmit`, open the app in Expo Go, tick your spec's acceptance list.

## Git rules
- Branch: `feature/m<number>-<topic>` e.g. `feature/m3-coupon-list`
- One small PR per task, with a screenshot and "how to test". Only Member 1 merges.

## Definition of done
Works on a real phone in Expo Go, follows the theme, has all three states (loading, empty, error), acceptance list ticked.
