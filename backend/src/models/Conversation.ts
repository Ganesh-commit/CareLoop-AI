import mongoose, { Schema, Document } from 'mongoose';
import { IConversation } from '../types/index.js';

export interface IConversationDocument extends Omit<IConversation, 'id'>, Document {}

const ConversationMessageSchema = new Schema(
  {
    role: { type: String, enum: ['user', 'assistant', 'system'], required: true },
    content: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    toolCalls: [{ type: Schema.Types.Mixed }],
    proposal: { type: Schema.Types.Mixed },
  },
  { _id: true }
);

const ConversationSchema = new Schema<IConversationDocument>(
  {
    organizationId: { type: String, required: true, index: true },
    userId: { type: String, required: true, index: true },
    messages: [ConversationMessageSchema],
  },
  { timestamps: true }
);

ConversationSchema.index({ organizationId: 1, userId: 1, updatedAt: -1 });

export const ConversationModel = mongoose.model<IConversationDocument>('Conversation', ConversationSchema);
