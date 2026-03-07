import mongoose, { Schema, Document } from 'mongoose';
import { IReportCard, ExamTerm } from '../types';

export interface IReportCardDocument extends IReportCard, Document { }

const reportCardSchema = new Schema<IReportCardDocument>(
    {
        student: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Student is required'],
        },
        class: {
            type: Schema.Types.ObjectId,
            ref: 'Class',
            required: [true, 'Class is required'],
        },
        academicYear: {
            type: String,
            required: [true, 'Academic year is required'],
            match: [/^\d{4}-\d{4}$/, 'Academic year must be in format YYYY-YYYY'],
        },
        examName: {
            type: String,
            required: [true, 'Exam name is required'],
            trim: true,
        },
        term: {
            type: String,
            enum: Object.values(ExamTerm),
            required: [true, 'Exam term is required'],
        },
        results: [
            {
                subject: { type: String, required: true },
                marksObtained: { type: Number, required: true },
                totalMarks: { type: Number, required: true },
                grade: { type: String, required: true },
                remarks: { type: String },
            },
        ],
        totalMarks: {
            type: Number,
            required: true,
        },
        obtainedMarks: {
            type: Number,
            required: true,
        },
        percentage: {
            type: Number,
            required: true,
        },
        overallGrade: {
            type: String,
            required: true,
        },
        attendanceDays: {
            type: Number,
        },
        totalAttendanceDays: {
            type: Number,
        },
        teacherRemarks: {
            type: String,
            trim: true,
        },
        status: {
            type: String,
            enum: ['draft', 'published'],
            default: 'draft',
        },
        publishedAt: {
            type: Date,
        },
    },
    {
        timestamps: true,
    }
);

// Indexes
reportCardSchema.index({ student: 1, academicYear: 1, examName: 1 }, { unique: true });
reportCardSchema.index({ class: 1, academicYear: 1 });

export const ReportCard = mongoose.model<IReportCardDocument>('ReportCard', reportCardSchema);
