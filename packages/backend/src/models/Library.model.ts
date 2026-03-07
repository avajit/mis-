import mongoose, { Schema, Document } from 'mongoose';

export interface IBook extends Document {
    title: string;
    author: string;
    isbn: string;
    category: string;
    totalCopies: number;
    availableCopies: number;
    location?: string;
    createdAt: Date;
    updatedAt: Date;
}

const BookSchema: Schema = new Schema(
    {
        title: { type: String, required: true },
        author: { type: String, required: true },
        isbn: { type: String, required: true, unique: true },
        category: { type: String, required: true },
        totalCopies: { type: Number, required: true, default: 1 },
        availableCopies: { type: Number, required: true, default: 1 },
        location: { type: String }
    },
    { timestamps: true }
);

export const Book = mongoose.model<IBook>('Book', BookSchema);

export enum IssueStatus {
    ISSUED = 'issued',
    RETURNED = 'returned',
    OVERDUE = 'overdue',
    LOST = 'lost'
}

export interface IBookIssue extends Document {
    bookId: mongoose.Types.ObjectId;
    userId: mongoose.Types.ObjectId; // Student or Teacher
    userRole: 'student' | 'teacher';
    issueDate: Date;
    dueDate: Date;
    returnDate?: Date;
    status: IssueStatus;
    fineAmount: number;
    remarks?: string;
}

const BookIssueSchema: Schema = new Schema(
    {
        bookId: { type: Schema.Types.ObjectId, ref: 'Book', required: true },
        userId: { type: Schema.Types.ObjectId, refPath: 'userRoleSchema', required: true },
        userRole: { type: String, enum: ['student', 'teacher'], required: true },
        issueDate: { type: Date, default: Date.now },
        dueDate: { type: Date, required: true },
        returnDate: { type: Date },
        status: { type: String, enum: Object.values(IssueStatus), default: IssueStatus.ISSUED },
        fineAmount: { type: Number, default: 0 },
        remarks: { type: String }
    },
    { timestamps: true }
);

// Virtual for dynamic refPath (not strictly needed for simple lookups but good practice)
BookIssueSchema.virtual('userRoleSchema').get(function () {
    return this.userRole === 'student' ? 'Student' : 'Teacher';
});

export const BookIssue = mongoose.model<IBookIssue>('BookIssue', BookIssueSchema);
