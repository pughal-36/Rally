import type { Coupon } from '../api/types';

const DAY_MS = 24 * 60 * 60 * 1000;

function isoFromNow(offsetMs: number): string {
  return new Date(Date.now() + offsetMs).toISOString();
}

/**
 * Sample coupons for local UI development and testing (`EXPO_PUBLIC_USE_MOCKS=true`).
 * Includes active, redeemed, and expired examples (including an `issued` coupon whose
 * `validUntil` date has already passed) so every tab and edge case can be verified.
 */
export const MOCK_COUPONS: Coupon[] = [
  {
    id: 'coupon-campus-cafe-1',
    code: 'RALLY-CAFE-2026',
    status: 'issued',
    issuedAt: isoFromNow(-2 * DAY_MS),
    redeemedAt: null,
    eventTitle: 'Hack the Campus 2026',
    offer: {
      id: 'offer-demo-coffee',
      eventId: 'evt-hack-campus',
      title: 'Free Coffee Combo',
      description: 'Valid at the campus cafe on any weekday.',
      partnerName: 'Campus Cafe',
      discountText: '100% off combo',
      validUntil: isoFromNow(30 * DAY_MS),
    },
  },
  {
    id: 'coupon-bookstore-2',
    code: 'RALLY-BOOK-4812',
    status: 'issued',
    issuedAt: isoFromNow(-5 * DAY_MS),
    redeemedAt: null,
    eventTitle: 'Design Sprint Workshop',
    offer: {
      id: 'offer-bookstore-20',
      eventId: 'evt-design-sprint',
      title: 'Tech Books & Notebooks',
      description: 'Show this coupon at the billing counter for 20% off.',
      partnerName: 'Campus Bookstore',
      discountText: '20% off order',
      validUntil: isoFromNow(14 * DAY_MS),
    },
  },
  {
    id: 'coupon-snackbar-3',
    code: 'RALLY-SNACK-9031',
    status: 'redeemed',
    issuedAt: isoFromNow(-12 * DAY_MS),
    redeemedAt: isoFromNow(-4 * DAY_MS),
    eventTitle: 'Inter-College Quiz',
    offer: {
      id: 'offer-snackbar-drink',
      eventId: 'evt-intercollege-quiz',
      title: 'Free Cold Brew',
      description: 'Redeemable once at the Block B snack counter.',
      partnerName: 'Block B Snack Bar',
      discountText: '1 free drink',
      validUntil: isoFromNow(10 * DAY_MS),
    },
  },
  {
    id: 'coupon-printshop-4',
    code: 'RALLY-PRINT-1104',
    status: 'issued',
    issuedAt: isoFromNow(-40 * DAY_MS),
    redeemedAt: null,
    eventTitle: 'Campus AI Build Night',
    offer: {
      id: 'offer-printshop-50',
      eventId: 'evt-ai-study-jam',
      title: 'Free Project Printing',
      description: 'Covers up to 25 color pages at the student print desk.',
      partnerName: 'Student Print Hub',
      discountText: 'Up to 25 pages free',
      validUntil: isoFromNow(-3 * DAY_MS),
    },
  },
];

/**
 * Mock implementation helper returning sample coupons with a short delay
 * so loading states can be previewed during UI work.
 */
export async function mockListMyCoupons(): Promise<Coupon[]> {
  await new Promise((resolve) => setTimeout(resolve, 250));
  return MOCK_COUPONS;
}
