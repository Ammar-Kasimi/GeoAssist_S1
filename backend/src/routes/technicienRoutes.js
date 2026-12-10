import { Router } from 'express';
import technicienController from '../controllers/technicienController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { roleMiddleware } from '../middlewares/roleMiddleware.js';
import { validate } from '../middlewares/validateMiddleware.js';
import {
  updateDisponibiliteSchema,
  updatePositionSchema,
} from '../validations/technicienValidation.js';

const router = Router();

router.use(authMiddleware, roleMiddleware('technicien'));

router.patch(
  '/me/disponibilite',
  validate(updateDisponibiliteSchema),
  technicienController.updateDisponibilite
);
router.patch(
  '/me/position',
  validate(updatePositionSchema),
  technicienController.updatePosition
);

export default router;
