import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateBookingAmounts } from '../utils/bookingAmounts.js';

test('one-third reservation calculates the rounded deposit without treating it as paid', () => {
  assert.deepEqual(calculateBookingAmounts({
    totalAmount: 1000, paidAmount: 0, bookingType: 'reservation_1_3',
  }), {
    depositAmount: 333.33,
    balanceAmount: 1000,
    paymentStatus: 'pending',
  });
});

test('confirmed reservation deposit leaves the remaining two-thirds as balance', () => {
  assert.deepEqual(calculateBookingAmounts({
    totalAmount: 1000, paidAmount: 333.33, bookingType: 'reservation_1_3',
  }), {
    depositAmount: 333.33,
    balanceAmount: 666.67,
    paymentStatus: 'partial',
  });
});

test('full payment option requests the total amount as its deposit', () => {
  assert.deepEqual(calculateBookingAmounts({
    totalAmount: 1250.5, paidAmount: 1250.5, bookingType: 'full',
  }), {
    depositAmount: 1250.5,
    balanceAmount: 0,
    paymentStatus: 'paid',
  });
});
