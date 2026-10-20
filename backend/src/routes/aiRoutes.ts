import { Router } from 'express';
import {
  chat,
  getConversation,
  clearConversation,
  getPendingProposals,
  reviewProposal,
  getSummary,
} from '../controllers/aiController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);

router.post('/chat', chat);
router.get('/conversation', getConversation);
router.delete('/conversation', clearConversation);
router.get('/proposals', getPendingProposals);
router.post('/proposals/:id/review', reviewProposal);
router.get('/summary', getSummary);

export default router;
