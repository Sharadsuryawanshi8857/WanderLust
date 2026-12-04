import { ApiError } from './ApiError.js';

const CLEANING_FEE = 35;
const SERVICE_FEE_RATE = 0.08;

/**
 * Normalizes a date input to UTC midnight for consistent day-count math.
 */
export function parseUtcDate(value) {
  const raw = typeof value === 'string' ? value.slice(0, 10) : value;
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) {
    throw new ApiError(400, 'Invalid date provided.');
  }
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())
  );
}

/**
 * Calculates nights and authoritative server-side pricing for a stay.
 */
export function calculateBookingPricing({ pricePerNight, checkIn, checkOut }) {
  const start = parseUtcDate(checkIn);
  const end = parseUtcDate(checkOut);

  const now = new Date();
  const todayUtc = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  );

  if (start < todayUtc) {
    throw new ApiError(400, 'Check-in date cannot be in the past.');
  }

  const diffMs = end.getTime() - start.getTime();
  const nights = Math.round(diffMs / (1000 * 60 * 60 * 24));

  if (nights < 1) {
    throw new ApiError(400, 'Check-out date must be at least 1 night after check-in.');
  }

  const nightlyRate = Number(pricePerNight);
  const subtotal = nights * nightlyRate;
  const cleaningFee = CLEANING_FEE;
  const serviceFee = Math.round(subtotal * SERVICE_FEE_RATE);
  const totalPrice = subtotal + cleaningFee + serviceFee;

  return {
    checkInDate: start,
    checkOutDate: end,
    nights,
    nightlyRate,
    subtotal,
    cleaningFee,
    serviceFee,
    totalPrice,
  };
}
