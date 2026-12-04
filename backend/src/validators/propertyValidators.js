import { body, param, query } from 'express-validator';
import { PROPERTY_CATEGORIES } from '../models/index.js';

export const listPropertiesValidator = [
  query('category')
    .optional()
    .isIn(['All', ...PROPERTY_CATEGORIES])
    .withMessage('Invalid property category'),
  query('minPrice')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('minPrice must be a non-negative number'),
  query('maxPrice')
    .optional()
    .isFloat({ min: 1 })
    .withMessage('maxPrice must be a positive number'),
  query('guests')
    .optional()
    .isInt({ min: 1, max: 30 })
    .withMessage('guests must be between 1 and 30'),
  query('sort')
    .optional()
    .isIn(['featured', 'newest', 'price-asc', 'price-desc', 'rating'])
    .withMessage('Invalid sort option'),
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('page must be at least 1'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('limit must be between 1 and 50'),
];

export const propertyIdValidator = [
  param('id').isMongoId().withMessage('Invalid property ID'),
];

export const createPropertyValidator = [
  body('title')
    .trim()
    .isLength({ min: 4, max: 120 })
    .withMessage('Title must be between 4 and 120 characters'),
  body('description')
    .trim()
    .isLength({ min: 20, max: 3000 })
    .withMessage('Description must be between 20 and 3000 characters'),
  body('category')
    .isIn(PROPERTY_CATEGORIES)
    .withMessage(`Category must be one of: ${PROPERTY_CATEGORIES.join(', ')}`),
  body('location')
    .trim()
    .notEmpty()
    .withMessage('Location is required'),
  body('pricePerNight')
    .isFloat({ min: 1 })
    .withMessage('Price per night must be at least 1'),
  body('maxGuests')
    .isInt({ min: 1, max: 30 })
    .withMessage('Max guests must be between 1 and 30'),
  body('bedrooms')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Bedrooms must be at least 1'),
  body('beds')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Beds must be at least 1'),
  body('bathrooms')
    .optional()
    .isFloat({ min: 1 })
    .withMessage('Bathrooms must be at least 1'),
];

export const updatePropertyValidator = [
  ...propertyIdValidator,
  body('title')
    .optional()
    .trim()
    .isLength({ min: 4, max: 120 })
    .withMessage('Title must be between 4 and 120 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ min: 20, max: 3000 })
    .withMessage('Description must be between 20 and 3000 characters'),
  body('category')
    .optional()
    .isIn(PROPERTY_CATEGORIES)
    .withMessage(`Category must be one of: ${PROPERTY_CATEGORIES.join(', ')}`),
  body('pricePerNight')
    .optional()
    .isFloat({ min: 1 })
    .withMessage('Price per night must be at least 1'),
  body('maxGuests')
    .optional()
    .isInt({ min: 1, max: 30 })
    .withMessage('Max guests must be between 1 and 30'),
];
