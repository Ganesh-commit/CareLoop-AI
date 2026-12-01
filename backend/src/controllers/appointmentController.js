import { storage } from '../services/storage.js';
import { CreateAppointmentSchema, UpdateAppointmentSchema } from '../validators/schemas.js';
function findSchedulingConflicts(appointments) {
    const conflicts = [];
    for (let i = 0; i < appointments.length; i++) {
        for (let j = i + 1; j < appointments.length; j++) {
            const a = appointments[i];
            const b = appointments[j];
            if (a.status === 'cancelled' || b.status === 'cancelled')
                continue;
            // Conflict exists if they share the same caregiver and time overlaps
            if (a.assignedCaregiverId && b.assignedCaregiverId && a.assignedCaregiverId === b.assignedCaregiverId) {
                const startA = new Date(a.startTime).getTime();
                const endA = new Date(a.endTime).getTime();
                const startB = new Date(b.startTime).getTime();
                const endB = new Date(b.endTime).getTime();
                const overlaps = Math.max(startA, startB) < Math.min(endA, endB);
                if (overlaps) {
                    conflicts.push({
                        apt1: a,
                        apt2: b,
                        caregiverName: a.assignedCaregiverName || 'Assigned Caregiver',
                    });
                }
            }
        }
    }
    return conflicts;
}
export async function getAppointments(req, res) {
    const orgId = req.organizationId;
    const status = req.query.status;
    const assignedCaregiverId = req.query.assignedCaregiverId;
    const startDate = req.query.startDate ? new Date(req.query.startDate) : undefined;
    const endDate = req.query.endDate ? new Date(req.query.endDate) : undefined;
    const appointments = await storage.findAppointments({
        organizationId: orgId,
        status,
        assignedCaregiverId,
        startDate,
        endDate,
    });
    const conflicts = findSchedulingConflicts(appointments);
    res.json({
        success: true,
        data: appointments,
        conflicts: conflicts.map((c) => ({
            message: `Conflict: Caregiver ${c.caregiverName} is double-booked between "${c.apt1.title}" and "${c.apt2.title}"`,
            apt1Id: c.apt1.id,
            apt2Id: c.apt2.id,
        })),
    });
}
export async function getAppointmentById(req, res) {
    const orgId = req.organizationId;
    const aptId = req.params.id;
    const apt = await storage.findAppointmentById(aptId, orgId);
    if (!apt) {
        res.status(404).json({ success: false, error: 'Appointment not found in this organization.' });
        return;
    }
    res.json({
        success: true,
        data: apt,
    });
}
export async function createAppointment(req, res) {
    const orgId = req.organizationId;
    const user = req.user;
    const data = CreateAppointmentSchema.parse(req.body);
    let assignedCaregiverName;
    if (data.assignedCaregiverId) {
        const cg = await storage.findUserById(data.assignedCaregiverId);
        if (cg && cg.organizationId === orgId) {
            assignedCaregiverName = cg.name;
        }
    }
    // Check for potential caregiver overlap
    if (data.assignedCaregiverId) {
        const existingAppointments = await storage.findAppointments({
            organizationId: orgId,
            assignedCaregiverId: data.assignedCaregiverId,
            status: 'scheduled',
        });
        const newStart = data.startTime.getTime();
        const newEnd = data.endTime.getTime();
        const conflicting = existingAppointments.find((a) => {
            const aStart = new Date(a.startTime).getTime();
            const aEnd = new Date(a.endTime).getTime();
            return Math.max(newStart, aStart) < Math.min(newEnd, aEnd);
        });
        if (conflicting) {
            res.status(409).json({
                success: false,
                error: `Scheduling conflict: ${assignedCaregiverName || 'Caregiver'} is already scheduled for "${conflicting.title}" from ${new Date(conflicting.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} to ${new Date(conflicting.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.`,
            });
            return;
        }
    }
    const apt = await storage.createAppointment({
        organizationId: orgId,
        title: data.title,
        description: data.description,
        location: data.location,
        startTime: data.startTime,
        endTime: data.endTime,
        assignedCaregiverId: data.assignedCaregiverId || undefined,
        assignedCaregiverName,
        providerName: data.providerName,
        providerPhone: data.providerPhone,
        transportationRequired: data.transportationRequired,
        notes: data.notes,
        status: 'scheduled',
        linkedTaskId: data.linkedTaskId,
    });
    await storage.logEvent({
        organizationId: orgId,
        userId: user.id,
        userName: user.name,
        action: 'appointment_scheduled',
        entityType: 'appointment',
        entityId: apt.id,
        summary: `Scheduled appointment "${apt.title}" at ${apt.location} on ${new Date(apt.startTime).toLocaleDateString()}`,
        metadata: { location: apt.location, caregiver: assignedCaregiverName },
    });
    if (apt.assignedCaregiverId && apt.assignedCaregiverId !== user.id) {
        await storage.createNotification({
            organizationId: orgId,
            userId: apt.assignedCaregiverId,
            type: 'task_assigned',
            title: 'Appointment Escort Assigned',
            message: `You were assigned to accompany Eleanor to "${apt.title}" on ${new Date(apt.startTime).toLocaleDateString()} at ${new Date(apt.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
            isRead: false,
            entityId: apt.id,
            entityType: 'appointment',
            linkUrl: `/schedule?id=${apt.id}`,
        });
    }
    res.status(201).json({
        success: true,
        data: apt,
    });
}
export async function updateAppointment(req, res) {
    const orgId = req.organizationId;
    const user = req.user;
    const aptId = req.params.id;
    const existing = await storage.findAppointmentById(aptId, orgId);
    if (!existing) {
        res.status(404).json({ success: false, error: 'Appointment not found in this organization.' });
        return;
    }
    const updates = UpdateAppointmentSchema.parse(req.body);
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
    const updated = await storage.updateAppointment(aptId, orgId, {
        ...updates,
        assignedCaregiverName,
    });
    await storage.logEvent({
        organizationId: orgId,
        userId: user.id,
        userName: user.name,
        action: 'appointment_updated',
        entityType: 'appointment',
        entityId: aptId,
        summary: `Updated appointment "${existing.title}"`,
        metadata: updates,
    });
    res.json({
        success: true,
        data: updated,
    });
}
export async function deleteAppointment(req, res) {
    const orgId = req.organizationId;
    const user = req.user;
    const aptId = req.params.id;
    const existing = await storage.findAppointmentById(aptId, orgId);
    if (!existing) {
        res.status(404).json({ success: false, error: 'Appointment not found in this organization.' });
        return;
    }
    const success = await storage.deleteAppointment(aptId, orgId);
    if (!success) {
        res.status(500).json({ success: false, error: 'Failed to delete appointment.' });
        return;
    }
    await storage.logEvent({
        organizationId: orgId,
        userId: user.id,
        userName: user.name,
        action: 'appointment_cancelled',
        entityType: 'appointment',
        entityId: aptId,
        summary: `Cancelled/deleted appointment "${existing.title}"`,
    });
    res.json({
        success: true,
        message: 'Appointment cancelled successfully.',
    });
}
