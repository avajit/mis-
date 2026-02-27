import mongoose, { Schema, Document } from 'mongoose';
import { ILeave, LeaveStatus, LeaveType } from '../types';

export interface ILeaveDocument extends ILeave, Document { }

const leaveSchema = new Schema<ILeaveDocument>(
    {
        teacher: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Teacher is required'],
        },
        leaveType: {
            type: String,
            enum: Object.values(LeaveType),
            required: [true, 'Leave type is required'],
        },
        startDate: {
            type: Date,
            required: [true, 'Start date is required'],
        },
        endDate: {
            type: Date,
            required: [true, 'End date is required'],
        },
        reason: {
            type: String,
            required: [true, 'Reason is required'],
            trim: true,
            maxlength: [500, 'Reason cannot exceed 500 characters'],
        },
        status: {
            type: String,
            enum: Object.values(LeaveStatus),
            default: LeaveStatus.PENDING,
        },
        appliedAt: {
            type: Date,
            default: Date.now,
        },
        approvedBy: {
            type: Schema.Types.ObjectId,
            ref: 'User',
        },
        approvedAt: {
            type: Date,
        },
        remarks: {
            type: String,
            trim: true,
        },
    },
    {
        timestamps: true,
    }
);

// Indexes
leaveSchema.index({ teacher: 1, startDate: 1, endDate: 1 });
leaveSchema.index({ status: 1 });

export const Leave = mongoose.model<ILeaveDocument>('Leave', leaveSchema);
