import { Request } from 'express';
import { Discipline, IDisciplineDocument } from '../models/Discipline.model';
import { Student } from '../models/Student.model';
import { AuditLog } from '../models/AuditLog.model';
import { Notification } from '../models/Notification.model';
import { IDisciplineRecord, EventType, NotificationType, DisciplineType, SeverityLevel } from '../types';
import { ApiError } from '../utils/ApiError';

interface DisciplineFilters {
    student?: string;
    teacher?: string;
    type?: DisciplineType;
    severity?: SeverityLevel;
    resolved?: boolean;
    startDate?: string;
    endDate?: string;
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
}

export class DisciplineService {
    /**
     * Create a new discipline  record
     */
    static async create(
        data: Partial<IDisciplineRecord>,
        req: Request
    ): Promise<IDisciplineDocument> {
        // Verify student exists
        const student = await Student.findById(data.student);
        if (!student) {
            throw new ApiError(404, 'Student not found');
        }

        const record = await Discipline.create({
            ...data,
            teacher: (req as any).user._id,
        });

        // Audit log
        await AuditLog.create({
            user: (req as any).user?._id,
            userEmail: (req as any).user?.email,
            userRole: (req as any).user?.role,
            event: EventType.CREATE,
            resource: 'discipline',
            resourceId: record._id.toString(),
            changes: data,
            ip: req.ip || req.socket?.remoteAddress || 'unknown',
            userAgent: req.headers['user-agent'] || 'unknown',
        });

        // Notify the student
        await Notification.create({
            recipient: data.student,
            type: NotificationType.DISCIPLINE,
            title: `Discipline Record: ${data.type}`,
            message: data.description?.substring(0, 200) || 'A discipline record has been created for you.',
            priority: data.severity === SeverityLevel.CRITICAL ? 'high' : data.severity === SeverityLevel.HIGH ? 'high' : 'medium',
            metadata: { disciplineId: record._id },
        });

        return record;
    }

