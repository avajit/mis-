import mongoose, { Schema, Document } from 'mongoose';

export enum EventType {
    HOLIDAY = 'holiday',
    EXAM = 'exam',
    EVENT = 'event',
    VACATION = 'vacation',
}

export interface IEvent {
    title: string;
    description?: string;
    type: EventType;
    startDate: Date;
    endDate: Date;
    isAllDay: boolean;
    createdBy: mongoose.Types.ObjectId;
    academicYear: string;
}

export interface IEventDocument extends IEvent, Document { }

const eventSchema = new Schema<IEventDocument>(
    {
        title: {
            type: String,
            required: [true, 'Event title is required'],
            trim: true,
        },
        description: {
            type: String,
            trim: true,
        },
        type: {
            type: String,
            enum: Object.values(EventType),
            required: [true, 'Event type is required'],
        },
        startDate: {
            type: Date,
            required: [true, 'Start date is required'],
        },
        endDate: {
            type: Date,
            required: [true, 'End date is required'],
        },
        isAllDay: {
            type: Boolean,
            default: true,
        },
        createdBy: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        academicYear: {
            type: String,
            required: true,
        },
    },
    {
        timestamps: true,
    }
);

// Index for searching events by date range
eventSchema.index({ startDate: 1, endDate: 1 });

export const Event = mongoose.model<IEventDocument>('Event', eventSchema);
