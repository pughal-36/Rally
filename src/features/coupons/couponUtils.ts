import type { Coupon } from '../../api/types';

export type CouponStatus = Coupon['status'];
export type CouponTab = 'active' | 'used' | 'expired';

export function getCouponStatus(
  coupon: Coupon,
  now: number = Date.now()
): CouponStatus {
  if (
    coupon.status === 'issued' &&
    Date.parse(coupon.offer.validUntil) <= now
  ) {
    return 'expired';
  }
  return coupon.status;
}

export function getEffectiveCouponStatus(
  coupon: Coupon,
  now: number = Date.now()
): CouponTab {
  const status = getCouponStatus(coupon, now);
  if (status === 'redeemed') return 'used';
  return status === 'expired' ? 'expired' : 'active';
}

export function formatShortDate(isoString: string): string | null {
  const timestamp = Date.parse(isoString);
  if (!Number.isFinite(timestamp)) return null;
  return new Date(timestamp).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatCouponDate(isoString: string): string {
  return formatShortDate(isoString) ?? 'Date unavailable';
}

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
