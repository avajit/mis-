import mongoose, { Schema, Document } from 'mongoose';
import { IExamSchedule } from '../types';

export interface IExamScheduleDocument extends IExamSchedule, Document { }

const examScheduleSchema = new Schema<IExamScheduleDocument>(
    {
        exam: {
            type: Schema.Types.ObjectId,
            ref: 'Exam',
            required: [true, 'Exam reference is required'],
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
        date: {
            type: Date,
            required: [true, 'Exam date is required'],
        },
        startTime: {
            type: String,
            required: [true, 'Start time is required'],
            match: [/^([01]\d|2[0-3]):?([0-5]\d)$/, 'Invalid time format HH:mm'],
        },
        endTime: {
            type: String,
            required: [true, 'End time is required'],
            match: [/^([01]\d|2[0-3]):?([0-5]\d)$/, 'Invalid time format HH:mm'],
        },
        roomNumber: {
            type: String,
            trim: true,
        },
        maxMarks: {
            type: Number,
            required: [true, 'Max marks are required'],
            min: [1, 'Max marks must be at least 1'],
        },
        passingMarks: {
            type: Number,
            required: [true, 'Passing marks are required'],
            min: [0, 'Passing marks cannot be negative'],
        },
        invigilator: {
            type: String,
            trim: true,
        },
    },
    {
        timestamps: true,
    }
);

// Indexes
examScheduleSchema.index({ exam: 1, class: 1, subject: 1 }, { unique: true });
examScheduleSchema.index({ date: 1 });
examScheduleSchema.index({ class: 1, date: 1 });

export const ExamSchedule = mongoose.model<IExamScheduleDocument>('ExamSchedule', examScheduleSchema);
