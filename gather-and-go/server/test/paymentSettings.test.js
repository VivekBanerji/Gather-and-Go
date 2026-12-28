import assert from 'node:assert/strict';
import { test } from 'node:test';
import Booking from '../models/Booking.js';
import PaymentSettings from '../models/PaymentSettings.js';

test('new payment settings start empty', () => {
  const settings = new PaymentSettings();
  assert.equal(settings.qrImage, '');
  assert.equal(settings.paymentPhone, '');
});

test('bookings default to offline payment unless QR is selected', () => {
  const offline = new Booking();
  const qr = new Booking({ paymentMethod: 'qr' });
  assert.equal(offline.paymentMethod, 'offline');
  assert.equal(qr.paymentMethod, 'qr');
});
