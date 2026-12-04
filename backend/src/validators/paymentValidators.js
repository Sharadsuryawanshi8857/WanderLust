import { body } from 'express-validator';

export const createCheckoutSessionValidator = [
  body('bookingId').isMongoId().withMessage('Valid booking ID is required'),
];

export const verifyCheckoutSessionValidator = [
  body('sessionId')
    .trim()
    .notEmpty()
    .withMessage('Stripe Checkout session ID is required'),
];
