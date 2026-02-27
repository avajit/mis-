import { Request } from 'express';
import { Remark } from '../models/Remark.model';
import { AuditLog } from '../models/AuditLog.model';
import { IRemark, EventType } from '../types';
import { ApiError } from '../utils/ApiError';

export class RemarkService {
    static async addRemark(data: Partial<IRemark>, req: Request) {
        const remark = await Remark.create({
            ...data,
            teacher: (req as any).user._id,
            date: new Date(),
        });

        await AuditLog.create({
            user: (req as any).user._id,
            userEmail: (req as any).user.email,
            userRole: (req as any).user.role,
            event: EventType.CREATE,
            resource: 'remark',
            resourceId: remark._id.toString(),
            changes: data,
            ip: req.ip || req.socket.remoteAddress,
            userAgent: req.headers['user-agent'],
        });

        return remark;
    }

    static async getStudentRemarks(studentId: string) {
        return Remark.find({ student: studentId })
            .populate('teacher', 'fullName')
            .sort({ date: -1 });
    }

    static async deleteRemark(id: string, teacherId: string) {
        const remark = await Remark.findOneAndDelete({ _id: id, teacher: teacherId });
        if (!remark) throw new ApiError(404, 'Remark not found or unauthorized');
        return remark;
    }
}
