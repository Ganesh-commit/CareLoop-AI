import { storage } from '../services/storage.js';
import { CreateHandoffSchema, AcknowledgeHandoffSchema } from '../validators/schemas.js';
export async function getHandoffs(req, res) {
    const orgId = req.organizationId;
    const status = req.query.status;
    const handoffs = await storage.findHandoffs(orgId, status);
    res.json({
        success: true,
        data: handoffs,
    });
}
export async function getHandoffById(req, res) {
    const orgId = req.organizationId;
    const handoffId = req.params.id;
    const handoff = await storage.findHandoffById(handoffId, orgId);
    if (!handoff) {
        res.status(404).json({ success: false, error: 'Handoff report not found in this organization.' });
        return;
    }
    res.json({
        success: true,
        data: handoff,
    });
}
export async function createHandoff(req, res) {
    const orgId = req.organizationId;
    const user = req.user;
    const data = CreateHandoffSchema.parse(req.body);
    const recipientUser = await storage.findUserById(data.toCaregiverId);
    if (!recipientUser || recipientUser.organizationId !== orgId) {
        res.status(400).json({ success: false, error: 'Receiving caregiver must belong to your organization.' });
        return;
    }
    const handoff = await storage.createHandoff({
        organizationId: orgId,
        fromCaregiverId: user.id,
        fromCaregiverName: user.name,
        toCaregiverId: recipientUser.id,
        toCaregiverName: recipientUser.name,
        shiftStart: data.shiftStart,
        shiftEnd: data.shiftEnd,
        status: 'pending_acknowledgement',
        summary: data.summary,
        observations: data.observations,
        outstandingTasks: data.outstandingTasks,
    });
    // Log audit event
    await storage.logEvent({
        organizationId: orgId,
        userId: user.id,
        userName: user.name,
        action: 'handoff_created',
        entityType: 'handoff',
        entityId: handoff.id,
        summary: `Created shift handoff to ${recipientUser.name}`,
        metadata: {
            shiftStart: handoff.shiftStart,
            shiftEnd: handoff.shiftEnd,
            tasksCount: handoff.outstandingTasks.length,
        },
    });
    // Notify receiving caregiver
    await storage.createNotification({
        organizationId: orgId,
        userId: recipientUser.id,
        type: 'handoff_created',
        title: `Shift Handoff from ${user.name}`,
        message: `${user.name} submitted handoff notes. Please review non-clinical observations and acknowledge.`,
        isRead: false,
        entityId: handoff.id,
        entityType: 'handoff',
        linkUrl: `/handoffs?id=${handoff.id}`,
    });
    res.status(201).json({
        success: true,
        data: handoff,
    });
}
export async function acknowledgeHandoff(req, res) {
    const orgId = req.organizationId;
    const user = req.user;
    const handoffId = req.params.id;
    const { acknowledgementNotes } = AcknowledgeHandoffSchema.parse(req.body);
    const existing = await storage.findHandoffById(handoffId, orgId);
    if (!existing) {
        res.status(404).json({ success: false, error: 'Handoff not found in this organization.' });
        return;
    }
    if (existing.status === 'acknowledged') {
        res.status(400).json({ success: false, error: 'This handoff has already been acknowledged.' });
        return;
    }
    // Only the assigned recipient caregiver, coordinator, or admin can acknowledge
    if (user.role === 'caregiver' && user.id !== existing.toCaregiverId) {
        res.status(403).json({
            success: false,
            error: `Only ${existing.toCaregiverName} or a Care Coordinator can acknowledge this handoff.`,
        });
        return;
    }
    const updated = await storage.acknowledgeHandoff(handoffId, orgId, acknowledgementNotes);
    if (!updated) {
        res.status(500).json({ success: false, error: 'Failed to acknowledge handoff.' });
        return;
    }
    await storage.logEvent({
        organizationId: orgId,
        userId: user.id,
        userName: user.name,
        action: 'handoff_acknowledged',
        entityType: 'handoff',
        entityId: handoffId,
        summary: `Acknowledged shift handoff from ${existing.fromCaregiverName}`,
        metadata: { acknowledgementNotes },
    });
    // Notify creator that handoff was acknowledged
    await storage.createNotification({
        organizationId: orgId,
        userId: existing.fromCaregiverId,
        type: 'handoff_acknowledged',
        title: 'Handoff Acknowledged',
        message: `${user.name} reviewed and acknowledged your shift notes.`,
        isRead: false,
        entityId: handoffId,
        entityType: 'handoff',
    });
    res.json({
        success: true,
        data: updated,
    });
}
