import { storage } from '../services/storage.js';
export async function getAuditHistory(req, res) {
    const orgId = req.organizationId;
    const limit = req.query.limit ? parseInt(req.query.limit, 10) : 50;
    const entityType = req.query.entityType;
    const logs = await storage.findAuditLogs(orgId, limit, entityType);
    res.json({
        success: true,
        data: logs,
    });
}
