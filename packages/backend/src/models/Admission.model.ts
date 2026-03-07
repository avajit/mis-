import mongoose, { Schema, Document } from 'mongoose';

export enum AdmissionStatus {
    PENDING = 'pending',
    SHORTLISTED = 'shortlisted',
    REJECTED = 'rejected',
    ADMITTED = 'admitted',
    WITHDRAWN = 'withdrawn'
}

export interface IAdmission extends Document {
    applicationId: string;
    fullName: string;
    dateOfBirth: Date;
    gender: 'male' | 'female' | 'other';
    email: string;
    phone: string;
    address: string;
    parentName: string;
    parentPhone: string;
    previousSchool?: string;
    gradeApplied: string;
    academicYear: string;
    status: AdmissionStatus;
    documents: Array<{
        name: string;
        url: string;
        type: string;
    }>;
    remarks?: string;
    createdAt: Date;
    updatedAt: Date;
}

const AdmissionSchema: Schema = new Schema(
    {
        applicationId: { type: String, required: true, unique: true },
        fullName: { type: String, required: true },
        dateOfBirth: { type: Date, required: true },
        gender: { type: String, enum: ['male', 'female', 'other'], required: true },
        email: { type: String, required: true },
        phone: { type: String, required: true },
        address: { type: String, required: true },
        parentName: { type: String, required: true },
        parentPhone: { type: String, required: true },
        previousSchool: { type: String },
        gradeApplied: { type: String, required: true },
        academicYear: { type: String, required: true },
        status: {
            type: String,
            enum: Object.values(AdmissionStatus),
            default: AdmissionStatus.PENDING
        },
        documents: [
            {
                name: { type: String },
                url: { type: String },
                type: { type: String }
            }
        ],
        remarks: { type: String }
    },
    { timestamps: true }
);

export const Admission = mongoose.model<IAdmission>('Admission', AdmissionSchema);
