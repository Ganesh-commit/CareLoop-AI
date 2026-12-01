import { z } from 'zod';
// ================= AUTH SCHEMAS =================
export const RegisterSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    role: z.enum(['admin', 'coordinator', 'caregiver']).default('caregiver'),
    organizationName: z.string().min(2, 'Organization or Family Circle name is required').optional(),
    recipientName: z.string().min(2, 'Care recipient name is required').optional(),
});
export const LoginSchema = z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(1, 'Password is required'),
});
export const DemoLoginSchema = z.object({
    role: z.enum(['admin', 'coordinator', 'caregiver']),
});
// ================= TASK SCHEMAS =================
export const CreateTaskSchema = z.object({
    title: z.string().min(3, 'Title must be at least 3 characters'),
    description: z.string().default(''),
    category: z.enum(['medication', 'nutrition', 'mobility', 'household', 'transportation', 'hygiene', 'social', 'administrative']),
    priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
    status: z.enum(['pending', 'in_progress', 'completed', 'cancelled']).default('pending'),
    dueTime: z.string().or(z.date()).transform((val) => new Date(val)),
    estimatedMinutes: z.number().int().positive().optional().default(30),
    assignedCaregiverId: z.string().optional().nullable(),
    tags: z.array(z.string()).optional().default([]),
});
export const UpdateTaskSchema = CreateTaskSchema.partial().extend({
    completionNotes: z.string().optional(),
});
export const TaskFilterSchema = z.object({
    status: z.enum(['pending', 'in_progress', 'completed', 'cancelled']).optional(),
    priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
    category: z.enum(['medication', 'nutrition', 'mobility', 'household', 'transportation', 'hygiene', 'social', 'administrative']).optional(),
    assignedCaregiverId: z.string().optional(),
    search: z.string().optional(),
    dueBefore: z.string().optional().transform((v) => (v ? new Date(v) : undefined)),
    dueAfter: z.string().optional().transform((v) => (v ? new Date(v) : undefined)),
});
// ================= APPOINTMENT SCHEMAS =================
const AppointmentBaseSchema = z.object({
    title: z.string().min(3, 'Title is required'),
    description: z.string().optional(),
    location: z.string().min(2, 'Location is required'),
    startTime: z.string().or(z.date()).transform((val) => new Date(val)),
    endTime: z.string().or(z.date()).transform((val) => new Date(val)),
    assignedCaregiverId: z.string().optional().nullable(),
    providerName: z.string().optional(),
    providerPhone: z.string().optional(),
    transportationRequired: z.boolean().default(false),
    notes: z.string().optional(),
    linkedTaskId: z.string().optional(),
});
export const CreateAppointmentSchema = AppointmentBaseSchema.refine((data) => data.endTime > data.startTime, {
    message: 'End time must be after start time',
    path: ['endTime'],
});
export const UpdateAppointmentSchema = AppointmentBaseSchema.partial();
// ================= HANDOFF SCHEMAS =================
export const CreateHandoffSchema = z.object({
    toCaregiverId: z.string().min(1, 'Receiving caregiver is required'),
    shiftStart: z.string().or(z.date()).transform((val) => new Date(val)),
    shiftEnd: z.string().or(z.date()).transform((val) => new Date(val)),
    summary: z.string().min(5, 'Summary must be at least 5 characters'),
    observations: z.string().min(5, 'Non-clinical observations are required'),
    outstandingTasks: z.array(z.string()).default([]),
});
export const AcknowledgeHandoffSchema = z.object({
    acknowledgementNotes: z.string().optional(),
});
// ================= PROPOSAL REVIEW SCHEMA =================
export const ReviewProposalSchema = z.object({
    action: z.enum(['approve', 'reject']),
});
// ================= AI CHAT SCHEMA =================
export const AIChatMessageSchema = z.object({
    message: z.string().min(1, 'Message cannot be empty'),
});
// ================= ORGANIZATION SETTINGS SCHEMA =================
export const UpdateOrganizationSchema = z.object({
    name: z.string().min(2).optional(),
    recipientName: z.string().min(2).optional(),
    recipientAge: z.number().int().positive().optional(),
    recipientNotes: z.string().optional(),
    emergencyContact: z.object({
        name: z.string(),
        relationship: z.string(),
        phone: z.string(),
    }).optional(),
    settings: z.object({
        timezone: z.string().optional(),
        dailyBriefingTime: z.string().optional(),
        notificationChannels: z.object({
            inApp: z.boolean().optional(),
            email: z.boolean().optional(),
            sms: z.boolean().optional(),
        }).optional(),
    }).optional(),
});
