import { Router } from 'express';
import statistiqueController from '../controllers/statistiqueController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { roleMiddleware } from '../middlewares/roleMiddleware.js';

const router = Router();

router.use(authMiddleware, roleMiddleware('client'));

router.get('/secteurs', statistiqueController.getStatsBySecteur);

export default router;
