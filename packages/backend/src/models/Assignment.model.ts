import mongoose, { Schema, Document } from 'mongoose';
import { IAssignment } from '../types';

export interface IAssignmentDocument extends IAssignment, Document { }

const assignmentSchema = new Schema<IAssignmentDocument>(
    {
        title: {
            type: String,
            required: [true, 'Assignment title is required'],
            trim: true,
            maxlength: [100, 'Title cannot exceed 100 characters'],
        },
        description: {
            type: String,
            required: [true, 'Description is required'],
            maxlength: [1000, 'Description cannot exceed 1000 characters'],
        },
        class: {
            type: Schema.Types.ObjectId,
            ref: 'Class',
            required: [true, 'Class is required'],
        },
        section: {
            type: String,
            required: [true, 'Section is required'],
            uppercase: true,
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
        dueDate: {
            type: Date,
            required: [true, 'Due date is required'],
        },
        attachments: [
            {
                type: String,
            },
        ],
        status: {
            type: String,
            enum: ['active', 'archived'],
            default: 'active',
        },
    },
    {
        timestamps: true,
    }
);

// Indexes
assignmentSchema.index({ class: 1, section: 1, dueDate: 1 });
assignmentSchema.index({ teacher: 1 });
assignmentSchema.index({ subject: 1 });

export const Assignment = mongoose.model<IAssignmentDocument>('Assignment', assignmentSchema);
