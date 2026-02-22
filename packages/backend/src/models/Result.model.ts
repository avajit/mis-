import mongoose, { Schema, Document } from 'mongoose';
import { IResult } from '../types';

export interface IResultDocument extends IResult, Document { }

const resultSchema = new Schema<IResultDocument>(
    {
        student: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Student is required'],
        },
        subject: {
            type: String,
            required: [true, 'Subject is required'],
        },
        examName: {
            type: String,
            required: [true, 'Exam name is required'],
            trim: true,
        },
        marksObtained: {
            type: Number,
            required: [true, 'Marks obtained is required'],
            min: [0, 'Marks cannot be negative'],
        },
        totalMarks: {
            type: Number,
            required: [true, 'Total marks is required'],
            min: [1, 'Total marks must be at least 1'],
        },
        grade: {
            type: String,
            required: [true, 'Grade is required'],
        },
        academicYear: {
            type: String,
            required: [true, 'Academic year is required'],
            match: [/^\d{4}-\d{4}$/, 'Academic year must be in format YYYY-YYYY'],
        },
        remarks: {
            type: String,
            maxlength: [200, 'Remarks cannot exceed 200 characters'],
        },
    },
    {
        timestamps: true,
    }
);

// Indexes
resultSchema.index({ student: 1, academicYear: 1 });
resultSchema.index({ examName: 1 });

export const Result = mongoose.model<IResultDocument>('Result', resultSchema);
