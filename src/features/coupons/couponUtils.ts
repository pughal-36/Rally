import type { Coupon } from '../../api/types';

export type CouponStatus = Coupon['status'];

export function getCouponStatus(coupon: Coupon, now = Date.now()): CouponStatus {
  if (
    coupon.status === 'issued' &&
    Date.parse(coupon.offer.validUntil) <= now
  ) {
    return 'expired';
  }
  return coupon.status;
}

export function formatCouponDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Date unavailable';
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
