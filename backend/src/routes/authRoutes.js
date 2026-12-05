import { Router } from 'express';
import {
  changePassword,
  getMe,
  login,
  logout,
  register,
  updateMe,
} from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimiters.js';
import { validateRequest } from '../middleware/validateRequest.js';
import {
  changePasswordValidator,
  loginValidator,
  registerValidator,
  updateProfileValidator,
} from '../validators/authValidators.js';

const router = Router();

router.post('/register', authLimiter, registerValidator, validateRequest, register);
router.post('/login', authLimiter, loginValidator, validateRequest, login);
router.post('/logout', logout);

router.get('/me', protect, getMe);
router.patch('/me', protect, updateProfileValidator, validateRequest, updateMe);
router.patch(
  '/password',
  protect,
  changePasswordValidator,
  validateRequest,
  changePassword
);

export default router;
