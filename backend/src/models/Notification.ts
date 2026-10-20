import mongoose, { Schema, Document } from 'mongoose';
import { INotification } from '../types/index.js';

export interface INotificationDocument extends Omit<INotification, 'id'>, Document {}

const NotificationSchema = new Schema<INotificationDocument>(
  {
    organizationId: { type: String, required: true, index: true },
    userId: { type: String, required: true, index: true },
    type: {
      type: String,
      enum: ['task_assigned', 'task_completed', 'task_overdue', 'handoff_created', 'handoff_acknowledged', 'coverage_alert', 'ai_proposal_ready'],
      required: true,
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    isRead: { type: Boolean, default: false, index: true },
    linkUrl: { type: String },
    entityId: { type: String },
    entityType: { type: String, enum: ['task', 'appointment', 'handoff', 'proposal'] },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

NotificationSchema.index({ organizationId: 1, userId: 1, createdAt: -1 });

export const NotificationModel = mongoose.model<INotificationDocument>('Notification', NotificationSchema);
