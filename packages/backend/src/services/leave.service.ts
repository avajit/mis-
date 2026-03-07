import { Request } from 'express';
import { Leave } from '../models/Leave.model';
import { AuditLog } from '../models/AuditLog.model';
import { Notification } from '../models/Notification.model';
import { ILeave, EventType, NotificationType, LeaveStatus } from '../types';
import { ApiError } from '../utils/ApiError';

export class LeaveService {
    static async applyLeave(data: Partial<ILeave>, req: Request) {
        const leave = await Leave.create({
            ...data,
            teacher: (req as any).user._id,
            status: LeaveStatus.PENDING,
            appliedAt: new Date(),
        });

        await AuditLog.create({
            user: (req as any).user._id,
            userEmail: (req as any).user.email,
            userRole: (req as any).user.role,
            event: EventType.CREATE,
            resource: 'leave',
            resourceId: leave._id.toString(),
            changes: data,
            ip: req.ip || req.socket?.remoteAddress || 'unknown',
            userAgent: req.headers['user-agent'] || 'unknown',
        });

        // Notify Principals
        // (In a real app,  you'd find all principals or specific admins)

        return leave;
    }

    static async getAllLeaves(filter: any = {}) {
        return Leave.find(filter)
            .populate('teacher', 'fullName email teacherId')
            .sort({ appliedAt: -1 });
    }

    static async getLeaveHistory(teacherId: string) {
        return Leave.find({ teacher: teacherId }).sort({ startDate: -1 });
    }

    static async updateLeaveStatus(id: string, status: LeaveStatus, remarks: string, req: Request) {
        const leave = await Leave.findById(id);
        if (!leave) throw new ApiError(404, 'Leave request not found');

        leave.status = status;
        leave.remarks = remarks;
        leave.approvedBy = (req as any).user._id;
        leave.approvedAt = new Date();
        await leave.save();

        await AuditLog.create({
            user: (req as any).user._id,
            userEmail: (req as any).user.email,
            userRole: (req as any).user.role,
            event: EventType.UPDATE,
            resource: 'leave',
            resourceId: id,
            changes: { status, remarks },
            ip: req.ip || req.socket?.remoteAddress || 'unknown',
            userAgent: req.headers['user-agent'] || 'unknown',
        });

        // Notify Teacher
        await Notification.create({
            recipient: leave.teacher,
            type: NotificationType.SYSTEM,
            title: `Leave Request ${status.charAt(0).toUpperCase() + status.slice(1)}`,
            message: `Your leave request from ${leave.startDate.toLocaleDateString()} to ${leave.endDate.toLocaleDateString()} has been ${status}.`,
            priority: 'high',
        });

        return leave;
    }
}
