import { Router } from 'express';
import {
  cancelBooking,
  createBooking,
  getHostBookings,
  getMyBookings,
  getPropertyAvailability,
  updateHostBookingStatus,
} from '../controllers/bookingController.js';
import { authorize, protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validateRequest.js';
import {
  availabilityValidator,
  bookingIdValidator,
  createBookingValidator,
  updateBookingStatusValidator,
} from '../validators/bookingValidators.js';

const router = Router();

router.get(
  '/availability/:propertyId',
  availabilityValidator,
  validateRequest,
  getPropertyAvailability
);

router.get('/me', protect, getMyBookings);
router.get('/host', protect, authorize('host'), getHostBookings);

router.post('/', protect, createBookingValidator, validateRequest, createBooking);
router.patch(
  '/:id/cancel',
  protect,
  bookingIdValidator,
  validateRequest,
  cancelBooking
);
router.patch(
  '/:id/status',
  protect,
  authorize('host'),
  updateBookingStatusValidator,
  validateRequest,
  updateHostBookingStatus
);

export default router;
