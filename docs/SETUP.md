# Teammate Setup Guide

## 1. Install tools
- **Node.js (LTS):** Install from [nodejs.org](https://nodejs.org/).
- **VS Code:** Install from [code.visualstudio.com](https://code.visualstudio.com/).
- **GitHub Desktop** (or Git CLI): Clone the repository.
- **Expo Go:** Install **Expo Go** on your Android or iOS phone from the Play Store / App Store.

## 2. Install project packages
```bash
npm install
```

## 3. Configure environment
Copy `.env.example` to `.env`:
- **Demo / Mock mode (no backend needed):**
  ```env
  EXPO_PUBLIC_USE_MOCKS=true
  EXPO_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
  EXPO_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
  ```
- **Live Supabase mode:** Set `EXPO_PUBLIC_USE_MOCKS=false` and paste the project URL and anon key from your Supabase Dashboard. Run `supabase/schema.sql` and `supabase/seed.sql` once in the SQL Editor.

## 4. Run the app
```bash
npx expo start
```
Scan the QR code in the terminal using **Expo Go** (Android) or the Camera app (iOS).

## 5. Checks before opening a PR
```bash
npx tsc --noEmit
npm test
```
