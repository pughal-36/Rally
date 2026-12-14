# Member 2: Theme, UI Kit and One-Time Registration (Feature 1)

## Goal
A student installs the app, fills in their details once, and is never asked again.

## You own
`src/theme.ts`, `src/components/ui/**`, `app/(auth)/**`, `app/profile.tsx`, `src/features/registration/**`, `src/mocks/registration.ts`

## Functions you use
`registerStudent`, `signIn`, `signOut`, `getSession`, `updateProfile`

## Deliver first (Week 1, others depend on it)
`theme.ts` (colors, spacing, radius, font sizes) and UI components `Button`, `TextField`, `Card`, `Screen`, `Badge`. Merge these before anything else.

## Screens
1. **Welcome** (`(auth)/welcome.tsx`): logo, one-line pitch, "Get started" button. Optional 2 or 3 swipe intro cards.
2. **Register** (`(auth)/register.tsx`): the one-time form. Fields: full name, roll number, college email, department (picker), year (1 to 4), college (optional), password, confirm password. Validation on every field. Submit calls `registerStudent`, then goes to Home.
3. **Login** (`(auth)/login.tsx`): email + password. Link "New here? Register".
4. **Profile** (`profile.tsx`): shows details, edit name, department, year, college, and a Logout button (back to Welcome).

## Behavior rules
- Roll number is uppercase, letters and digits only. Email must look valid. Password at least 6 characters.
- Duplicate registration (`ALREADY_REGISTERED`) shows "This roll number or email is already registered. Try logging in." with a button to Login.
- Disable the submit button while loading to prevent double taps.
- Keyboard must not cover inputs (use `KeyboardAvoidingView` and a scroll view).

## Acceptance
- Register once, close Expo Go fully, reopen: lands on Home with no form.
- Every invalid field shows its own message.
- Logout returns to Welcome, and Login works.

## Starter prompt for your AI
"Read AGENTS.md, specs/data-contract.md and specs/member2-registration.md. Build theme.ts and the Button component only. Explain it to me as a beginner."
