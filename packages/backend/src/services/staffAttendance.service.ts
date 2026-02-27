import { Request } from 'express';
import { StaffAttendance } from '../models/StaffAttendance.model';
import { AuditLog } from '../models/AuditLog.model';
import { IStaffAttendance, EventType } from '../types';

export class StaffAttendanceService {
    static async markAttendance(data: Partial<IStaffAttendance>, req: Request) {
        const { teacher, date, status, checkIn, checkOut, remarks } = data;

        const attendance = await StaffAttendance.findOneAndUpdate(
            { teacher, date: new Date(date as any).setHours(0, 0, 0, 0) },
            {
                status,
                checkIn,
                checkOut,
                remarks,
                markedBy: (req as any).user._id
            },
            { upsert: true, new: true, runValidators: true }
        );

        await AuditLog.create({
            user: (req as any).user._id,
            userEmail: (req as any).user.email,
            userRole: (req as any).user.role,
            event: EventType.UPDATE,
            resource: 'staff-attendance',
            resourceId: attendance._id.toString(),
            changes: data,
            ip: req.ip || req.socket.remoteAddress,
            userAgent: req.headers['user-agent'],
        });

        return attendance;
    }

    static async getAttendance(teacherId: string, startDate?: Date, endDate?: Date) {
        const filter: any = { teacher: teacherId };
        if (startDate || endDate) {
            filter.date = {};
            if (startDate) filter.date.$gte = startDate;
            if (endDate) filter.date.$lte = endDate;
        }
        return StaffAttendance.find(filter).sort({ date: -1 });
    }

    static async getStats(teacherId: string) {
        const stats = await StaffAttendance.aggregate([
            { $match: { teacher: new (require('mongoose').Types.ObjectId)(teacherId) } },
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 }
                }
            }
        ]);
        return stats;
    }

    static async getTodaySummary() {
        const today = new Date().setHours(0, 0, 0, 0);
        return StaffAttendance.find({ date: today })
            .populate('teacher', 'fullName teacherId')
            .sort({ status: 1 });
    }
}
