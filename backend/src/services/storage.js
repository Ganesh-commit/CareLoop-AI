import { isMongoConnected } from '../config/database.js';
import { demoStore } from '../data/demoDataStore.js';
import { UserModel } from '../models/User.js';
import { OrganizationModel } from '../models/Organization.js';
import { TaskModel } from '../models/Task.js';
import { AppointmentModel } from '../models/Appointment.js';
import { HandoffModel } from '../models/Handoff.js';
import { NotificationModel } from '../models/Notification.js';
import { AuditLogModel } from '../models/AuditLog.js';
import { AIProposalModel } from '../models/AIProposal.js';
import { ConversationModel } from '../models/Conversation.js';
export class StorageService {
    // ================= USERS =================
    async findUserByEmail(email) {
        if (isMongoConnected()) {
            const doc = await UserModel.findOne({ email: email.toLowerCase().trim() });
            if (!doc)
                return null;
            return {
                id: doc._id.toString(),
                name: doc.name,
                email: doc.email,
                password: doc.password,
                role: doc.role,
                organizationId: doc.organizationId,
                avatarUrl: doc.avatarUrl,
                phone: doc.phone,
                specialties: doc.specialties,
                status: doc.status,
                createdAt: doc.createdAt,
                updatedAt: doc.updatedAt,
            };
        }
        const user = demoStore.users.find((u) => u.email.toLowerCase() === email.toLowerCase().trim());
        return user ? { ...user } : null;
    }
    async findUserById(id) {
        if (isMongoConnected()) {
            const doc = await UserModel.findById(id);
            if (!doc)
                return null;
            return {
                id: doc._id.toString(),
                name: doc.name,
                email: doc.email,
                password: doc.password,
                role: doc.role,
                organizationId: doc.organizationId,
                avatarUrl: doc.avatarUrl,
                phone: doc.phone,
                specialties: doc.specialties,
                status: doc.status,
                createdAt: doc.createdAt,
                updatedAt: doc.updatedAt,
            };
        }
        const user = demoStore.users.find((u) => u.id === id);
        return user ? { ...user } : null;
    }
    async createUser(data) {
        if (isMongoConnected()) {
            const doc = await UserModel.create(data);
            return {
                id: doc._id.toString(),
                name: doc.name,
                email: doc.email,
                password: doc.password,
                role: doc.role,
                organizationId: doc.organizationId,
                avatarUrl: doc.avatarUrl,
                phone: doc.phone,
                specialties: doc.specialties,
                status: doc.status,
                createdAt: doc.createdAt,
                updatedAt: doc.updatedAt,
            };
        }
        const newUser = {
            ...data,
            id: `usr-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            createdAt: new Date(),
            updatedAt: new Date(),
        };
        demoStore.users.push(newUser);
        return { ...newUser };
    }
    async listUsersByOrg(organizationId) {
        if (isMongoConnected()) {
            const docs = await UserModel.find({ organizationId }).select('-password');
            return docs.map((doc) => ({
                id: doc._id.toString(),
                name: doc.name,
                email: doc.email,
                role: doc.role,
                organizationId: doc.organizationId,
                avatarUrl: doc.avatarUrl,
                phone: doc.phone,
                specialties: doc.specialties,
                status: doc.status,
                createdAt: doc.createdAt,
                updatedAt: doc.updatedAt,
            }));
        }
        return demoStore.users
            .filter((u) => u.organizationId === organizationId)
            .map(({ password, ...u }) => ({ ...u }));
    }
    // ================= ORGANIZATIONS =================
    async findOrgById(id) {
        if (isMongoConnected()) {
            const doc = await OrganizationModel.findById(id);
            if (!doc)
                return null;
            return {
                id: doc._id.toString(),
                name: doc.name,
                recipientName: doc.recipientName,
                recipientAge: doc.recipientAge,
                recipientNotes: doc.recipientNotes,
                emergencyContact: doc.emergencyContact,
                settings: doc.settings,
                createdAt: doc.createdAt,
                updatedAt: doc.updatedAt,
            };
        }
        const org = demoStore.organizations.find((o) => o.id === id);
        return org ? { ...org } : null;
    }
    async createOrg(data) {
        if (isMongoConnected()) {
            const doc = await OrganizationModel.create(data);
            return {
                id: doc._id.toString(),
                name: doc.name,
                recipientName: doc.recipientName,
                recipientAge: doc.recipientAge,
                recipientNotes: doc.recipientNotes,
                emergencyContact: doc.emergencyContact,
                settings: doc.settings,
                createdAt: doc.createdAt,
                updatedAt: doc.updatedAt,
            };
        }
        const newOrg = {
            ...data,
            id: `org-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            createdAt: new Date(),
            updatedAt: new Date(),
        };
        demoStore.organizations.push(newOrg);
        return { ...newOrg };
    }
    async updateOrg(id, updates) {
        if (isMongoConnected()) {
            const doc = await OrganizationModel.findByIdAndUpdate(id, { $set: updates }, { new: true });
            if (!doc)
                return null;
            return {
                id: doc._id.toString(),
                name: doc.name,
                recipientName: doc.recipientName,
                recipientAge: doc.recipientAge,
                recipientNotes: doc.recipientNotes,
                emergencyContact: doc.emergencyContact,
                settings: doc.settings,
                createdAt: doc.createdAt,
                updatedAt: doc.updatedAt,
            };
        }
        const idx = demoStore.organizations.findIndex((o) => o.id === id);
        if (idx === -1)
            return null;
        demoStore.organizations[idx] = {
            ...demoStore.organizations[idx],
            ...updates,
            updatedAt: new Date(),
        };
        return { ...demoStore.organizations[idx] };
    }
    // ================= TASKS =================
    async findTasks(filter) {
        if (isMongoConnected()) {
            const query = { organizationId: filter.organizationId };
            if (filter.status)
                query.status = filter.status;
            if (filter.priority)
                query.priority = filter.priority;
            if (filter.category)
                query.category = filter.category;
            if (filter.assignedCaregiverId !== undefined) {
                if (filter.assignedCaregiverId === 'unassigned') {
                    query.$or = [{ assignedCaregiverId: { $exists: false } }, { assignedCaregiverId: null }, { assignedCaregiverId: '' }];
                }
                else {
                    query.assignedCaregiverId = filter.assignedCaregiverId;
                }
            }
            if (filter.search) {
                query.$or = [
                    { title: { $regex: filter.search, $options: 'i' } },
                    { description: { $regex: filter.search, $options: 'i' } },
                ];
            }
            if (filter.dueBefore || filter.dueAfter) {
                query.dueTime = {};
                if (filter.dueBefore)
                    query.dueTime.$lte = filter.dueBefore;
                if (filter.dueAfter)
                    query.dueTime.$gte = filter.dueAfter;
            }
            const docs = await TaskModel.find(query).sort({ dueTime: 1 });
            return docs.map((d) => ({
                id: d._id.toString(),
                organizationId: d.organizationId,
                title: d.title,
                description: d.description,
                category: d.category,
                priority: d.priority,
                status: d.status,
                dueTime: d.dueTime,
                estimatedMinutes: d.estimatedMinutes,
                assignedCaregiverId: d.assignedCaregiverId,
                assignedCaregiverName: d.assignedCaregiverName,
                createdById: d.createdById,
                createdByName: d.createdByName,
                completedAt: d.completedAt,
                completionNotes: d.completionNotes,
                completedById: d.completedById,
                tags: d.tags,
                createdAt: d.createdAt,
                updatedAt: d.updatedAt,
            }));
        }
        return demoStore.tasks
            .filter((t) => {
            if (t.organizationId !== filter.organizationId)
                return false;
            if (filter.status && t.status !== filter.status)
                return false;
            if (filter.priority && t.priority !== filter.priority)
                return false;
            if (filter.category && t.category !== filter.category)
                return false;
            if (filter.assignedCaregiverId !== undefined) {
                if (filter.assignedCaregiverId === 'unassigned') {
                    if (t.assignedCaregiverId)
                        return false;
                }
                else if (t.assignedCaregiverId !== filter.assignedCaregiverId) {
                    return false;
                }
            }
            if (filter.search) {
                const q = filter.search.toLowerCase();
                const matches = t.title.toLowerCase().includes(q) || (t.description && t.description.toLowerCase().includes(q));
                if (!matches)
                    return false;
            }
            if (filter.dueBefore && new Date(t.dueTime) > filter.dueBefore)
                return false;
            if (filter.dueAfter && new Date(t.dueTime) < filter.dueAfter)
                return false;
            return true;
        })
            .sort((a, b) => new Date(a.dueTime).getTime() - new Date(b.dueTime).getTime())
            .map((t) => ({ ...t }));
    }
    async findTaskById(id, organizationId) {
        if (isMongoConnected()) {
            const d = await TaskModel.findOne({ _id: id, organizationId });
            if (!d)
                return null;
            return {
                id: d._id.toString(),
                organizationId: d.organizationId,
                title: d.title,
                description: d.description,
                category: d.category,
                priority: d.priority,
                status: d.status,
                dueTime: d.dueTime,
                estimatedMinutes: d.estimatedMinutes,
                assignedCaregiverId: d.assignedCaregiverId,
                assignedCaregiverName: d.assignedCaregiverName,
                createdById: d.createdById,
                createdByName: d.createdByName,
                completedAt: d.completedAt,
                completionNotes: d.completionNotes,
                completedById: d.completedById,
                tags: d.tags,
                createdAt: d.createdAt,
                updatedAt: d.updatedAt,
            };
        }
        const t = demoStore.tasks.find((task) => task.id === id && task.organizationId === organizationId);
        return t ? { ...t } : null;
    }
    async createTask(data) {
        if (isMongoConnected()) {
            const doc = await TaskModel.create(data);
            return {
                id: doc._id.toString(),
                organizationId: doc.organizationId,
                title: doc.title,
                description: doc.description,
                category: doc.category,
                priority: doc.priority,
                status: doc.status,
                dueTime: doc.dueTime,
                estimatedMinutes: doc.estimatedMinutes,
                assignedCaregiverId: doc.assignedCaregiverId,
                assignedCaregiverName: doc.assignedCaregiverName,
                createdById: doc.createdById,
                createdByName: doc.createdByName,
                completedAt: doc.completedAt,
                completionNotes: doc.completionNotes,
                completedById: doc.completedById,
                tags: doc.tags,
                createdAt: doc.createdAt,
                updatedAt: doc.updatedAt,
            };
        }
        const newTask = {
            ...data,
            id: `tsk-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            createdAt: new Date(),
            updatedAt: new Date(),
        };
        demoStore.tasks.push(newTask);
        return { ...newTask };
    }
    async updateTask(id, organizationId, updates) {
        if (isMongoConnected()) {
            const doc = await TaskModel.findOneAndUpdate({ _id: id, organizationId }, { $set: updates }, { new: true });
            if (!doc)
                return null;
            return {
                id: doc._id.toString(),
                organizationId: doc.organizationId,
                title: doc.title,
                description: doc.description,
                category: doc.category,
                priority: doc.priority,
                status: doc.status,
                dueTime: doc.dueTime,
                estimatedMinutes: doc.estimatedMinutes,
                assignedCaregiverId: doc.assignedCaregiverId,
                assignedCaregiverName: doc.assignedCaregiverName,
                createdById: doc.createdById,
                createdByName: doc.createdByName,
                completedAt: doc.completedAt,
                completionNotes: doc.completionNotes,
                completedById: doc.completedById,
                tags: doc.tags,
                createdAt: doc.createdAt,
                updatedAt: doc.updatedAt,
            };
        }
        const idx = demoStore.tasks.findIndex((t) => t.id === id && t.organizationId === organizationId);
        if (idx === -1)
            return null;
        demoStore.tasks[idx] = {
            ...demoStore.tasks[idx],
            ...updates,
            updatedAt: new Date(),
        };
        return { ...demoStore.tasks[idx] };
    }
    async deleteTask(id, organizationId) {
        if (isMongoConnected()) {
            const res = await TaskModel.deleteOne({ _id: id, organizationId });
            return res.deletedCount > 0;
        }
        const idx = demoStore.tasks.findIndex((t) => t.id === id && t.organizationId === organizationId);
        if (idx === -1)
            return false;
        demoStore.tasks.splice(idx, 1);
        return true;
    }
    // ================= APPOINTMENTS =================
    async findAppointments(filter) {
        if (isMongoConnected()) {
            const query = { organizationId: filter.organizationId };
            if (filter.status)
                query.status = filter.status;
            if (filter.assignedCaregiverId)
                query.assignedCaregiverId = filter.assignedCaregiverId;
            if (filter.startDate || filter.endDate) {
                query.startTime = {};
                if (filter.startDate)
                    query.startTime.$gte = filter.startDate;
                if (filter.endDate)
                    query.startTime.$lte = filter.endDate;
            }
            const docs = await AppointmentModel.find(query).sort({ startTime: 1 });
            return docs.map((d) => ({
                id: d._id.toString(),
                organizationId: d.organizationId,
                title: d.title,
                description: d.description,
                location: d.location,
                startTime: d.startTime,
                endTime: d.endTime,
                assignedCaregiverId: d.assignedCaregiverId,
                assignedCaregiverName: d.assignedCaregiverName,
                providerName: d.providerName,
                providerPhone: d.providerPhone,
                transportationRequired: d.transportationRequired,
                notes: d.notes,
                status: d.status,
                linkedTaskId: d.linkedTaskId,
                createdAt: d.createdAt,
                updatedAt: d.updatedAt,
            }));
        }
        return demoStore.appointments
            .filter((a) => {
            if (a.organizationId !== filter.organizationId)
                return false;
            if (filter.status && a.status !== filter.status)
                return false;
            if (filter.assignedCaregiverId && a.assignedCaregiverId !== filter.assignedCaregiverId)
                return false;
            if (filter.startDate && new Date(a.startTime) < filter.startDate)
                return false;
            if (filter.endDate && new Date(a.startTime) > filter.endDate)
                return false;
            return true;
        })
            .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
            .map((a) => ({ ...a }));
    }
    async findAppointmentById(id, organizationId) {
        if (isMongoConnected()) {
            const d = await AppointmentModel.findOne({ _id: id, organizationId });
            if (!d)
                return null;
            return {
                id: d._id.toString(),
                organizationId: d.organizationId,
                title: d.title,
                description: d.description,
                location: d.location,
                startTime: d.startTime,
                endTime: d.endTime,
                assignedCaregiverId: d.assignedCaregiverId,
                assignedCaregiverName: d.assignedCaregiverName,
                providerName: d.providerName,
                providerPhone: d.providerPhone,
                transportationRequired: d.transportationRequired,
                notes: d.notes,
                status: d.status,
                linkedTaskId: d.linkedTaskId,
                createdAt: d.createdAt,
                updatedAt: d.updatedAt,
            };
        }
        const a = demoStore.appointments.find((apt) => apt.id === id && apt.organizationId === organizationId);
        return a ? { ...a } : null;
    }
    async createAppointment(data) {
        if (isMongoConnected()) {
            const doc = await AppointmentModel.create(data);
            return {
                id: doc._id.toString(),
                organizationId: doc.organizationId,
                title: doc.title,
                description: doc.description,
                location: doc.location,
                startTime: doc.startTime,
                endTime: doc.endTime,
                assignedCaregiverId: doc.assignedCaregiverId,
                assignedCaregiverName: doc.assignedCaregiverName,
                providerName: doc.providerName,
                providerPhone: doc.providerPhone,
                transportationRequired: doc.transportationRequired,
                notes: doc.notes,
                status: doc.status,
                linkedTaskId: doc.linkedTaskId,
                createdAt: doc.createdAt,
                updatedAt: doc.updatedAt,
            };
        }
        const newApt = {
            ...data,
            id: `apt-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            createdAt: new Date(),
            updatedAt: new Date(),
        };
        demoStore.appointments.push(newApt);
        return { ...newApt };
    }
    async updateAppointment(id, organizationId, updates) {
        if (isMongoConnected()) {
            const doc = await AppointmentModel.findOneAndUpdate({ _id: id, organizationId }, { $set: updates }, { new: true });
            if (!doc)
                return null;
            return {
                id: doc._id.toString(),
                organizationId: doc.organizationId,
                title: doc.title,
                description: doc.description,
                location: doc.location,
                startTime: doc.startTime,
                endTime: doc.endTime,
                assignedCaregiverId: doc.assignedCaregiverId,
                assignedCaregiverName: doc.assignedCaregiverName,
                providerName: doc.providerName,
                providerPhone: doc.providerPhone,
                transportationRequired: doc.transportationRequired,
                notes: doc.notes,
                status: doc.status,
                linkedTaskId: doc.linkedTaskId,
                createdAt: doc.createdAt,
                updatedAt: doc.updatedAt,
            };
        }
        const idx = demoStore.appointments.findIndex((a) => a.id === id && a.organizationId === organizationId);
        if (idx === -1)
            return null;
        demoStore.appointments[idx] = {
            ...demoStore.appointments[idx],
            ...updates,
            updatedAt: new Date(),
        };
        return { ...demoStore.appointments[idx] };
    }
    async deleteAppointment(id, organizationId) {
        if (isMongoConnected()) {
            const res = await AppointmentModel.deleteOne({ _id: id, organizationId });
            return res.deletedCount > 0;
        }
        const idx = demoStore.appointments.findIndex((a) => a.id === id && a.organizationId === organizationId);
        if (idx === -1)
            return false;
        demoStore.appointments.splice(idx, 1);
        return true;
    }
    // ================= HANDOFFS =================
    async findHandoffs(organizationId, status) {
        if (isMongoConnected()) {
            const query = { organizationId };
            if (status)
                query.status = status;
            const docs = await HandoffModel.find(query).sort({ createdAt: -1 });
            return docs.map((d) => ({
                id: d._id.toString(),
                organizationId: d.organizationId,
                fromCaregiverId: d.fromCaregiverId,
                fromCaregiverName: d.fromCaregiverName,
                toCaregiverId: d.toCaregiverId,
                toCaregiverName: d.toCaregiverName,
                shiftStart: d.shiftStart,
                shiftEnd: d.shiftEnd,
                status: d.status,
                summary: d.summary,
                observations: d.observations,
                outstandingTasks: d.outstandingTasks,
                acknowledgedAt: d.acknowledgedAt,
                acknowledgementNotes: d.acknowledgementNotes,
                createdAt: d.createdAt,
                updatedAt: d.updatedAt,
            }));
        }
        return demoStore.handoffs
            .filter((h) => {
            if (h.organizationId !== organizationId)
                return false;
            if (status && h.status !== status)
                return false;
            return true;
        })
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
            .map((h) => ({ ...h }));
    }
    async findHandoffById(id, organizationId) {
        if (isMongoConnected()) {
            const d = await HandoffModel.findOne({ _id: id, organizationId });
            if (!d)
                return null;
            return {
                id: d._id.toString(),
                organizationId: d.organizationId,
                fromCaregiverId: d.fromCaregiverId,
                fromCaregiverName: d.fromCaregiverName,
                toCaregiverId: d.toCaregiverId,
                toCaregiverName: d.toCaregiverName,
                shiftStart: d.shiftStart,
                shiftEnd: d.shiftEnd,
                status: d.status,
                summary: d.summary,
                observations: d.observations,
                outstandingTasks: d.outstandingTasks,
                acknowledgedAt: d.acknowledgedAt,
                acknowledgementNotes: d.acknowledgementNotes,
                createdAt: d.createdAt,
                updatedAt: d.updatedAt,
            };
        }
        const h = demoStore.handoffs.find((item) => item.id === id && item.organizationId === organizationId);
        return h ? { ...h } : null;
    }
    async createHandoff(data) {
        if (isMongoConnected()) {
            const doc = await HandoffModel.create(data);
            return {
                id: doc._id.toString(),
                organizationId: doc.organizationId,
                fromCaregiverId: doc.fromCaregiverId,
                fromCaregiverName: doc.fromCaregiverName,
                toCaregiverId: doc.toCaregiverId,
                toCaregiverName: doc.toCaregiverName,
                shiftStart: doc.shiftStart,
                shiftEnd: doc.shiftEnd,
                status: doc.status,
                summary: doc.summary,
                observations: doc.observations,
                outstandingTasks: doc.outstandingTasks,
                acknowledgedAt: doc.acknowledgedAt,
                acknowledgementNotes: doc.acknowledgementNotes,
                createdAt: doc.createdAt,
                updatedAt: doc.updatedAt,
            };
        }
        const newHandoff = {
            ...data,
            id: `hdf-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            createdAt: new Date(),
            updatedAt: new Date(),
        };
        demoStore.handoffs.unshift(newHandoff);
        return { ...newHandoff };
    }
    async acknowledgeHandoff(id, organizationId, acknowledgementNotes) {
        const now = new Date();
        if (isMongoConnected()) {
            const doc = await HandoffModel.findOneAndUpdate({ _id: id, organizationId }, {
                $set: {
                    status: 'acknowledged',
                    acknowledgedAt: now,
                    acknowledgementNotes,
                },
            }, { new: true });
            if (!doc)
                return null;
            return {
                id: doc._id.toString(),
                organizationId: doc.organizationId,
                fromCaregiverId: doc.fromCaregiverId,
                fromCaregiverName: doc.fromCaregiverName,
                toCaregiverId: doc.toCaregiverId,
                toCaregiverName: doc.toCaregiverName,
                shiftStart: doc.shiftStart,
                shiftEnd: doc.shiftEnd,
                status: doc.status,
                summary: doc.summary,
                observations: doc.observations,
                outstandingTasks: doc.outstandingTasks,
                acknowledgedAt: doc.acknowledgedAt,
                acknowledgementNotes: doc.acknowledgementNotes,
                createdAt: doc.createdAt,
                updatedAt: doc.updatedAt,
            };
        }
        const idx = demoStore.handoffs.findIndex((h) => h.id === id && h.organizationId === organizationId);
        if (idx === -1)
            return null;
        demoStore.handoffs[idx] = {
            ...demoStore.handoffs[idx],
            status: 'acknowledged',
            acknowledgedAt: now,
            acknowledgementNotes,
            updatedAt: now,
        };
        return { ...demoStore.handoffs[idx] };
    }
    // ================= NOTIFICATIONS =================
    async findNotifications(userId, organizationId, unreadOnly = false) {
        if (isMongoConnected()) {
            const query = { organizationId, userId };
            if (unreadOnly)
                query.isRead = false;
            const docs = await NotificationModel.find(query).sort({ createdAt: -1 }).limit(50);
            return docs.map((d) => ({
                id: d._id.toString(),
                organizationId: d.organizationId,
                userId: d.userId,
                type: d.type,
                title: d.title,
                message: d.message,
                isRead: d.isRead,
                linkUrl: d.linkUrl,
                entityId: d.entityId,
                entityType: d.entityType,
                createdAt: d.createdAt,
            }));
        }
        return demoStore.notifications
            .filter((n) => {
            if (n.organizationId !== organizationId)
                return false;
            if (n.userId !== userId)
                return false;
            if (unreadOnly && n.isRead)
                return false;
            return true;
        })
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
            .map((n) => ({ ...n }));
    }
    async createNotification(data) {
        if (isMongoConnected()) {
            const doc = await NotificationModel.create(data);
            return {
                id: doc._id.toString(),
                organizationId: doc.organizationId,
                userId: doc.userId,
                type: doc.type,
                title: doc.title,
                message: doc.message,
                isRead: doc.isRead,
                linkUrl: doc.linkUrl,
                entityId: doc.entityId,
                entityType: doc.entityType,
                createdAt: doc.createdAt,
            };
        }
        const newNotif = {
            ...data,
            id: `notif-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            createdAt: new Date(),
        };
        demoStore.notifications.unshift(newNotif);
        return { ...newNotif };
    }
    async markNotificationAsRead(id, userId, organizationId) {
        if (isMongoConnected()) {
            const res = await NotificationModel.updateOne({ _id: id, userId, organizationId }, { $set: { isRead: true } });
            return res.modifiedCount > 0;
        }
        const n = demoStore.notifications.find((notif) => notif.id === id && notif.userId === userId && notif.organizationId === organizationId);
        if (!n)
            return false;
        n.isRead = true;
        return true;
    }
    async markAllNotificationsAsRead(userId, organizationId) {
        if (isMongoConnected()) {
            const res = await NotificationModel.updateMany({ userId, organizationId, isRead: false }, { $set: { isRead: true } });
            return res.modifiedCount;
        }
        let count = 0;
        demoStore.notifications.forEach((n) => {
            if (n.userId === userId && n.organizationId === organizationId && !n.isRead) {
                n.isRead = true;
                count++;
            }
        });
        return count;
    }
    // ================= AUDIT LOGS =================
    async logEvent(data) {
        const timestamp = new Date();
        if (isMongoConnected()) {
            const doc = await AuditLogModel.create({ ...data, timestamp });
            return {
                id: doc._id.toString(),
                organizationId: doc.organizationId,
                userId: doc.userId,
                userName: doc.userName,
                action: doc.action,
                entityType: doc.entityType,
                entityId: doc.entityId,
                summary: doc.summary,
                metadata: doc.metadata,
                timestamp: doc.timestamp,
            };
        }
        const log = {
            ...data,
            id: `aud-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            timestamp,
        };
        demoStore.auditLogs.unshift(log);
        return { ...log };
    }
    async findAuditLogs(organizationId, limit = 50, entityType) {
        if (isMongoConnected()) {
            const query = { organizationId };
            if (entityType)
                query.entityType = entityType;
            const docs = await AuditLogModel.find(query).sort({ timestamp: -1 }).limit(limit);
            return docs.map((d) => ({
                id: d._id.toString(),
                organizationId: d.organizationId,
                userId: d.userId,
                userName: d.userName,
                action: d.action,
                entityType: d.entityType,
                entityId: d.entityId,
                summary: d.summary,
                metadata: d.metadata,
                timestamp: d.timestamp,
            }));
        }
        return demoStore.auditLogs
            .filter((l) => {
            if (l.organizationId !== organizationId)
                return false;
            if (entityType && l.entityType !== entityType)
                return false;
            return true;
        })
            .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
            .slice(0, limit)
            .map((l) => ({ ...l }));
    }
    // ================= AI PROPOSALS =================
    async createProposal(data) {
        if (isMongoConnected()) {
            const doc = await AIProposalModel.create(data);
            return {
                id: doc._id.toString(),
                organizationId: doc.organizationId,
                createdById: doc.createdById,
                type: doc.type,
                status: doc.status,
                title: doc.title,
                rationale: doc.rationale,
                payload: doc.payload,
                executedResult: doc.executedResult,
                reviewedAt: doc.reviewedAt,
                reviewedById: doc.reviewedById,
                createdAt: doc.createdAt,
            };
        }
        const prop = {
            ...data,
            id: `prp-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            createdAt: new Date(),
        };
        demoStore.proposals.unshift(prop);
        return { ...prop };
    }
    async findProposalById(id, organizationId) {
        if (isMongoConnected()) {
            const doc = await AIProposalModel.findOne({ _id: id, organizationId });
            if (!doc)
                return null;
            return {
                id: doc._id.toString(),
                organizationId: doc.organizationId,
                createdById: doc.createdById,
                type: doc.type,
                status: doc.status,
                title: doc.title,
                rationale: doc.rationale,
                payload: doc.payload,
                executedResult: doc.executedResult,
                reviewedAt: doc.reviewedAt,
                reviewedById: doc.reviewedById,
                createdAt: doc.createdAt,
            };
        }
        const p = demoStore.proposals.find((prop) => prop.id === id && prop.organizationId === organizationId);
        return p ? { ...p } : null;
    }
    async updateProposalStatus(id, organizationId, status, executedResult, reviewedById) {
        const reviewedAt = new Date();
        if (isMongoConnected()) {
            const doc = await AIProposalModel.findOneAndUpdate({ _id: id, organizationId }, {
                $set: {
                    status,
                    executedResult,
                    reviewedById,
                    reviewedAt,
                },
            }, { new: true });
            if (!doc)
                return null;
            return {
                id: doc._id.toString(),
                organizationId: doc.organizationId,
                createdById: doc.createdById,
                type: doc.type,
                status: doc.status,
                title: doc.title,
                rationale: doc.rationale,
                payload: doc.payload,
                executedResult: doc.executedResult,
                reviewedAt: doc.reviewedAt,
                reviewedById: doc.reviewedById,
                createdAt: doc.createdAt,
            };
        }
        const idx = demoStore.proposals.findIndex((p) => p.id === id && p.organizationId === organizationId);
        if (idx === -1)
            return null;
        demoStore.proposals[idx] = {
            ...demoStore.proposals[idx],
            status,
            executedResult,
            reviewedById,
            reviewedAt,
        };
        return { ...demoStore.proposals[idx] };
    }
    async findPendingProposals(organizationId) {
        if (isMongoConnected()) {
            const docs = await AIProposalModel.find({ organizationId, status: 'pending' }).sort({ createdAt: -1 });
            return docs.map((doc) => ({
                id: doc._id.toString(),
                organizationId: doc.organizationId,
                createdById: doc.createdById,
                type: doc.type,
                status: doc.status,
                title: doc.title,
                rationale: doc.rationale,
                payload: doc.payload,
                executedResult: doc.executedResult,
                reviewedAt: doc.reviewedAt,
                reviewedById: doc.reviewedById,
                createdAt: doc.createdAt,
            }));
        }
        return demoStore.proposals
            .filter((p) => p.organizationId === organizationId && p.status === 'pending')
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
            .map((p) => ({ ...p }));
    }
    // ================= CONVERSATIONS =================
    async getConversation(userId, organizationId) {
        if (isMongoConnected()) {
            const doc = await ConversationModel.findOne({ userId, organizationId });
            if (!doc)
                return [];
            return doc.messages.map((m) => ({
                id: m._id ? m._id.toString() : `msg-${Math.random()}`,
                role: m.role,
                content: m.content,
                timestamp: m.timestamp,
                toolCalls: m.toolCalls,
                proposal: m.proposal,
            }));
        }
        const conv = demoStore.conversations.find((c) => c.userId === userId && c.organizationId === organizationId);
        return conv ? [...conv.messages] : [];
    }
    async appendMessage(userId, organizationId, message) {
        const newMessage = {
            ...message,
            id: `msg-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            timestamp: new Date(),
        };
        if (isMongoConnected()) {
            await ConversationModel.findOneAndUpdate({ userId, organizationId }, {
                $push: { messages: newMessage },
                $setOnInsert: { userId, organizationId },
            }, { upsert: true, new: true });
            return newMessage;
        }
        let conv = demoStore.conversations.find((c) => c.userId === userId && c.organizationId === organizationId);
        if (!conv) {
            conv = {
                id: `conv-${Date.now()}`,
                organizationId,
                userId,
                messages: [],
                createdAt: new Date(),
                updatedAt: new Date(),
            };
            demoStore.conversations.push(conv);
        }
        conv.messages.push(newMessage);
        conv.updatedAt = new Date();
        return newMessage;
    }
    async clearConversation(userId, organizationId) {
        if (isMongoConnected()) {
            await ConversationModel.deleteOne({ userId, organizationId });
            return true;
        }
        const idx = demoStore.conversations.findIndex((c) => c.userId === userId && c.organizationId === organizationId);
        if (idx !== -1) {
            demoStore.conversations.splice(idx, 1);
        }
        return true;
    }
}
export const storage = new StorageService();
