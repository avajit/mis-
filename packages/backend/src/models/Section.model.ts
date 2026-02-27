import mongoose, { Schema, Document } from 'mongoose';

export interface ISection extends Document {
    class: mongoose.Schema.Types.ObjectId;
    name: string;
    roomNumber?: string;
    capacity: number;
    academicYear: string;
    createdAt: Date;
    updatedAt: Date;
}

const sectionSchema = new Schema<ISection>(
    {
        class: {
            type: Schema.Types.ObjectId,
            ref: 'Class',
            required: [true, 'Class reference is required'],
        },
        name: {
            type: String,
            required: [true, 'Section name is required'],
            uppercase: true,
            trim: true,
        },
        roomNumber: {
            type: String,
            trim: true,
        },
        capacity: {
            type: Number,
            required: [true, 'Section capacity is required'],
            min: [5, 'Capacity must be at least 5'],
            max: [60, 'Capacity cannot exceed 60'],
            default: 40,
        },
        academicYear: {
            type: String,
            required: [true, 'Academic year is required'],
            match: [/^\d{4}-\d{4}$/, 'Academic year must be in format YYYY-YYYY'],
        },
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    }
);

// Virtual for total students in this section
sectionSchema.virtual('studentCount', {
    ref: 'User',
    localField: '_id',
    foreignField: 'sectionId', // We'll need to add sectionId to Student model or use section string + classId
    count: true,
    match: { role: 'student', isActive: true },
});

// Ensure unique section name per class per academic year
sectionSchema.index({ class: 1, name: 1, academicYear: 1 }, { unique: true });

export const Section = mongoose.model<ISection>('Section', sectionSchema);
