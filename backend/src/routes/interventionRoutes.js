import { Router } from 'express';
import interventionController from '../controllers/InterventionController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { roleMiddleware } from '../middlewares/roleMiddleware.js';
import { validate } from '../middlewares/validateMiddleware.js';
import {
  createInterventionSchema,
  updateStatutSchema,
  addNoteSchema,
  claimInterventionSchema,
} from '../validations/interventionValidation.js';

const router = Router();

router.use(authMiddleware);

router.get('/', interventionController.showInterventions);
router.post(
  '/',
  roleMiddleware('client'),
  validate(createInterventionSchema),
  interventionController.createIntervention
);
router.get(
  '/proches',
  roleMiddleware('technicien'),
  interventionController.getNearbyInterventions
);
router.get('/:id', interventionController.getInterventionById);
router.patch(
  '/:id/prise-en-charge',
  roleMiddleware('technicien'),
  validate(claimInterventionSchema),
  interventionController.claimIntervention
);
router.patch(
  '/:id/statut',
  roleMiddleware('technicien'),
  validate(updateStatutSchema),
  interventionController.updateStatut
);
router.post(
  '/:id/notes',
  validate(addNoteSchema),
  interventionController.addNote
);

export default router;
