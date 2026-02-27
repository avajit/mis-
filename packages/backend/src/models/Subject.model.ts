import mongoose, { Schema, Document } from 'mongoose';

export interface ISubject extends Document {
    name: string;
    code: string;
    description?: string;
    createdAt: Date;
    updatedAt: Date;
}

const subjectSchema = new Schema<ISubject>(
    {
        name: {
            type: String,
            required: [true, 'Subject name is required'],
            trim: true,
            unique: true,
        },
        code: {
            type: String,
            required: [true, 'Subject code is required'],
            unique: true,
            uppercase: true,
            trim: true,
        },
        description: {
            type: String,
            trim: true,
        },
    },
    {
        timestamps: true,
    }
);

export const Subject = mongoose.model<ISubject>('Subject', subjectSchema);
