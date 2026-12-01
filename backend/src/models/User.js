import mongoose, { Schema } from 'mongoose';
const UserSchema = new Schema({
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: {
        type: String,
        enum: ['admin', 'coordinator', 'caregiver'],
        default: 'caregiver',
        required: true
    },
    organizationId: { type: String, required: true, index: true },
    avatarUrl: { type: String },
    phone: { type: String },
    specialties: [{ type: String }],
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
}, { timestamps: true });
UserSchema.index({ organizationId: 1, role: 1 });
export const UserModel = mongoose.model('User', UserSchema);
