import { param } from 'express-validator';

export const wishlistPropertyValidator = [
  param('propertyId').isMongoId().withMessage('Invalid property ID'),
];
