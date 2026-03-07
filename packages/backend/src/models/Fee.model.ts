import mongoose, { Schema, Document } from 'mongoose';
import { IFeeStructure, IFeePayment, FeeFrequency, FeePaymentStatus, PaymentMethod } from '../types';

// ====================
// FEE STRUCTURE SCHEMA
// ====================

export interface IFeeStructureDocument extends IFeeStructure, Document { }

const feeStructureSchema = new Schema<IFeeStructureDocument>(
    {
        name: {
            type: String,
            required: [true, 'Fee name is required'],
            trim: true,
        },
        amount: {
            type: Number,
            required: [true, 'Amount is required'],
            min: [0, 'Amount cannot be negative'],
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
        frequency: {
            type: String,
            enum: Object.values(FeeFrequency),
            required: [true, 'Frequency is required'],
        },
        dueDay: {
            type: Number,
            min: 1,
            max: 31,
        },
        isOptional: {
            type: Boolean,
            default: false,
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

// Unique index for fee structure name per class per year
feeStructureSchema.index({ name: 1, class: 1, academicYear: 1 }, { unique: true });

export const FeeStructure = mongoose.model<IFeeStructureDocument>('FeeStructure', feeStructureSchema);

// ====================
// FEE PAYMENT SCHEMA
// ====================

export interface IFeePaymentDocument extends IFeePayment, Document { }

const feePaymentSchema = new Schema<IFeePaymentDocument>(
    {
        student: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Student is required'],
        },
        feeStructure: {
            type: Schema.Types.ObjectId,
            ref: 'FeeStructure',
            required: [true, 'Fee structure is required'],
        },
        amount: {
            type: Number,
            required: [true, 'Total amount is required'],
            min: [0, 'Amount cannot be negative'],
        },
        paidAmount: {
            type: Number,
            default: 0,
            min: [0, 'Paid amount cannot be negative'],
        },
        dueDate: {
            type: Date,
            required: [true, 'Due date is required'],
        },
        paidDate: {
            type: Date,
        },
        status: {
            type: String,
            enum: Object.values(FeePaymentStatus),
            default: FeePaymentStatus.PENDING,
        },
        paymentMethod: {
            type: String,
            enum: Object.values(PaymentMethod),
        },
        transactionId: {
            type: String,
            trim: true,
        },
        receiptNumber: {
            type: String,
            unique: true,
            sparse: true,
        },
        remarks: {
            type: String,
            trim: true,
        },
        collectedBy: {
            type: Schema.Types.ObjectId,
            ref: 'User',
        },
    },
    {
        timestamps: true,
    }
);

// Indexes for faster lookups
feePaymentSchema.index({ student: 1, status: 1 });
feePaymentSchema.index({ dueDate: 1 });
feePaymentSchema.index({ receiptNumber: 1 });

export const FeePayment = mongoose.model<IFeePaymentDocument>('FeePayment', feePaymentSchema);
