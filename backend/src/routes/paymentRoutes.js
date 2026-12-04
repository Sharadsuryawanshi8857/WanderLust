import { Router } from 'express';
import {
  createCheckoutSession,
  getPaymentConfig,
  verifyCheckoutSession,
} from '../controllers/paymentController.js';
import { protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validateRequest.js';
import {
  createCheckoutSessionValidator,
  verifyCheckoutSessionValidator,
} from '../validators/paymentValidators.js';

const router = Router();

router.get('/config', getPaymentConfig);
router.post(
  '/create-checkout-session',
  protect,
  createCheckoutSessionValidator,
  validateRequest,
  createCheckoutSession
);
router.post(
  '/verify-session',
  protect,
  verifyCheckoutSessionValidator,
  validateRequest,
  verifyCheckoutSession
);

export default router;
