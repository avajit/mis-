import { Request } from 'express';
import mongoose from 'mongoose';
import { FeeStructure, FeePayment, IFeeStructureDocument } from '../models/Fee.model';
import { User } from '../models/User.model';
import { Student } from '../models/Student.model';
import { ApiError } from '../utils/ApiError';
import { FeePaymentStatus, EventType, NotificationType } from '../types';
import { AuditLog } from '../models/AuditLog.model';
import { NotificationService } from './notification.service';

export class FeeService {
    /**
     * CREATE FEE STRUCTURE
     */
    static async createFeeStructure(data: any, req: Request) {
        const feeStructure = await FeeStructure.create(data);

        await AuditLog.create({
            user: (req as any).user?._id,
            userEmail: (req as any).user?.email,
            userRole: (req as any).user?.role,
            event: EventType.CREATE,
            resource: 'FeeStructure',
            resourceId: feeStructure._id.toString(),
            changes: data,
            ip: req.socket.remoteAddress || 'unknown',
            userAgent: req.headers['user-agent'] || 'unknown',
        });

        return feeStructure;
    }

    /**
     * GET ALL FEE STRUCTURES
     */
    static async getFeeStructures(query: any = {}) {
        const { class: classId, academicYear } = query;
        const filter: any = {};
        if (classId) filter.class = classId;
        if (academicYear) filter.academicYear = academicYear;

        return await FeeStructure.find(filter).populate('class', 'className');
    }

    /**
     * UPDATE FEE STRUCTURE
     */
    static async updateFeeStructure(id: string, data: any, req: Request) {
        const feeStructure = await FeeStructure.findByIdAndUpdate(id, data, {
            new: true,
            runValidators: true,
        });

        if (!feeStructure) {
            throw new ApiError(404, 'Fee structure not found');
        }

        await AuditLog.create({
            user: (req as any).user?._id,
            userEmail: (req as any).user?.email,
            userRole: (req as any).user?.role,
            event: EventType.UPDATE,
            resource: 'FeeStructure',
            resourceId: id,
            changes: data,
            ip: req.socket.remoteAddress || 'unknown',
            userAgent: req.headers['user-agent'] || 'unknown',
        });

        return feeStructure;
    }

    /**
     * DELETE FEE STRUCTURE
     */
    static async deleteFeeStructure(id: string, req: Request) {
        const feeStructure = await FeeStructure.findByIdAndDelete(id);

        if (!feeStructure) {
            throw new ApiError(404, 'Fee structure not found');
        }

        await AuditLog.create({
            user: (req as any).user?._id,
            userEmail: (req as any).user?.email,
            userRole: (req as any).user?.role,
            event: EventType.DELETE,
            resource: 'FeeStructure',
            resourceId: id,
            ip: req.socket.remoteAddress || 'unknown',
            userAgent: req.headers['user-agent'] || 'unknown',
        });

        return feeStructure;
    }

    /**
     * ASSIGN FEES TO STUDENT
     */
    static async assignFeesToStudent(studentId: string, feeStructureIds: string[]) {
        const student = await Student.findById(studentId);
        if (!student) {
            throw new ApiError(404, 'Student not found');
        }

        const feeStructures = await FeeStructure.find({ _id: { $in: feeStructureIds } });

        const feePayments = feeStructures.map(fs => {
            // Calculate due date based on frequency and dueDay
            let dueDate = new Date();
            if (fs.dueDay) {
                dueDate.setDate(fs.dueDay);
            }
            // Simple logic: if frequency is monthly, it's due this month. 
            // In a real app, this would generate multiple records for different months.
            // For this implementation, we'll create one record for now.

            return {
                student: student._id,
                feeStructure: fs._id,
                amount: fs.amount,
                dueDate: dueDate,
                status: FeePaymentStatus.PENDING,
            };
        });

        return await FeePayment.insertMany(feePayments);
    }

    /**
     * BULK ASSIGN FEES TO CLASS
     */
    static async assignFeesToClass(classId: string, section?: string) {
        const filter: any = { class: classId, role: 'student', isActive: true };
        if (section) filter.section = section;

        const students = await User.find(filter);
        const feeStructures = await FeeStructure.find({ class: classId });

        if (feeStructures.length === 0) {
            throw new ApiError(400, 'No fee structures defined for this class');
        }

        const allPayments: any[] = [];
        students.forEach(student => {
            feeStructures.forEach(fs => {
                let dueDate = new Date();
                if (fs.dueDay) dueDate.setDate(fs.dueDay);

                allPayments.push({
                    student: student._id,
                    feeStructure: fs._id,
                    amount: fs.amount,
                    dueDate: dueDate,
                    status: FeePaymentStatus.PENDING,
                });
            });
        });

        return await FeePayment.insertMany(allPayments);
    }

