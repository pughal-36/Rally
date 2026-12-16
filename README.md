# Rally — Campus Event Connect

A mobile app built with **Expo Go**, **TypeScript**, **Expo Router**, and **Supabase** so students never miss campus events, deadlines, or winner rewards.

## Features (v1)
1. **One-time student registration:** Students enter their details once and land straight on Home on future launches.
2. **Campus events & daily reminders:** Browse upcoming events, filter by category/search, view live deadline countdowns, and configure local reminders (Morning, Afternoon, Evening, Night).
3. **Winner coupons & QR redemption:** Organizers declare winners to issue coupons; students show a scannable QR code and organizers redeem it once with the camera scanner.

## Quick start (Expo Go)
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env`:
   - For offline/demo mode with mocks: set `EXPO_PUBLIC_USE_MOCKS=true`.
   - For live Supabase: set `EXPO_PUBLIC_USE_MOCKS=false` and add your `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`.
3. Start the dev server and scan the QR code with **Expo Go**:
   ```bash
   npx expo start
   ```

See [docs/SETUP.md](docs/SETUP.md) for full teammate setup and testing instructions.
