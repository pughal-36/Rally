import assert from 'node:assert/strict';
import test from 'node:test';

import type { Coupon } from '../src/api/types';
import { getCouponStatus } from '../src/features/coupons/couponUtils';

function makeCoupon(
  status: Coupon['status'],
  validUntil: string
): Coupon {
  return {
    id: 'coupon-1',
    code: 'RALLY-TEST123',
    status,
    issuedAt: '2026-12-01T10:00:00.000Z',
    redeemedAt: status === 'redeemed' ? '2026-12-02T10:00:00.000Z' : null,
    offer: {
      id: 'offer-1',
      eventId: 'event-1',
      title: 'Coffee',
      description: 'One coffee.',
      partnerName: 'Campus Cafe',
      discountText: 'Free coffee',
      validUntil,
    },
    eventTitle: 'Campus event',
  };
}

test('issued coupons become expired when the offer validity has passed', () => {
  const coupon = makeCoupon('issued', '2026-12-20T10:00:00.000Z');

  assert.equal(
    getCouponStatus(coupon, Date.parse('2026-12-22T10:00:00.000Z')),
    'expired'
  );
});

test('unexpired and redeemed coupons keep their API status', () => {
  const issued = makeCoupon('issued', '2027-01-20T10:00:00.000Z');
  const redeemed = makeCoupon('redeemed', '2027-01-20T10:00:00.000Z');

  assert.equal(
    getCouponStatus(issued, Date.parse('2026-12-22T10:00:00.000Z')),
    'issued'
  );
  assert.equal(
    getCouponStatus(redeemed, Date.parse('2026-12-22T10:00:00.000Z')),
    'redeemed'
  );
});
