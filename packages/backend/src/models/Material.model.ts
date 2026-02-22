import mongoose, { Schema, Document } from 'mongoose';
import { IMaterial } from '../types';

export interface IMaterialDocument extends IMaterial, Document { }

const materialSchema = new Schema<IMaterialDocument>(
    {
        title: {
            type: String,
            required: [true, 'Material title is required'],
            trim: true,
        },
        description: {
            type: String,
            maxlength: [500, 'Description cannot exceed 500 characters'],
        },
        fileUrl: {
            type: String,
            required: [true, 'File URL is required'],
        },
        class: {
            type: Schema.Types.ObjectId,
            ref: 'Class',
            required: [true, 'Class is required'],
        },
        subject: {
            type: String,
            required: [true, 'Subject is required'],
        },
        teacher: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Teacher is required'],
        },
        uploadDate: {
            type: Date,
            default: Date.now,
        },
    },
    {
        timestamps: true,
    }
);

// Indexes
materialSchema.index({ class: 1, subject: 1 });
materialSchema.index({ teacher: 1 });
materialSchema.index({ title: 'text' });

export const Material = mongoose.model<IMaterialDocument>('Material', materialSchema);
