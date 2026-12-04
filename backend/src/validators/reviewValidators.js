import { body, param } from 'express-validator';

export const propertyReviewsParamValidator = [
  param('propertyId').isMongoId().withMessage('Invalid property ID'),
];

export const reviewIdValidator = [
  param('id').isMongoId().withMessage('Invalid review ID'),
];

export const createReviewValidator = [
  body('propertyId').isMongoId().withMessage('Invalid property ID'),
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be a whole number between 1 and 5'),
  body('comment')
    .trim()
    .isLength({ min: 5, max: 1000 })
    .withMessage('Comment must be between 5 and 1000 characters'),
];

export const updateReviewValidator = [
  ...reviewIdValidator,
  body('rating')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  body('comment')
    .optional()
    .trim()
    .isLength({ min: 5, max: 1000 })
    .withMessage('Comment must be between 5 and 1000 characters'),
];
