import { Response } from 'express';
import { storage } from '../services/storage.js';
import { AuthenticatedRequest } from '../middleware/auth.js';

export async function getAuditHistory(req: AuthenticatedRequest, res: Response): Promise<void> {
  const orgId = req.organizationId!;
  const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 50;
  const entityType = req.query.entityType as string | undefined;

  const logs = await storage.findAuditLogs(orgId, limit, entityType);

  res.json({
    success: true,
    data: logs,
  });
}
