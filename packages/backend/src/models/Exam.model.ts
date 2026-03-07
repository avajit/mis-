import mongoose, { Schema, Document } from 'mongoose';
import { IExam, ExamStatus, ExamType, ExamTerm } from '../types';

export interface IExamDocument extends IExam, Document { }

const examSchema = new Schema<IExamDocument>(
    {
        name: {
            type: String,
            required: [true, 'Exam name is required'],
            trim: true,
        },
        type: {
            type: String,
            enum: Object.values(ExamType),
            required: [true, 'Exam type is required'],
        },
        academicYear: {
            type: String,
            required: [true, 'Academic year is required'],
            match: [/^\d{4}-\d{4}$/, 'Academic year must be in format YYYY-YYYY'],
        },
        term: {
            type: String,
            enum: Object.values(ExamTerm),
            required: [true, 'Exam term is required'],
        },
        startDate: {
            type: Date,
            required: [true, 'Start date is required'],
        },
        endDate: {
            type: Date,
            required: [true, 'End date is required'],
        },
        description: {
            type: String,
            trim: true,
        },
        status: {
            type: String,
            enum: Object.values(ExamStatus),
            default: ExamStatus.SCHEDULED,
        },
        createdBy: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
    },
    {
        timestamps: true,
    }
);

// Indexes
examSchema.index({ academicYear: 1, name: 1 }, { unique: true });
examSchema.index({ startDate: 1, endDate: 1 });

export const Exam = mongoose.model<IExamDocument>('Exam', examSchema);
