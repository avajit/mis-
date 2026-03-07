import { Request } from 'express';
import { Assignment } from '../models/Assignment.model';
import { Result } from '../models/Result.model';
import { Timetable } from '../models/Timetable.model';
import { Material } from '../models/Material.model';
import { Event as CalendarEventModel } from '../models/Event.model';
import { Student } from '../models/Student.model';
import { AuditLog } from '../models/AuditLog.model';
import { Notification } from '../models/Notification.model';
import {
    IAssignment,
    IResult,
    ITimetable,
    IMaterial,
    IEvent,
    EventType,
    NotificationType
} from '../types';

export class AcademicService {
    /**
     * ASSIGNMvENTS
     */
    static async createAssignment(data: Partial<IAssignment>, req: Request) {
        const assignment = await Assignment.create({
            ...data,
            teacher: (req as any).user._id,
        });

        await AuditLog.create({
            user: (req as any).user._id,
            userEmail: (req as any).user.email,
            userRole: (req as any).user.role,
            event: EventType.CREATE,
            resource: 'assignment',
            resourceId: assignment._id.toString(),
            changes: data,
            ip: req.ip || req.socket?.remoteAddress || 'unknown',
            userAgent: req.headers['user-agent'] || 'unknown',
        });

        // Notify students of the class
        const students = await Student.find({ class: data.class, section: data.section, isActive: true });
        const notifications = students.map(student => ({
            recipient: student._id,
            type: NotificationType.ACADEMIC,
            title: 'New Assignment',
            message: `New assignment: ${data.title} for ${data.subject}. Due: ${data.dueDate}`,
            priority: 'high',
            metadata: { assignmentId: assignment._id },
        }));

        await Notification.insertMany(notifications);

        return assignment;
    }

    static async getStudentAssignments(classId: string, section: string) {
        return Assignment.find({ class: classId, section, status: 'active' })
            .sort({ dueDate: 1 })
            .populate('teacher', 'fullName');
    }

    static async getTeacherAssignments(teacherId: string) {
        return Assignment.find({ teacher: teacherId })
            .sort({ createdAt: -1 });
    }

    static async updateAssignment(id: string, teacherId: string, updates: Partial<IAssignment>, req: Request) {
        const assignment = await Assignment.findOneAndUpdate(
            { _id: id, teacher: teacherId },
            updates,
            { new: true }
        );
        if (!assignment) {
            throw new Error('Assignment not found or unauthorized');
        }

        await AuditLog.create({
            user: (req as any).user._id,
            userEmail: (req as any).user.email,
            userRole: (req as any).user.role,
            event: EventType.UPDATE,
            resource: 'assignment',
            resourceId: id,
            changes: updates,
            ip: req.ip || req.socket?.remoteAddress || 'unknown',
            userAgent: req.headers['user-agent'] || 'unknown',
        });

        return assignment;
    }

    static async deleteAssignment(id: string, teacherId: string) {
        const assignment = await Assignment.findOneAndDelete({ _id: id, teacher: teacherId });
        if (!assignment) {
            throw new Error('Assignment not found or unauthorized');
        }
        return assignment;
    }

    /**
     * RESULTS
     */
    static async createResult(data: Partial<IResult>) {
        const result = await Result.create(data);
        return result;
    }

    static async bulkCreateResults(data: Partial<IResult>[], req: Request) {
        const results = await Result.insertMany(data);

        // Audit log for bulk creation
        await AuditLog.create({
            user: (req as any).user._id,
            userEmail: (req as any).user.email,
            userRole: (req as any).user.role,
            event: EventType.CREATE,
            resource: 'result',
            resourceId: 'bulk',
            changes: { count: data.length, firstItem: data[0] },
            ip: req.ip || req.socket?.remoteAddress || 'unknown',
            userAgent: req.headers['user-agent'] || 'unknown',
        });

        // Notify students in bulk (non-blocking)
        data.forEach(async (item) => {
            Notification.create({
                recipient: item.student,
                type: NotificationType.ACADEMIC,
                title: 'Result Published',
                message: `Result for ${item.examName} (${item.subject}) has been published.`,
                priority: 'medium',
                metadata: { examName: item.examName },
            }).catch(console.error);
        });

        return results;
    }

    static async getStudentResults(studentId: string) {
        return Result.find({ student: studentId }).sort({ createdAt: -1 });
    }

    /**
     * TIMETABLE
     */
    static async updateTimetable(data: ITimetable, req: Request) {
        const timetable = await Timetable.findOneAndUpdate(
            { class: data.class, section: data.section, dayOfWeek: data.dayOfWeek },
            data,
            { upsert: true, new: true }
        );

        await AuditLog.create({
            user: (req as any).user._id,
            userEmail: (req as any).user.email,
            userRole: (req as any).user.role,
            event: EventType.UPDATE,
            resource: 'timetable',
            resourceId: timetable._id.toString(),
            changes: data,
            ip: req.ip || req.socket?.remoteAddress || 'unknown',
            userAgent: req.headers['user-agent'] || 'unknown',
        });

        return timetable;
    }

    static async getStudentTimetable(classId: string, section: string) {
        return Timetable.find({ class: classId, section }).populate('periods.teacher', 'fullName');
    }

    /**
     * MATERIALS
     */
    static async uploadMaterial(data: Partial<IMaterial>, req: Request) {
        const material = await Material.create({
            ...data,
            teacher: (req as any).user._id,
        });

        await AuditLog.create({
            user: (req as any).user._id,
            userEmail: (req as any).user.email,
            userRole: (req as any).user.role,
            event: EventType.CREATE,
            resource: 'material',
            resourceId: material._id.toString(),
            changes: data,
            ip: req.ip || req.socket?.remoteAddress || 'unknown',
            userAgent: req.headers['user-agent'] || 'unknown',
        });

        return material;
    }

    static async getStudentMaterials(classId: string, subject?: string) {
        const filter: any = { class: classId };
        if (subject) filter.subject = subject;
        return Material.find(filter).sort({ uploadDate: -1 }).populate('teacher', 'fullName');
    }

    static async getTeacherMaterials(teacherId: string) {
        return Material.find({ teacher: teacherId }).sort({ createdAt: -1 });
    }

    static async deleteMaterial(id: string, teacherId: string) {
        const material = await Material.findOneAndDelete({ _id: id, teacher: teacherId });
        if (!material) {
            throw new Error('Material not found or unauthorized');
        }
        return material;
    }

    /**
     * CALENDAR / EVENTS
     */
    static async createEvent(data: Partial<IEvent>, req: Request) {
        const event = await CalendarEventModel.create({
            ...data,
            createdBy: (req as any).user._id,
        });

        await AuditLog.create({
            user: (req as any).user._id,
            userEmail: (req as any).user.email,
            userRole: (req as any).user.role,
            event: EventType.CREATE,
            resource: 'event',
            resourceId: event._id.toString(),
            changes: data,
            ip: req.ip || req.socket?.remoteAddress || 'unknown',
            userAgent: req.headers['user-agent'] || 'unknown',
        });

        return event;
    }

    static async getEvents(academicYear?: string) {
        const filter: any = {};
        if (academicYear) filter.academicYear = academicYear;
        return CalendarEventModel.find(filter).sort({ startDate: 1 });
    }

    static async deleteEvent(id: string) {
        const event = await CalendarEventModel.findByIdAndDelete(id);
        if (!event) {
            throw new Error('Event not found');
        }
        return event;
    }
}
