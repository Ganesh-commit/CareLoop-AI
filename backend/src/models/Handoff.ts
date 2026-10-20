import mongoose, { Schema, Document } from 'mongoose';
import { IHandoff } from '../types/index.js';

export interface IHandoffDocument extends Omit<IHandoff, 'id'>, Document {}

const HandoffSchema = new Schema<IHandoffDocument>(
  {
    organizationId: { type: String, required: true, index: true },
    fromCaregiverId: { type: String, required: true },
    fromCaregiverName: { type: String, required: true },
    toCaregiverId: { type: String, required: true, index: true },
    toCaregiverName: { type: String, required: true },
    shiftStart: { type: Date, required: true },
    shiftEnd: { type: Date, required: true },
    status: {
      type: String,
      enum: ['pending_acknowledgement', 'acknowledged'],
      default: 'pending_acknowledgement',
      index: true,
    },
    summary: { type: String, required: true },
    observations: { type: String, required: true }, // non-clinical observations
    outstandingTasks: [{ type: String }],
    acknowledgedAt: { type: Date },
    acknowledgementNotes: { type: String },
  },
  { timestamps: true }
);

HandoffSchema.index({ organizationId: 1, createdAt: -1 });

export const HandoffModel = mongoose.model<IHandoffDocument>('Handoff', HandoffSchema);
