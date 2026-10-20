import mongoose, { Schema, Document } from 'mongoose';
import { IAIProposal } from '../types/index.js';

export interface IAIProposalDocument extends Omit<IAIProposal, 'id'>, Document {}

const AIProposalSchema = new Schema<IAIProposalDocument>(
  {
    organizationId: { type: String, required: true, index: true },
    createdById: { type: String, required: true },
    type: {
      type: String,
      enum: ['create_task', 'reassign_task', 'update_task_status', 'schedule_appointment'],
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'executed'],
      default: 'pending',
      index: true,
    },
    title: { type: String, required: true },
    rationale: { type: String, required: true },
    payload: { type: Schema.Types.Mixed, required: true },
    executedResult: { type: Schema.Types.Mixed },
    reviewedAt: { type: Date },
    reviewedById: { type: String },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

AIProposalSchema.index({ organizationId: 1, status: 1 });

export const AIProposalModel = mongoose.model<IAIProposalDocument>('AIProposal', AIProposalSchema);
