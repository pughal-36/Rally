import type { Coupon } from '../../api/types';

export type CouponTab = 'active' | 'used' | 'expired';

/**
 * Determines the effective tab/status of a coupon.
 * Per `specs/member3-coupons.md`, a coupon is considered expired if
 * `offer.validUntil` is in the past even when `status` is still `issued`.
 */
export function getEffectiveCouponStatus(
  coupon: Coupon,
  now: number = Date.now()
): CouponTab {
  if (coupon.status === 'redeemed') {
    return 'used';
  }
  if (coupon.status === 'expired') {
    return 'expired';
  }

  const validUntilMs = Date.parse(coupon.offer.validUntil);
  if (Number.isFinite(validUntilMs) && validUntilMs <= now) {
    return 'expired';
  }
  return 'active';
}

/**
 * Formats an ISO timestamp as a short readable date (e.g. "Dec 31, 2026").
 */
export function formatShortDate(isoString: string): string | null {
  const timestamp = Date.parse(isoString);
  if (!Number.isFinite(timestamp)) {
    return null;
  }
  return new Date(timestamp).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Builds a concise validity or redemption label for a coupon card.
 */
export function formatCouponValidityLabel(
  coupon: Coupon,
  now: number = Date.now()
): string {
  const effectiveStatus = getEffectiveCouponStatus(coupon, now);

  if (effectiveStatus === 'used') {
    const usedDate = coupon.redeemedAt
      ? formatShortDate(coupon.redeemedAt)
      : null;
    return usedDate ? `Used on ${usedDate}` : 'Already used';
  }

  const expiryDate = formatShortDate(coupon.offer.validUntil);
  if (effectiveStatus === 'expired') {
    return expiryDate ? `Expired on ${expiryDate}` : 'Expired';
  }

  return expiryDate ? `Valid until ${expiryDate}` : 'Validity TBA';
}

/**
 * Maps `AppError.code` values from `specs/data-contract.md` to friendly messages.
 * Never exposes raw backend or exception strings to the user.
 */
export function getFriendlyCouponsErrorMessage(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : 'UNKNOWN';

  switch (code) {
    case 'NETWORK':
      return 'Unable to connect right now. Check your internet connection and try again.';
    case 'INVALID_CREDENTIALS':
      return 'Please sign in to view your coupons.';
    case 'EXPIRED':
      return 'Your session has expired. Please sign in again.';
    default:
      return 'We could not load your coupons right now. Please try again.';
  }
}
