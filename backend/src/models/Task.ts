import mongoose, { Schema, Document } from 'mongoose';
import { ITask } from '../types/index.js';

export interface ITaskDocument extends Omit<ITask, 'id'>, Document {}

const TaskSchema = new Schema<ITaskDocument>(
  {
    organizationId: { type: String, required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    category: {
      type: String,
      enum: ['medication', 'nutrition', 'mobility', 'household', 'transportation', 'hygiene', 'social', 'administrative'],
      required: true,
      index: true,
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium',
      index: true,
    },
    status: {
      type: String,
      enum: ['pending', 'in_progress', 'completed', 'cancelled'],
      default: 'pending',
      index: true,
    },
    dueTime: { type: Date, required: true, index: true },
    estimatedMinutes: { type: Number, default: 30 },
    assignedCaregiverId: { type: String, index: true },
    assignedCaregiverName: { type: String },
    createdById: { type: String, required: true },
    createdByName: { type: String, required: true },
    completedAt: { type: Date },
    completionNotes: { type: String },
    completedById: { type: String },
    tags: [{ type: String }],
  },
  { timestamps: true }
);

TaskSchema.index({ organizationId: 1, status: 1, dueTime: 1 });

export const TaskModel = mongoose.model<ITaskDocument>('Task', TaskSchema);
