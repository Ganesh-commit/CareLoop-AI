import { Router } from 'express';
import { getAuditHistory } from '../controllers/auditController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);

router.get('/', getAuditHistory);

export default router;
