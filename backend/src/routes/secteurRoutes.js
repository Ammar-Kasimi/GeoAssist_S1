import { Router } from 'express';
import secteurController from '../controllers/secteurController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { roleMiddleware } from '../middlewares/roleMiddleware.js';

const router = Router();

router.get('/', authMiddleware, roleMiddleware('client'), secteurController.getSecteurs);

export default router;
