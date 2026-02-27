import mongoose, { Schema, Document } from 'mongoose';

export interface IClassSubject extends Document {
    class: mongoose.Schema.Types.ObjectId;
    section?: mongoose.Schema.Types.ObjectId;
    subject: mongoose.Schema.Types.ObjectId;
    teacher: mongoose.Schema.Types.ObjectId;
    academicYear: string;
    createdAt: Date;
    updatedAt: Date;
}

const classSubjectSchema = new Schema<IClassSubject>(
    {
        class: {
            type: Schema.Types.ObjectId,
            ref: 'Class',
            required: [true, 'Class reference is required'],
        },
        section: {
            type: Schema.Types.ObjectId,
            ref: 'Section',
        },
        subject: {
            type: Schema.Types.ObjectId,
            ref: 'Subject',
            required: [true, 'Subject reference is required'],
        },
        teacher: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Teacher reference is required'],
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

// Virtuals for names
classSubjectSchema.virtual('subjectName', {
    ref: 'Subject',
    localField: 'subject',
    foreignField: '_id',
    justOne: true,
    options: { select: 'name code' },
});

classSubjectSchema.virtual('teacherName', {
    ref: 'User',
    localField: 'teacher',
    foreignField: '_id',
    justOne: true,
    options: { select: 'fullName' },
});

// Ensure unique subject per class/section per academic year
classSubjectSchema.index({ class: 1, section: 1, subject: 1, academicYear: 1 }, { unique: true });

export const ClassSubject = mongoose.model<IClassSubject>('ClassSubject', classSubjectSchema);
