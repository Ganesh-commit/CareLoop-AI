import { storage } from '../services/storage.js';
export async function executeProposal(proposalId, action, user, organizationId) {
    const proposal = await storage.findProposalById(proposalId, organizationId);
    if (!proposal) {
        throw new Error('Action proposal not found in this organization.');
    }
    if (proposal.status !== 'pending') {
        throw new Error(`Proposal has already been ${proposal.status}.`);
    }
    if (action === 'reject') {
        const updated = await storage.updateProposalStatus(proposalId, organizationId, 'rejected', undefined, user.id);
        await storage.logEvent({
            organizationId,
            userId: user.id,
            userName: user.name,
            action: 'ai_proposal_rejected',
            entityType: 'ai_proposal',
            entityId: proposalId,
            summary: `Rejected AI action proposal "${proposal.title}"`,
        });
        return { proposal: updated };
    }
    // ============ ACTION: APPROVE & EXECUTE ============
    let executedResult;
    if (proposal.type === 'create_task') {
        const p = proposal.payload;
        const task = await storage.createTask({
            organizationId,
            title: p.title,
            description: p.description || '',
            category: p.category,
            priority: p.priority || 'medium',
            status: 'pending',
            dueTime: new Date(p.dueTime),
            estimatedMinutes: p.estimatedMinutes || 30,
            assignedCaregiverId: p.assignedCaregiverId,
            assignedCaregiverName: p.assignedCaregiverName,
            createdById: user.id,
            createdByName: `${user.name} (via AI Agent Confirmation)`,
            tags: ['ai-proposed'],
        });
        executedResult = { task };
        // Log audit event
        await storage.logEvent({
            organizationId,
            userId: user.id,
            userName: user.name,
            action: 'task_created',
            entityType: 'task',
            entityId: task.id,
            summary: `Created task "${task.title}" after confirming AI Proposal`,
            metadata: { proposalId: proposal.id },
        });
        // Notify assignee
        if (task.assignedCaregiverId && task.assignedCaregiverId !== user.id) {
            await storage.createNotification({
                organizationId,
                userId: task.assignedCaregiverId,
                type: 'task_assigned',
                title: 'New Task Assigned to You',
                message: `${user.name} approved AI task proposal: "${task.title}"`,
                isRead: false,
                entityId: task.id,
                entityType: 'task',
                linkUrl: `/tasks?id=${task.id}`,
            });
        }
    }
    else if (proposal.type === 'reassign_task') {
        const p = proposal.payload;
        const task = await storage.findTaskById(p.taskId, organizationId);
        if (!task) {
            throw new Error(`Target task ${p.taskId} not found.`);
        }
        const updatedTask = await storage.updateTask(task.id, organizationId, {
            assignedCaregiverId: p.assignedCaregiverId,
            assignedCaregiverName: p.assignedCaregiverName,
        });
        executedResult = { updatedTask };
        await storage.logEvent({
            organizationId,
            userId: user.id,
            userName: user.name,
            action: 'task_reassigned',
            entityType: 'task',
            entityId: task.id,
            summary: `Reassigned "${task.title}" to ${p.assignedCaregiverName} after confirming AI Proposal`,
            metadata: { proposalId: proposal.id, previousAssignee: task.assignedCaregiverName },
        });
        if (p.assignedCaregiverId && p.assignedCaregiverId !== user.id) {
            await storage.createNotification({
                organizationId,
                userId: p.assignedCaregiverId,
                type: 'task_assigned',
                title: 'Task Assigned to You',
                message: `Task "${task.title}" was reassigned to you following AI care workload balancing.`,
                isRead: false,
                entityId: task.id,
                entityType: 'task',
                linkUrl: `/tasks?id=${task.id}`,
            });
        }
    }
    else {
        throw new Error(`Unsupported proposal type: ${proposal.type}`);
    }
    const updatedProposal = await storage.updateProposalStatus(proposalId, organizationId, 'executed', executedResult, user.id);
    return {
        proposal: updatedProposal,
        executedResult,
    };
}
