import { z } from 'zod';
import { storage } from '../services/storage.js';
// Tool definitions for OpenAI Chat Completion API
export const openAIToolDefinitions = [
    {
        type: 'function',
        function: {
            name: 'list_tasks',
            description: 'List caregiving tasks for the organization with optional status, priority, or urgency filters.',
            parameters: {
                type: 'object',
                properties: {
                    status: {
                        type: 'string',
                        enum: ['pending', 'in_progress', 'completed', 'cancelled'],
                        description: 'Filter by task status'
                    },
                    priority: {
                        type: 'string',
                        enum: ['low', 'medium', 'high', 'urgent'],
                        description: 'Filter by priority level'
                    },
                    unassignedOnly: {
                        type: 'boolean',
                        description: 'If true, only return tasks without an assigned caregiver'
                    },
                    dueTodayOnly: {
                        type: 'boolean',
                        description: 'If true, only return tasks due today'
                    },
                    overdueOnly: {
                        type: 'boolean',
                        description: 'If true, only return overdue tasks'
                    },
                },
            },
        },
    },
    {
        type: 'function',
        function: {
            name: 'get_appointments',
            description: 'Retrieve scheduled medical, therapeutic, and care appointments.',
            parameters: {
                type: 'object',
                properties: {
                    daysAhead: {
                        type: 'number',
                        description: 'Number of upcoming days to inspect (default 7)'
                    },
                },
            },
        },
    },
    {
        type: 'function',
        function: {
            name: 'get_caregiver_workload',
            description: 'Calculate recorded workload, active task counts, and availability for all caregivers in the care team.',
            parameters: {
                type: 'object',
                properties: {},
            },
        },
    },
    {
        type: 'function',
        function: {
            name: 'get_handoffs',
            description: 'Retrieve recent shift handoffs, shift summaries, and non-clinical care observations.',
            parameters: {
                type: 'object',
                properties: {
                    limit: { type: 'number', description: 'Number of recent handoffs to retrieve (default 3)' },
                },
            },
        },
    },
    {
        type: 'function',
        function: {
            name: 'get_activity_history',
            description: 'Retrieve recent audit log entries and changes in the care organization.',
            parameters: {
                type: 'object',
                properties: {
                    limit: { type: 'number', description: 'Number of recent audit entries (default 5)' },
                },
            },
        },
    },
    {
        type: 'function',
        function: {
            name: 'propose_task_creation',
            description: 'Prepare a consequential proposal to create a new caregiving task. This creates a pending proposal that the user must review and confirm before it takes effect.',
            parameters: {
                type: 'object',
                properties: {
                    title: { type: 'string', description: 'Title of the task' },
                    description: { type: 'string', description: 'Detailed description of the task' },
                    category: {
                        type: 'string',
                        enum: ['medication', 'nutrition', 'mobility', 'household', 'transportation', 'hygiene', 'social', 'administrative'],
                        description: 'Non-clinical category'
                    },
                    priority: {
                        type: 'string',
                        enum: ['low', 'medium', 'high', 'urgent'],
                        description: 'Priority level'
                    },
                    dueTimeISO: {
                        type: 'string',
                        description: 'ISO-8601 date string for when the task is due'
                    },
                    estimatedMinutes: {
                        type: 'number',
                        description: 'Estimated duration in minutes (e.g. 30)'
                    },
                    assignedCaregiverId: {
                        type: 'string',
                        description: 'Optional user ID of the caregiver to assign'
                    },
                    rationale: {
                        type: 'string',
                        description: 'Why this task should be created and why this caregiver was chosen'
                    },
                },
                required: ['title', 'category', 'dueTimeISO', 'rationale'],
            },
        },
    },
    {
        type: 'function',
        function: {
            name: 'propose_task_assignment',
            description: 'Prepare a proposal to assign or reassign a task to a specific caregiver based on recorded availability and workload.',
            parameters: {
                type: 'object',
                properties: {
                    taskId: { type: 'string', description: 'ID of the task to reassign' },
                    assignedCaregiverId: { type: 'string', description: 'User ID of the target caregiver' },
                    rationale: { type: 'string', description: 'Reason for proposing this assignment' },
                },
                required: ['taskId', 'assignedCaregiverId', 'rationale'],
            },
        },
    },
];
// Zod argument validators
const ListTasksArgSchema = z.object({
    status: z.enum(['pending', 'in_progress', 'completed', 'cancelled']).optional(),
    priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
    unassignedOnly: z.boolean().optional(),
    dueTodayOnly: z.boolean().optional(),
    overdueOnly: z.boolean().optional(),
});
const GetAppointmentsArgSchema = z.object({
    daysAhead: z.number().optional().default(7),
});
const ProposeTaskCreationArgSchema = z.object({
    title: z.string().min(3),
    description: z.string().optional().default(''),
    category: z.enum(['medication', 'nutrition', 'mobility', 'household', 'transportation', 'hygiene', 'social', 'administrative']),
    priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
    dueTimeISO: z.string(),
    estimatedMinutes: z.number().optional().default(30),
    assignedCaregiverId: z.string().optional(),
    rationale: z.string().min(5),
});
const ProposeTaskAssignmentArgSchema = z.object({
    taskId: z.string().min(1),
    assignedCaregiverId: z.string().min(1),
    rationale: z.string().min(5),
});
/**
 * Execute an allowlisted tool function safely with strict authorization and validation.
 */
