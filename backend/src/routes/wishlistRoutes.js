import { Router } from 'express';
import {
  addToWishlist,
  getWishlist,
  removeFromWishlist,
} from '../controllers/wishlistController.js';
import { protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { wishlistPropertyValidator } from '../validators/wishlistValidators.js';

const router = Router();

router.use(protect);

router.get('/', getWishlist);
router.post('/:propertyId', wishlistPropertyValidator, validateRequest, addToWishlist);
router.delete(
  '/:propertyId',
  wishlistPropertyValidator,
  validateRequest,
  removeFromWishlist
);

export default router;
