import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.js';
import { AIChatMessageSchema, ReviewProposalSchema } from '../validators/schemas.js';
import { processAIChat } from '../ai/agent.js';
import { executeProposal } from '../ai/proposalExecutor.js';
import { generateDailySummary } from '../ai/dailySummary.js';
import { storage } from '../services/storage.js';

export async function chat(req: AuthenticatedRequest, res: Response): Promise<void> {
  const orgId = req.organizationId!;
  const user = req.user!;
  const { message } = AIChatMessageSchema.parse(req.body);

  const response = await processAIChat(message, {
    organizationId: orgId,
    userId: user.id,
    userName: user.name,
    userRole: user.role,
  });

  res.json({
    success: true,
    data: response,
  });
}

export async function getConversation(req: AuthenticatedRequest, res: Response): Promise<void> {
  const orgId = req.organizationId!;
  const user = req.user!;

  const messages = await storage.getConversation(user.id, orgId);

  res.json({
    success: true,
    data: messages,
  });
}

export async function clearConversation(req: AuthenticatedRequest, res: Response): Promise<void> {
  const orgId = req.organizationId!;
  const user = req.user!;

  await storage.clearConversation(user.id, orgId);

  res.json({
    success: true,
    message: 'Conversation history cleared.',
  });
}

export async function getPendingProposals(req: AuthenticatedRequest, res: Response): Promise<void> {
  const orgId = req.organizationId!;
  const proposals = await storage.findPendingProposals(orgId);

  res.json({
    success: true,
    data: proposals,
  });
}

export async function reviewProposal(req: AuthenticatedRequest, res: Response): Promise<void> {
  const orgId = req.organizationId!;
  const user = req.user!;
  const proposalId = req.params.id as string;
  const { action } = ReviewProposalSchema.parse(req.body);

  const result = await executeProposal(proposalId, action, user, orgId);

  res.json({
    success: true,
    data: result,
  });
}

export async function getSummary(req: AuthenticatedRequest, res: Response): Promise<void> {
  const orgId = req.organizationId!;
  const summary = await generateDailySummary(orgId);

  res.json({
    success: true,
    data: summary,
  });
}
