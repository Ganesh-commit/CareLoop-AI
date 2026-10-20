import mongoose, { Schema, Document } from 'mongoose';
import { IOrganization } from '../types/index.js';

export interface IOrganizationDocument extends Omit<IOrganization, 'id'>, Document {}

const OrganizationSchema = new Schema<IOrganizationDocument>(
  {
    name: { type: String, required: true, trim: true },
    recipientName: { type: String, required: true, trim: true },
    recipientAge: { type: Number },
    recipientNotes: { type: String },
    emergencyContact: {
      name: { type: String },
      relationship: { type: String },
      phone: { type: String },
    },
    settings: {
      timezone: { type: String, default: 'America/New_York' },
      notificationChannels: {
        inApp: { type: Boolean, default: true },
        email: { type: Boolean, default: false },
        sms: { type: Boolean, default: false },
      },
      dailyBriefingTime: { type: String, default: '08:00' },
    },
  },
  { timestamps: true }
);

export const OrganizationModel = mongoose.model<IOrganizationDocument>('Organization', OrganizationSchema);
