import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateBookingPricing, parseUtcDate } from '../src/utils/bookingPricing.js';

test('parseUtcDate normalizes ISO strings to UTC midnight', () => {
  const date = parseUtcDate('2027-05-10T18:30:00.000Z');
  assert.equal(date.toISOString(), '2027-05-10T00:00:00.000Z');
});

test('calculateBookingPricing computes exact nights, fees, and total', () => {
  const result = calculateBookingPricing({
    pricePerNight: 250,
    checkIn: '2027-06-01',
    checkOut: '2027-06-05',
  });

  assert.equal(result.nights, 4);
  assert.equal(result.nightlyRate, 250);
  assert.equal(result.subtotal, 1000);
  assert.equal(result.cleaningFee, 35);
  assert.equal(result.serviceFee, 80);
  assert.equal(result.totalPrice, 1115);
});

test('calculateBookingPricing rejects past check-in dates', () => {
  assert.throws(
    () =>
      calculateBookingPricing({
        pricePerNight: 120,
        checkIn: '2020-01-01',
        checkOut: '2020-01-03',
      }),
    (err) => err.statusCode === 400 && /past/i.test(err.message)
  );
});

test('calculateBookingPricing rejects check-out on or before check-in', () => {
  assert.throws(
    () =>
      calculateBookingPricing({
        pricePerNight: 120,
        checkIn: '2027-08-10',
        checkOut: '2027-08-10',
      }),
    (err) => err.statusCode === 400
  );
});
