import { storage } from '../services/storage.js';
import { CreateTaskSchema, UpdateTaskSchema, TaskFilterSchema } from '../validators/schemas.js';
export async function getTasks(req, res) {
    const orgId = req.organizationId;
    const parsed = TaskFilterSchema.parse(req.query);
    const tasks = await storage.findTasks({
        organizationId: orgId,
        status: parsed.status,
        priority: parsed.priority,
        category: parsed.category,
        assignedCaregiverId: parsed.assignedCaregiverId,
        search: parsed.search,
        dueBefore: parsed.dueBefore,
        dueAfter: parsed.dueAfter,
    });
    res.json({
        success: true,
        data: tasks,
    });
}
export async function getTaskById(req, res) {
    const orgId = req.organizationId;
    const taskId = req.params.id;
    const task = await storage.findTaskById(taskId, orgId);
    if (!task) {
        res.status(404).json({ success: false, error: 'Task not found in this organization.' });
        return;
    }
    res.json({
        success: true,
        data: task,
    });
}
export async function createTask(req, res) {
    const orgId = req.organizationId;
    const user = req.user;
    const data = CreateTaskSchema.parse(req.body);
    let assignedCaregiverName;
    if (data.assignedCaregiverId) {
        const cg = await storage.findUserById(data.assignedCaregiverId);
        if (cg && cg.organizationId === orgId) {
            assignedCaregiverName = cg.name;
        }
    }
    const task = await storage.createTask({
        organizationId: orgId,
        title: data.title,
        description: data.description,
        category: data.category,
        priority: data.priority,
        status: data.status,
        dueTime: data.dueTime,
        estimatedMinutes: data.estimatedMinutes,
        assignedCaregiverId: data.assignedCaregiverId || undefined,
        assignedCaregiverName,
        createdById: user.id,
        createdByName: user.name,
        tags: data.tags,
    });
    // Log audit event
    await storage.logEvent({
        organizationId: orgId,
        userId: user.id,
        userName: user.name,
        action: 'task_created',
        entityType: 'task',
        entityId: task.id,
        summary: `Created task "${task.title}" (${task.priority} priority, category: ${task.category})`,
        metadata: { priority: task.priority, assignedTo: assignedCaregiverName },
    });
    // If assigned to a caregiver who isn't the creator, trigger a notification
    if (task.assignedCaregiverId && task.assignedCaregiverId !== user.id) {
        await storage.createNotification({
            organizationId: orgId,
            userId: task.assignedCaregiverId,
            type: 'task_assigned',
            title: 'New Task Assigned to You',
            message: `${user.name} assigned you: "${task.title}"`,
            isRead: false,
            entityId: task.id,
            entityType: 'task',
            linkUrl: `/tasks?id=${task.id}`,
        });
    }
    res.status(201).json({
        success: true,
        data: task,
    });
}
export async function updateTask(req, res) {
    const orgId = req.organizationId;
    const user = req.user;
    const taskId = req.params.id;
    const existing = await storage.findTaskById(taskId, orgId);
    if (!existing) {
        res.status(404).json({ success: false, error: 'Task not found in this organization.' });
        return;
    }
    const updates = UpdateTaskSchema.parse(req.body);
    // Caregivers can only update status and completion notes unless coordinator/admin
    if (user.role === 'caregiver') {
        const allowedFields = ['status', 'completionNotes'];
        const forbiddenKeys = Object.keys(updates).filter((k) => !allowedFields.includes(k));
        if (forbiddenKeys.length > 0) {
            res.status(403).json({
                success: false,
                error: `Caregivers can only update task status and completion notes. Cannot modify: [${forbiddenKeys.join(', ')}]`,
            });
            return;
        }
    }
    let assignedCaregiverName = existing.assignedCaregiverName;
    if (updates.assignedCaregiverId !== undefined) {
        if (updates.assignedCaregiverId) {
            const cg = await storage.findUserById(updates.assignedCaregiverId);
            if (cg && cg.organizationId === orgId) {
                assignedCaregiverName = cg.name;
            }
        }
        else {
            assignedCaregiverName = undefined;
        }
    }
    const isCompleting = updates.status === 'completed' && existing.status !== 'completed';
    const updated = await storage.updateTask(taskId, orgId, {
        ...updates,
        assignedCaregiverName,
        ...(isCompleting && {
            completedAt: new Date(),
            completedById: user.id,
        }),
    });
    if (!updated) {
        res.status(500).json({ success: false, error: 'Failed to update task.' });
        return;
    }
    // Log audit event
    await storage.logEvent({
        organizationId: orgId,
        userId: user.id,
        userName: user.name,
        action: isCompleting ? 'task_completed' : 'task_updated',
        entityType: 'task',
        entityId: taskId,
        summary: isCompleting
            ? `Completed task "${updated.title}"`
            : `Updated task "${updated.title}" (status: ${updated.status})`,
        metadata: updates,
    });
    // Notify if completed
    if (isCompleting && updated.createdById !== user.id) {
        await storage.createNotification({
            organizationId: orgId,
            userId: updated.createdById,
            type: 'task_completed',
            title: 'Task Completed',
            message: `${user.name} marked "${updated.title}" as completed.`,
            isRead: false,
            entityId: updated.id,
            entityType: 'task',
        });
    }
    // Notify new assignee if reassigned
    if (updates.assignedCaregiverId && updates.assignedCaregiverId !== existing.assignedCaregiverId && updates.assignedCaregiverId !== user.id) {
        await storage.createNotification({
            organizationId: orgId,
            userId: updates.assignedCaregiverId,
            type: 'task_assigned',
            title: 'Task Reassigned to You',
            message: `${user.name} assigned you to "${updated.title}"`,
            isRead: false,
            entityId: updated.id,
            entityType: 'task',
        });
    }
    res.json({
        success: true,
        data: updated,
    });
}
export async function deleteTask(req, res) {
    const orgId = req.organizationId;
    const user = req.user;
    const taskId = req.params.id;
    if (user.role === 'caregiver') {
        res.status(403).json({ success: false, error: 'Only Organization Admins and Care Coordinators can delete tasks.' });
        return;
    }
    const existing = await storage.findTaskById(taskId, orgId);
    if (!existing) {
        res.status(404).json({ success: false, error: 'Task not found in this organization.' });
        return;
    }
    const success = await storage.deleteTask(taskId, orgId);
    if (!success) {
        res.status(500).json({ success: false, error: 'Failed to delete task.' });
        return;
    }
    await storage.logEvent({
        organizationId: orgId,
        userId: user.id,
        userName: user.name,
        action: 'task_deleted',
        entityType: 'task',
        entityId: taskId,
        summary: `Deleted task "${existing.title}"`,
    });
    res.json({
        success: true,
        message: 'Task deleted successfully.',
    });
}
