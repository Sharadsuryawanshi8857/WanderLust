import { Router } from 'express';
import {
  createReview,
  deleteReview,
  getMyReviews,
  getPropertyReviews,
  getReviewEligibility,
  updateReview,
} from '../controllers/reviewController.js';
import { protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validateRequest.js';
import {
  createReviewValidator,
  propertyReviewsParamValidator,
  reviewIdValidator,
  updateReviewValidator,
} from '../validators/reviewValidators.js';

const router = Router();

router.get('/me', protect, getMyReviews);
router.get(
  '/property/:propertyId',
  propertyReviewsParamValidator,
  validateRequest,
  getPropertyReviews
);
router.get(
  '/property/:propertyId/eligibility',
  protect,
  propertyReviewsParamValidator,
  validateRequest,
  getReviewEligibility
);

router.post('/', protect, createReviewValidator, validateRequest, createReview);
router.patch('/:id', protect, updateReviewValidator, validateRequest, updateReview);
router.delete('/:id', protect, reviewIdValidator, validateRequest, deleteReview);

export default router;
