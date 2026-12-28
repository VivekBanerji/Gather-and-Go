import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { test } from 'node:test';
import Trip from '../models/Trip.js';

const makeTrip = (fields = {}) => new Trip({
  title: 'Highland journey',
  destination: new mongoose.Types.ObjectId(),
  ...fields,
});

test('coming soon trips validate without dates', async () => {
  const trip = makeTrip({ dateStatus: 'coming_soon' });
  await trip.validate();
  assert.equal(trip.startDate, undefined);
  assert.equal(trip.endDate, undefined);
});

test('fixed schedules require both dates and valid ordering', async () => {
  const missingDates = makeTrip({ dateStatus: 'fixed', startDate: '2027-01-12' });
  const missingError = await missingDates.validate().then(() => null, (error) => error);
  assert.ok(missingError.errors.endDate);

  const reversedDates = makeTrip({
    dateStatus: 'fixed',
    startDate: '2027-01-13',
    endDate: '2027-01-12',
  });
  const orderError = await reversedDates.validate().then(() => null, (error) => error);
  assert.ok(orderError.errors.endDate);
});

test('expected schedules preserve their optional label and clear fixed dates', async () => {
  const trip = makeTrip({
    dateStatus: 'expected',
    startDate: '2027-01-12',
    endDate: '2027-01-15',
    expectedDateLabel: 'Mid January 2027',
  });
  await trip.validate();
  assert.equal(trip.expectedDateLabel, 'Mid January 2027');
  assert.equal(trip.startDate, undefined);
  assert.equal(trip.endDate, undefined);
});
