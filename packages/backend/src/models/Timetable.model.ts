import mongoose, { Schema, Document } from 'mongoose';
import { ITimetable } from '../types';

export interface ITimetableDocument extends ITimetable, Document { }

const timetableSchema = new Schema<ITimetableDocument>(
    {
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
        dayOfWeek: {
            type: String,
            enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'],
            required: [true, 'Day of week is required'],
        },
        periods: [
            {
                time: {
                    type: String,
                    required: [true, 'Period time is required'],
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
            },
        ],
    },
    {
        timestamps: true,
    }
);

// Indexes
timetableSchema.index({ class: 1, section: 1, dayOfWeek: 1 }, { unique: true });

export const Timetable = mongoose.model<ITimetableDocument>('Timetable', timetableSchema);
