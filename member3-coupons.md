# Member 3: Coupon Offers for Winners (Feature 2)

## Goal
Organizers declare winners, winners get a coupon with a QR code, and partners redeem it once by scanning.

## You own
`app/coupons/**`, `app/admin/**`, `src/features/coupons/**`, `src/mocks/coupons.ts`

## Functions you use
`listMyCoupons`, `getCoupon`, `listOffersForEvent`, `declareWinners`, `redeemCoupon`, `listEvents` (for the event picker)

## Student screens
1. **My Coupons** (`coupons/index.tsx`): coupon cards (partner, discount, expiry, status badge). Tabs: Active, Used, Expired.
2. **Coupon detail** (`coupons/[id].tsx`): large QR of `coupon.code` (`react-native-qrcode-svg`), code text with a Copy button (`expo-clipboard`), terms and validity.

## Admin screens (shown only when the student's role is `admin`)
3. **Declare winners** (`admin/winners.tsx`): pick event, pick offer, add rows of roll number + position, submit. Show how many coupons were issued and list any `unknownRollNos`.
4. **Redeem coupon** (`admin/redeem.tsx`): scan the QR with `expo-camera` (ask permission), or type the code. Show a green success card (student name, offer) or a clear error for `COUPON_NOT_FOUND`, `ALREADY_REDEEMED`, `EXPIRED`.

## Behavior rules
- A coupon is "Expired" if `offer.validUntil` is in the past, even if status is `issued`.
- Admin entry points are hidden from normal students. Use the role from `getSession()`.
- Prevent double-scan: pause the scanner after one successful read until the user taps "Scan next".

## Acceptance
- With mocks, a coupon appears in the list and opens a QR that scans correctly with another phone.
- Redeeming the same code twice shows "Already redeemed".
- Empty state: "No coupons yet. Win an event to earn one!"

## Starter prompt for your AI
"Read AGENTS.md, specs/data-contract.md and specs/member3-coupons.md. Build only the My Coupons list screen and CouponCard with mocks. Explain it to me as a beginner."