export async function executeTool(toolName, rawArgs, context) {
    const { organizationId, userId, userName } = context;
    switch (toolName) {
        case 'list_tasks': {
            const args = ListTasksArgSchema.parse(rawArgs);
            const allTasks = await storage.findTasks({
                organizationId,
                status: args.status,
                priority: args.priority,
            });
            const now = new Date();
            const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
            let filtered = allTasks;
            if (args.unassignedOnly) {
                filtered = filtered.filter((t) => !t.assignedCaregiverId);
            }
            if (args.dueTodayOnly) {
                filtered = filtered.filter((t) => {
                    const d = new Date(t.dueTime);
                    return d >= startOfToday && d <= endOfToday;
                });
            }
            if (args.overdueOnly) {
                filtered = filtered.filter((t) => {
                    return (t.status === 'pending' || t.status === 'in_progress') && new Date(t.dueTime) < now;
                });
            }
            return {
                result: {
                    count: filtered.length,
                    tasks: filtered.map((t) => ({
                        id: t.id,
                        title: t.title,
                        priority: t.priority,
                        status: t.status,
                        category: t.category,
                        dueTime: t.dueTime,
                        assignedCaregiverName: t.assignedCaregiverName || 'Unassigned',
                        isOverdue: (t.status === 'pending' || t.status === 'in_progress') && new Date(t.dueTime) < now,
                    })),
                },
            };
        }
        case 'get_appointments': {
            const args = GetAppointmentsArgSchema.parse(rawArgs);
            const now = new Date();
            const future = new Date(Date.now() + args.daysAhead * 24 * 3600 * 1000);
            const appointments = await storage.findAppointments({
                organizationId,
                status: 'scheduled',
                startDate: now,
                endDate: future,
            });
            return {
                result: {
                    count: appointments.length,
                    appointments: appointments.map((a) => ({
                        id: a.id,
                        title: a.title,
                        location: a.location,
                        startTime: a.startTime,
                        endTime: a.endTime,
                        assignedCaregiver: a.assignedCaregiverName || 'Unassigned',
                        provider: a.providerName,
                        transportationRequired: a.transportationRequired,
                    })),
                },
            };
        }
        case 'get_caregiver_workload': {
            const members = await storage.listUsersByOrg(organizationId);
            const tasks = await storage.findTasks({ organizationId });
            const now = new Date();
            const caregivers = members.filter((m) => m.role === 'caregiver' || m.role === 'coordinator');
            const workload = caregivers.map((cg) => {
                const assigned = tasks.filter((t) => t.assignedCaregiverId === cg.id);
                const active = assigned.filter((t) => t.status === 'pending' || t.status === 'in_progress');
                const urgent = active.filter((t) => t.priority === 'urgent' || t.priority === 'high');
                const estMinutes = active.reduce((sum, t) => sum + (t.estimatedMinutes || 30), 0);
                return {
                    id: cg.id,
                    name: cg.name,
                    role: cg.role,
                    activeTasksCount: active.length,
                    urgentTasksCount: urgent.length,
                    estimatedMinutes: estMinutes,
                    hasAvailability: active.length < 3,
                    specialties: cg.specialties || [],
                };
            });
            return { result: { caregivers } };
        }
        case 'get_handoffs': {
            const limit = typeof rawArgs.limit === 'number' ? rawArgs.limit : 3;
            const handoffs = await storage.findHandoffs(organizationId);
            const sliced = handoffs.slice(0, limit);
            return {
                result: {
                    count: sliced.length,
                    handoffs: sliced.map((h) => ({
                        id: h.id,
                        from: h.fromCaregiverName,
                        to: h.toCaregiverName,
                        status: h.status,
                        summary: h.summary,
                        observations: h.observations,
                        outstandingTasks: h.outstandingTasks,
                        createdAt: h.createdAt,
                    })),
                },
            };
        }
        case 'get_activity_history': {
            const limit = typeof rawArgs.limit === 'number' ? rawArgs.limit : 5;
            const logs = await storage.findAuditLogs(organizationId, limit);
            return {
                result: {
                    count: logs.length,
                    logs: logs.map((l) => ({
                        id: l.id,
                        action: l.action,
                        userName: l.userName,
                        summary: l.summary,
                        timestamp: l.timestamp,
                    })),
                },
            };
        }
        case 'propose_task_creation': {
            const args = ProposeTaskCreationArgSchema.parse(rawArgs);
            let caregiverName;
            if (args.assignedCaregiverId) {
                const cg = await storage.findUserById(args.assignedCaregiverId);
                if (cg && cg.organizationId === organizationId) {
                    caregiverName = cg.name;
                }
            }
            // Consequential action: Do NOT directly insert into task collection! Create a pending proposal!
            const proposal = await storage.createProposal({
                organizationId,
                createdById: userId,
                type: 'create_task',
                status: 'pending',
                title: `Create Task: ${args.title}`,
                rationale: args.rationale,
                payload: {
                    title: args.title,
                    description: args.description,
                    category: args.category,
                    priority: args.priority,
                    dueTime: new Date(args.dueTimeISO),
                    estimatedMinutes: args.estimatedMinutes,
                    assignedCaregiverId: args.assignedCaregiverId,
                    assignedCaregiverName: caregiverName,
                },
            });
            return {
                result: {
                    action: 'proposal_created',
                    proposalId: proposal.id,
                    status: 'pending_confirmation',
                    message: `Created action proposal "${proposal.title}". User confirmation is required before changes take effect.`,
                    details: proposal.payload,
                },
                proposal,
            };
        }
        case 'propose_task_assignment': {
            const args = ProposeTaskAssignmentArgSchema.parse(rawArgs);
            const task = await storage.findTaskById(args.taskId, organizationId);
            if (!task) {
                throw new Error(`Task with ID ${args.taskId} not found in this organization.`);
            }
            const caregiver = await storage.findUserById(args.assignedCaregiverId);
            if (!caregiver || caregiver.organizationId !== organizationId) {
                throw new Error(`Caregiver with ID ${args.assignedCaregiverId} not found.`);
            }
            const proposal = await storage.createProposal({
                organizationId,
                createdById: userId,
                type: 'reassign_task',
                status: 'pending',
                title: `Reassign "${task.title}" to ${caregiver.name}`,
                rationale: args.rationale,
                payload: {
                    taskId: task.id,
                    taskTitle: task.title,
                    previousCaregiverName: task.assignedCaregiverName || 'Unassigned',
                    assignedCaregiverId: caregiver.id,
                    assignedCaregiverName: caregiver.name,
                },
            });
            return {
                result: {
                    action: 'proposal_created',
                    proposalId: proposal.id,
                    status: 'pending_confirmation',
                    message: `Created reassignment proposal for "${task.title}" to ${caregiver.name}. Requires user confirmation.`,
                },
                proposal,
            };
        }
        default:
            throw new Error(`Unsupported tool: ${toolName}`);
    }
}
