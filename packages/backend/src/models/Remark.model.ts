import mongoose, { Schema, Document } from 'mongoose';
import { IRemark } from '../types';

export interface IRemarkDocument extends IRemark, Document { }

const remarkSchema = new Schema<IRemarkDocument>(
    {
        student: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Student is required'],
        },
        teacher: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Teacher is required'],
        },
        content: {
            type: String,
            required: [true, 'Remark content is required'],
            trim: true,
            maxlength: [1000, 'Remark cannot exceed 1000 characters'],
        },
        category: {
            type: String,
            enum: ['academic', 'behavioral', 'personal', 'other'],
            default: 'academic',
        },
        date: {
            type: Date,
            default: Date.now,
        },
    },
    {
        timestamps: true,
    }
);

// Indexes
remarkSchema.index({ student: 1, date: -1 });
remarkSchema.index({ teacher: 1 });

export const Remark = mongoose.model<IRemarkDocument>('Remark', remarkSchema);
