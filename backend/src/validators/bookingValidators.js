import { body, param, query } from 'express-validator';

export const availabilityValidator = [
  param('propertyId').isMongoId().withMessage('Invalid property ID'),
  query('checkIn')
    .optional()
    .isISO8601()
    .withMessage('checkIn must be a valid ISO date'),
  query('checkOut')
    .optional()
    .isISO8601()
    .withMessage('checkOut must be a valid ISO date'),
];

export const createBookingValidator = [
  body('propertyId').isMongoId().withMessage('Invalid property ID'),
  body('checkIn').isISO8601().withMessage('Valid check-in date is required'),
  body('checkOut').isISO8601().withMessage('Valid check-out date is required'),
  body('guests')
    .isInt({ min: 1, max: 30 })
    .withMessage('Guests must be between 1 and 30'),
];

export const bookingIdValidator = [
  param('id').isMongoId().withMessage('Invalid booking ID'),
];

export const updateBookingStatusValidator = [
  ...bookingIdValidator,
  body('status')
    .isIn(['confirmed', 'completed', 'cancelled'])
    .withMessage('Status must be confirmed, completed, or cancelled'),
];
