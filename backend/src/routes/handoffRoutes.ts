import { Router } from 'express';
import { getHandoffs, getHandoffById, createHandoff, acknowledgeHandoff } from '../controllers/handoffController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);

router.get('/', getHandoffs);
router.get('/:id', getHandoffById);
router.post('/', createHandoff);
router.post('/:id/acknowledge', acknowledgeHandoff);

export default router;
