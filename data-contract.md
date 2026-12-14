# Data Contract (owned by Member 1, read-only for everyone else)

The SQL in `supabase/schema.sql` is the source of truth. Screens use only the functions in `src/api/index.ts`.

## Types (`src/api/types.ts`)
```ts
type Student = { id: string; rollNo: string; fullName: string; email: string; department: string; year: number; college: string | null; role: 'student' | 'admin' };
type RegisterInput = { fullName: string; rollNo: string; email: string; password: string; department: string; year: number; college?: string };
type EventItem = { id: string; title: string; description: string; category: string; venue: string; startsAt: string; registrationDeadline: string; registrationUrl: string; bannerUrl: string | null };
type Offer = { id: string; eventId: string; title: string; description: string; partnerName: string; discountText: string; validUntil: string };
type Coupon = { id: string; code: string; status: 'issued' | 'redeemed' | 'expired'; issuedAt: string; redeemedAt: string | null; offer: Offer; eventTitle: string };
type RedeemResult = { code: string; studentName: string; rollNo: string; offerTitle: string; partnerName: string };
type Slot = 'morning' | 'afternoon' | 'evening' | 'night';
type NotificationPrefs = { enabled: boolean; slots: Slot[] };
```

## Functions (`src/api/index.ts`)
**Feature 1: Registration (Member 2 uses)**
- `registerStudent(input: RegisterInput): Promise<Student>` creates the account and signs in. One time only.
- `signIn(email: string, password: string): Promise<Student>`
- `signOut(): Promise<void>`
- `getSession(): Promise<Student | null>` returns the stored student, so the app can skip registration.
- `updateProfile(patch: Partial<Pick<Student,'fullName'|'department'|'year'|'college'>>): Promise<Student>`

**Events (Member 4 uses)**
- `listEvents(opts?: { category?: string; query?: string }): Promise<EventItem[]>` sorted by startsAt
- `getEvent(id: string): Promise<EventItem>`

**Feature 2: Coupons (Member 3 uses)**
- `listMyCoupons(): Promise<Coupon[]>`
- `getCoupon(id: string): Promise<Coupon>` the QR encodes `coupon.code`
- `listOffersForEvent(eventId: string): Promise<Offer[]>` (admin)
- `declareWinners(eventId: string, offerId: string, winners: { rollNo: string; position: number }[]): Promise<{ issued: number; unknownRollNos: string[] }>` (admin)
- `redeemCoupon(code: string): Promise<RedeemResult>` (admin)

**Feature 3: Notifications (Member 4 uses)**
- `getNotificationPrefs(): Promise<NotificationPrefs>`
- `saveNotificationPrefs(prefs: NotificationPrefs): Promise<NotificationPrefs>` also calls `syncReminders()`
- `syncReminders(): Promise<{ scheduled: number }>` (written by Member 1) cancels old reminders and schedules new ones

## Errors
Every function throws `AppError { code, message }`. Codes: `ALREADY_REGISTERED`, `INVALID_CREDENTIALS`, `NOT_ADMIN`, `UNKNOWN_ROLL_NO`, `COUPON_NOT_FOUND`, `ALREADY_REDEEMED`, `EXPIRED`, `NETWORK`, `UNKNOWN`. Show friendly text per code.

## App start flow
`getSession()` returns a student → go to Home. Returns null → `(auth)/welcome` → registration form → Home. Login screen is only for logout or a new phone.

## Notification schedule (Member 1 builds, Member 4 writes the wording in `copy.ts`)
Local notifications, scheduled for the next 7 days each time the app opens, a profile saves prefs, or events refresh. Only enabled slots are scheduled.
| Slot | Time | Message idea |
|---|---|---|
| morning | 08:00 | Events happening today |
| afternoon | 13:00 | Events today and deadlines today |
| evening | 18:00 | Registrations closing within 24 hours |
| night | 21:00 | Tomorrow's events and deadlines |
| closed | at each `registrationDeadline` | "Registration just closed for X" |
Skip a slot if there is nothing to say. Cap at 60 scheduled notifications.
