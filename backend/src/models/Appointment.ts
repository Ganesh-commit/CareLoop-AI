import mongoose, { Schema, Document } from 'mongoose';
import { IAppointment } from '../types/index.js';

export interface IAppointmentDocument extends Omit<IAppointment, 'id'>, Document {}

const AppointmentSchema = new Schema<IAppointmentDocument>(
  {
    organizationId: { type: String, required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String },
    location: { type: String, required: true },
    startTime: { type: Date, required: true, index: true },
    endTime: { type: Date, required: true },
    assignedCaregiverId: { type: String, index: true },
    assignedCaregiverName: { type: String },
    providerName: { type: String },
    providerPhone: { type: String },
    transportationRequired: { type: Boolean, default: false },
    notes: { type: String },
    status: {
      type: String,
      enum: ['scheduled', 'in_progress', 'completed', 'cancelled'],
      default: 'scheduled',
      index: true,
    },
    linkedTaskId: { type: String },
  },
  { timestamps: true }
);

AppointmentSchema.index({ organizationId: 1, startTime: 1 });

export const AppointmentModel = mongoose.model<IAppointmentDocument>('Appointment', AppointmentSchema);
