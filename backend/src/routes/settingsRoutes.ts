import { Router } from 'express';
import { getSettings, updateOrganization } from '../controllers/settingsController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);

router.get('/', getSettings);
router.put('/organization', updateOrganization);

export default router;