    /**
     * Get all discipline records with pagination and filters
     */
    static async getAll(filters: DisciplineFilters) {
        const {
            student,
            teacher,
            type,
            severity,
            resolved,
            startDate,
            endDate,
            page = 1,
            limit = 20,
            sortBy = 'date',
            sortOrder = 'desc',
        } = filters;

        const query: any = {};

        if (student) query.student = student;
        if (teacher) query.teacher = teacher;
        if (type) query.type = type;
        if (severity) query.severity = severity;
        if (resolved !== undefined) query.resolved = resolved;

        if (startDate || endDate) {
            query.date = {};
            if (startDate) query.date.$gte = new Date(startDate);
            if (endDate) query.date.$lte = new Date(endDate);
        }

        const skip = (page - 1) * limit;
        const sort: any = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

        const [records, total] = await Promise.all([
            Discipline.find(query)
                .populate('student', 'fullName studentId')
                .populate('teacher', 'fullName')
                .populate('resolvedBy', 'fullName')
                .sort(sort)
                .skip(skip)
                .limit(limit),
            Discipline.countDocuments(query),
        ]);

        return {
            data: records,
            meta: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
                hasNext: page < Math.ceil(total / limit),
                hasPrev: page > 1,
            },
        };
    }

    /**
     * Get a single discipline record by ID
     */
    static async getById(id: string): Promise<IDisciplineDocument> {
        const record = await Discipline.findById(id)
            .populate('student', 'fullName studentId email class section rollNumber')
            .populate('teacher', 'fullName email')
            .populate('actionBy', 'fullName')
            .populate('resolvedBy', 'fullName');

        if (!record) {
            throw new ApiError(404, 'Discipline record not found');
        }

        return record;
    }

    /**
     * Get discipline records for a specific student
     */
    static async getByStudent(studentId: string, page = 1, limit = 20) {
        // Verify student exists
        const student = await Student.findById(studentId);
        if (!student) {
            throw new ApiError(404, 'Student not found');
        }

        const skip = (page - 1) * limit;

        const [records, total] = await Promise.all([
            Discipline.find({ student: studentId })
                .populate('teacher', 'fullName')
                .populate('resolvedBy', 'fullName')
                .sort({ date: -1 })
                .skip(skip)
                .limit(limit),
            Discipline.countDocuments({ student: studentId }),
        ]);

        return {
            data: records,
            meta: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    /**
     * Update a discipline record
     */
    static async update(
        id: string,
        updates: Partial<IDisciplineRecord>,
        req: Request
    ): Promise<IDisciplineDocument> {
        // Don't allow changing student or teacher via update
        delete (updates as any).student;
        delete (updates as any).teacher;

        const record = await Discipline.findByIdAndUpdate(id, updates, {
            new: true,
            runValidators: true,
        })
            .populate('student', 'fullName studentId')
            .populate('teacher', 'fullName');

        if (!record) {
            throw new ApiError(404, 'Discipline record not found');
        }

        // Audit log
        await AuditLog.create({
            user: (req as any).user?._id,
            userEmail: (req as any).user?.email,
            userRole: (req as any).user?.role,
            event: EventType.UPDATE,
            resource: 'discipline',
            resourceId: id,
            changes: updates,
            ip: req.ip || req.socket?.remoteAddress || 'unknown',
            userAgent: req.headers['user-agent'] || 'unknown',
        });

        return record;
    }

    /**
     * Mark a discipline record as resolved
     */
    static async resolve(
        id: string,
        remarks: string | undefined,
        req: Request
    ): Promise<IDisciplineDocument> {
        const record = await Discipline.findById(id);

        if (!record) {
            throw new ApiError(404, 'Discipline record not found');
        }

        if (record.resolved) {
            throw new ApiError(400, 'Record is already resolved');
        }

        record.resolved = true;
        record.resolvedDate = new Date();
        record.resolvedBy = (req as any).user._id;
        if (remarks) record.remarks = remarks;

        await record.save();

        // Audit log
        await AuditLog.create({
            user: (req as any).user?._id,
            userEmail: (req as any).user?.email,
            userRole: (req as any).user?.role,
            event: EventType.UPDATE,
            resource: 'discipline',
            resourceId: id,
            changes: { resolved: true, remarks },
            ip: req.ip || req.socket?.remoteAddress || 'unknown',
            userAgent: req.headers['user-agent'] || 'unknown',
        });

        // Notify student
        await Notification.create({
            recipient: record.student,
            type: NotificationType.DISCIPLINE,
            title: 'Discipline Record Resolved',
            message: remarks || 'Your discipline record has been resolved.',
            priority: 'medium',
            metadata: { disciplineId: record._id },
        });

        return record;
    }

    /**
     * Delete a discipline record
     */
    static async delete(id: string, req: Request): Promise<void> {
        const record = await Discipline.findByIdAndDelete(id);

        if (!record) {
            throw new ApiError(404, 'Discipline record not found');
        }

        // Audit log
        await AuditLog.create({
            user: (req as any).user?._id,
            userEmail: (req as any).user?.email,
            userRole: (req as any).user?.role,
            event: EventType.DELETE,
            resource: 'discipline',
            resourceId: id,
            ip: req.ip || req.socket?.remoteAddress || 'unknown',
            userAgent: req.headers['user-agent'] || 'unknown',
        });
    }

    /**
     * Get aggregated discipline stats for the dashboard
     */
    static async getStats() {
        const [byType, bySeverity, recentCount, unresolvedCount] = await Promise.all([
            Discipline.aggregate([
                { $group: { _id: '$type', count: { $sum: 1 } } },
                { $sort: { count: -1 } },
            ]),
            Discipline.aggregate([
                { $group: { _id: '$severity', count: { $sum: 1 } } },
                { $sort: { count: -1 } },
            ]),
            Discipline.countDocuments({
                date: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
            }),
            Discipline.countDocuments({ resolved: false }),
        ]);

        return {
            byType: byType.reduce((acc: any, item: any) => {
                acc[item._id] = item.count;
                return acc;
            }, {}),
            bySeverity: bySeverity.reduce((acc: any, item: any) => {
                acc[item._id] = item.count;
                return acc;
            }, {}),
            last30Days: recentCount,
            unresolved: unresolvedCount,
            total: await Discipline.countDocuments(),
        };
    }
}
