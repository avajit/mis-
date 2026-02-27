import mongoose, { Schema, Document } from 'mongoose';
import { IStaffAttendance, AttendanceStatus } from '../types';

export interface IStaffAttendanceDocument extends IStaffAttendance, Document { }

const staffAttendanceSchema = new Schema<IStaffAttendanceDocument>(
    {
        teacher: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Teacher is required'],
        },
        date: {
            type: Date,
            required: [true, 'Date is required'],
        },
        status: {
            type: String,
            enum: Object.values(AttendanceStatus),
            required: [true, 'Status is required'],
            default: AttendanceStatus.PRESENT,
        },
        checkIn: {
            type: String,
            trim: true,
        },
        checkOut: {
            type: String,
            trim: true,
        },
        markedBy: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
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
staffAttendanceSchema.index({ teacher: 1, date: 1 }, { unique: true });
staffAttendanceSchema.index({ date: 1 });

export const StaffAttendance = mongoose.model<IStaffAttendanceDocument>('StaffAttendance', staffAttendanceSchema);
