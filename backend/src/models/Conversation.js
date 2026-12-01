import mongoose, { Schema } from 'mongoose';
const ConversationMessageSchema = new Schema({
    role: { type: String, enum: ['user', 'assistant', 'system'], required: true },
    content: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    toolCalls: [{ type: Schema.Types.Mixed }],
    proposal: { type: Schema.Types.Mixed },
}, { _id: true });
const ConversationSchema = new Schema({
    organizationId: { type: String, required: true, index: true },
    userId: { type: String, required: true, index: true },
    messages: [ConversationMessageSchema],
}, { timestamps: true });
ConversationSchema.index({ organizationId: 1, userId: 1, updatedAt: -1 });
export const ConversationModel = mongoose.model('Conversation', ConversationSchema);
