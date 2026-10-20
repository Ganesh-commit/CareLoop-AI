import { Router } from 'express';
import { getTeamMembers } from '../controllers/teamController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);

router.get('/', getTeamMembers);

export default router;