    /**
     * RECORD PAYMENT
     */
    static async recordPayment(paymentId: string, data: any, req: Request) {
        const payment = await FeePayment.findById(paymentId).populate('feeStructure');
        if (!payment) {
            throw new ApiError(404, 'Payment record not found');
        }

        const { paidAmount, paymentMethod, transactionId, remarks } = data;

        payment.paidAmount += paidAmount;
        payment.paymentMethod = paymentMethod;
        payment.transactionId = transactionId;
        payment.remarks = remarks;
        payment.paidDate = new Date();
        payment.collectedBy = (req as any).user?._id;

        if (payment.paidAmount >= payment.amount) {
            payment.status = FeePaymentStatus.PAID;
        } else if (payment.paidAmount > 0) {
            payment.status = FeePaymentStatus.PARTIAL;
        }

        if (!payment.receiptNumber) {
            payment.receiptNumber = await this.generateReceiptNumber();
        }

        await payment.save();

        await AuditLog.create({
            user: (req as any).user?._id,
            userEmail: (req as any).user?.email,
            userRole: (req as any).user?.role,
            event: EventType.UPDATE,
            resource: 'FeePayment',
            resourceId: paymentId,
            changes: { paidAmount, status: payment.status },
            ip: req.socket.remoteAddress || 'unknown',
            userAgent: req.headers['user-agent'] || 'unknown',
        });

        // Notify student
        const structure = payment.feeStructure as unknown as IFeeStructureDocument;
        await NotificationService.create({
            recipient: new mongoose.Types.ObjectId(payment.student.toString()),
            type: NotificationType.ACADEMIC,
            title: 'Fee Payment Received',
            message: `Payment of ${paidAmount} received for ${structure.name}. Receipt: ${payment.receiptNumber}`,
            priority: 'medium',
        });

        return payment;
    }

    /**
     * GET STUDENT FEES
     */
    static async getStudentFees(studentId: string) {
        return await FeePayment.find({ student: studentId })
            .populate('feeStructure')
            .sort({ dueDate: 1 });
    }

    /**
     * CLASS FEE REPORT
     */
    static async getClassFeeReport(classId: string, academicYear: string) {
        return await FeePayment.aggregate([
            {
                $lookup: {
                    from: 'feestructures',
                    localField: 'feeStructure',
                    foreignField: '_id',
                    as: 'structure'
                }
            },
            { $unwind: '$structure' },
            {
                $match: {
                    'structure.class': new mongoose.Types.ObjectId(classId),
                    'structure.academicYear': academicYear
                }
            },
            {
                $group: {
                    _id: '$feeStructure',
                    feeName: { $first: '$structure.name' },
                    totalExpected: { $sum: '$amount' },
                    totalCollected: { $sum: '$paidAmount' },
                    pendingCount: {
                        $sum: { $cond: [{ $eq: ['$status', FeePaymentStatus.PENDING] }, 1, 0] }
                    },
                    paidCount: {
                        $sum: { $cond: [{ $eq: ['$status', FeePaymentStatus.PAID] }, 1, 0] }
                    }
                }
            }
        ]);
    }

    /**
     * OVERDUE FEES
     */
    static async getOverdueFees() {
        const now = new Date();
        return await FeePayment.find({
            status: { $ne: FeePaymentStatus.PAID },
            dueDate: { $lt: now }
        }).populate('student', 'fullName email phone rollNumber').populate('feeStructure', 'name');
    }

    /**
     * DASHBOARD STATS
     */
    static async getDashboardStats() {
        const stats = await FeePayment.aggregate([
            {
                $group: {
                    _id: null,
                    totalCollected: { $sum: '$paidAmount' },
                    totalPending: { $sum: { $subtract: ['$amount', '$paidAmount'] } },
                    paidCount: { $sum: { $cond: [{ $eq: ['$status', FeePaymentStatus.PAID] }, 1, 0] } },
                    pendingCount: { $sum: { $cond: [{ $eq: ['$status', FeePaymentStatus.PENDING] }, 1, 0] } },
                    overdueCount: {
                        $sum: {
                            $cond: [
                                {
                                    $and: [
                                        { $ne: ['$status', FeePaymentStatus.PAID] },
                                        { $lt: ['$dueDate', new Date()] }
                                    ]
                                },
                                1,
                                0
                            ]
                        }
                    }
                }
            }
        ]);

        return stats[0] || {
            totalCollected: 0,
            totalPending: 0,
            paidCount: 0,
            pendingCount: 0,
            overdueCount: 0
        };
    }

    /**
     * GENERATE RECEIPT NUMBER
     */
    private static async generateReceiptNumber() {
        const year = new Date().getFullYear().toString().slice(-2);
        const count = await FeePayment.countDocuments({ receiptNumber: { $ne: null } }) + 1;
        return `REC${year}${count.toString().padStart(6, '0')}`;
    }
}
