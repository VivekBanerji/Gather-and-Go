import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { test } from 'node:test';
import Enquiry from '../models/Enquiry.js';

test('new enquiries start unread', () => {
  const enquiry = new Enquiry({ name: 'Guest', phone: '1234567890' });
  assert.equal(enquiry.isRead, false);
});

test('stay enquiries retain the stay reference', () => {
  const stayId = new mongoose.Types.ObjectId();
  const enquiry = new Enquiry({ name: 'Guest', phone: '1234567890', stay: stayId });
  assert.equal(enquiry.stay.toString(), stayId.toString());
});
