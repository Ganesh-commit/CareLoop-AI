import mongoose, { Schema } from 'mongoose';
const AuditLogSchema = new Schema({
    organizationId: { type: String, required: true, index: true },
    userId: { type: String, required: true },
    userName: { type: String, required: true },
    action: { type: String, required: true },
    entityType: {
        type: String,
        enum: ['task', 'appointment', 'handoff', 'user', 'organization', 'ai_proposal'],
        required: true,
        index: true,
    },
    entityId: { type: String, required: true },
    summary: { type: String, required: true },
    metadata: { type: Schema.Types.Mixed },
    timestamp: { type: Date, default: Date.now, index: true },
}, { timestamps: false });
AuditLogSchema.index({ organizationId: 1, timestamp: -1 });
export const AuditLogModel = mongoose.model('AuditLog', AuditLogSchema);
