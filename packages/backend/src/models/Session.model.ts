import mongoose, { Schema, Document } from 'mongoose';

export interface ISession extends Document {
    user: mongoose.Types.ObjectId;
    token: string;
    deviceInfo?: string;
    ipAddress?: string;
    lastActive: Date;
    expiresAt: Date;
    isValid: boolean;
}

const sessionSchema = new Schema<ISession>(
    {
        user: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        token: {
            type: String,
            required: true,
            index: true,
        },
        deviceInfo: {
            type: String,
        },
        ipAddress: {
            type: String,
        },
        lastActive: {
            type: Date,
            default: Date.now,
        },
        expiresAt: {
            type: Date,
            required: true,
        },
        isValid: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true,
    }
);

// Auto-delete expired sessions
sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const Session = mongoose.model<ISession>('Session', sessionSchema);
