import { Router } from 'express';
import {
  createProperty,
  deleteProperty,
  getHostProperties,
  getProperties,
  getPropertyById,
  updateProperty,
} from '../controllers/propertyController.js';
import { authorize, protect } from '../middleware/auth.js';
import { uploadPropertyImages } from '../middleware/upload.js';
import { validateRequest } from '../middleware/validateRequest.js';
import {
  createPropertyValidator,
  listPropertiesValidator,
  propertyIdValidator,
  updatePropertyValidator,
} from '../validators/propertyValidators.js';

const router = Router();

router.get('/', listPropertiesValidator, validateRequest, getProperties);
router.get('/host/mine', protect, authorize('host'), getHostProperties);
router.get('/:id', propertyIdValidator, validateRequest, getPropertyById);

router.post(
  '/',
  protect,
  authorize('host'),
  uploadPropertyImages.array('images', 6),
  createPropertyValidator,
  validateRequest,
  createProperty
);

router.patch(
  '/:id',
  protect,
  authorize('host'),
  uploadPropertyImages.array('images', 6),
  updatePropertyValidator,
  validateRequest,
  updateProperty
);

router.delete(
  '/:id',
  protect,
  authorize('host'),
  propertyIdValidator,
  validateRequest,
  deleteProperty
);

export default router;
