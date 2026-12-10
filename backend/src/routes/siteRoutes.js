import { Router } from 'express';
import siteController from '../controllers/siteController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { roleMiddleware } from '../middlewares/roleMiddleware.js';
import { validate } from '../middlewares/validateMiddleware.js';
import { createSiteSchema, updateSiteSchema } from '../validations/siteValidation.js';

const router = Router();

router.use(authMiddleware, roleMiddleware('client'));

router.get('/', siteController.getMySites);
router.post('/', validate(createSiteSchema), siteController.createSite);
router.patch('/:id', validate(updateSiteSchema), siteController.updateSite);

export default router;
