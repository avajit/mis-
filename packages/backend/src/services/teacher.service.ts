import { Request } from 'express';
import { Teacher } from '../models/Teacher.model';
import { Class } from '../models/Class.model';
import { AuditLog } from '../models/AuditLog.model';
import { Notification } from '../models/Notification.model';
import { ITeacher, EventType, NotificationType } from '../types';
import { ApiError } from '../utils/ApiError';

export class TeacherService {
    /**
     * Create a new teacher
     */
    static async create(
        teacherData: Partial<ITeacher>,
        req: Request
    ): Promise<any> {
        // Check if teacher already exists
        const existingTeacher = await Teacher.findOne({ email: teacherData.email });
        if (existingTeacher) {
            throw new ApiError(400, 'Teacher with this email already exists');
        }

        const teacher = await Teacher.create({
            ...teacherData,
            role: 'teacher',
        });

        // Audit log
        await AuditLog.create({
            user: (req as any).user?._id,
            userEmail: (req as any).user?.email,
            userRole: (req as any).user?.role,
            event: EventType.CREATE,
            resource: 'teacher',
            resourceId: teacher._id.toString(),
            changes: teacherData,
            ip: req.ip || req.socket?.remoteAddress || 'unknown',
            userAgent: req.headers['user-agent'] || 'unknown',
        });

        // Welcome notification
        await Notification.create({
            recipient: teacher._id,
            type: NotificationType.SYSTEM,
            title: 'Welcome to School MIS',
            message: `Welcome ${teacher.fullName}! Your teacher account has been created.`,
            priority: 'high',
        });

        return teacher;
    }

    /**
     * Get all active teachers
     */
    static async getAll() {
        return Teacher.find({ isActive: true })
            .select('fullName email phone teacherId specialization employmentType')
            .populate('assignedClasses.class', 'className')
            .sort({ fullName: 1 });
    }

    /**
     * Get a teacher by ID
     */
    static async getById(id: string) {
        const teacher = await Teacher.findById(id)
            .select('-password')
            .populate('assignedClasses.class', 'className sections');

        if (!teacher) {
            throw new ApiError(404, 'Teacher not found');
        }

        return teacher;
    }

    /**
     * Update a teacher
     */
    static async update(
        id: string,
        updates: Partial<ITeacher>,
        req: Request
    ) {
        // Don't allow updating email, role, or password here
        delete (updates as any).email;
        delete (updates as any).role;
        delete (updates as any).password;

        const teacher = await Teacher.findByIdAndUpdate(id, updates, {
            new: true,
            runValidators: true,
        }).select('-password');

        if (!teacher) {
            throw new ApiError(404, 'Teacher not found');
        }

        // Audit log
        await AuditLog.create({
            user: (req as any).user?._id,
            userEmail: (req as any).user?.email,
            userRole: (req as any).user?.role,
            event: EventType.UPDATE,
            resource: 'teacher',
            resourceId: id,
            changes: updates,
            ip: req.ip || req.socket?.remoteAddress || 'unknown',
            userAgent: req.headers['user-agent'] || 'unknown',
        });

        return teacher;
    }

    /**
     * Soft-delete (deactivate) a teacher
     */
    static async delete(id: string, req: Request) {
        const teacher = await Teacher.findByIdAndUpdate(
            id,
            { isActive: false },
            { new: true }
        );

        if (!teacher) {
            throw new ApiError(404, 'Teacher not found');
        }

        // Audit log
        await AuditLog.create({
            user: (req as any).user?._id,
            userEmail: (req as any).user?.email,
            userRole: (req as any).user?.role,
            event: EventType.DELETE,
            resource: 'teacher',
            resourceId: id,
            ip: req.ip || req.socket?.remoteAddress || 'unknown',
            userAgent: req.headers['user-agent'] || 'unknown',
        });

        // Notify teacher
        await Notification.create({
            recipient: teacher._id,
            type: NotificationType.SYSTEM,
            title: 'Account Deactivated',
            message: 'Your account has been deactivated. Please contact administration.',
            priority: 'high',
        });
    }

    /**
     * Update teacher status (active/inactive)
     */
    static async updateStatus(id: string, isActive: boolean, req: Request) {
        const teacher = await Teacher.findByIdAndUpdate(id, { isActive }, { new: true });
        if (!teacher) throw new ApiError(404, 'Teacher not found');

        await AuditLog.create({
            user: (req as any).user?._id,
            userEmail: (req as any).user?.email,
            userRole: (req as any).user?.role,
            event: EventType.UPDATE,
            resource: 'teacher',
            resourceId: id,
            changes: { isActive },
            ip: req.ip || req.socket?.remoteAddress || 'unknown',
            userAgent: req.headers['user-agent'] || 'unknown',
        });

        return teacher;
    }

    /**
     * Get classes assigned to a teacher
     */
    static async getClasses(teacherId: string) {
        const teacher = await Teacher.findById(teacherId)
            .select('assignedClasses')
            .populate('assignedClasses.class', 'className sections academicYear');

        if (!teacher) {
            throw new ApiError(404, 'Teacher not found');
        }

        return teacher.assignedClasses || [];
    }

    /**
     * Assign a class to a teacher
     */
    static async assignClass(
        teacherId: string,
        classId: string,
        section: string,
        subject: string,
        req: Request
    ) {
        // Check if class exists
        const classExists = await Class.findById(classId);
        if (!classExists) {
            throw new ApiError(404, 'Class not found');
        }

        const teacher = await Teacher.findById(teacherId);
        if (!teacher) {
            throw new ApiError(404, 'Teacher not found');
        }

        // Check if already assigned
        const alreadyAssigned = teacher.assignedClasses.some(
            (cls: any) => cls.class.toString() === classId && cls.section === section
        );

        if (alreadyAssigned) {
            throw new ApiError(400, 'Teacher already assigned to this class and section');
        }

        teacher.assignedClasses.push({
            class: classId as any,
            section,
            subject,
        });

        await teacher.save();

        // Audit log
        await AuditLog.create({
            user: (req as any).user?._id,
            userEmail: (req as any).user?.email,
            userRole: (req as any).user?.role,
            event: EventType.UPDATE,
            resource: 'teacher',
            resourceId: teacherId,
            changes: { action: 'assignClass', classId, section, subject },
            ip: req.ip || req.socket?.remoteAddress || 'unknown',
            userAgent: req.headers['user-agent'] || 'unknown',
        });

        return teacher.assignedClasses;
    }

    /**
     * Remove a class from a teacher
     */
    static async removeClass(
        teacherId: string,
        classId: string,
        section: string,
        req: Request
    ) {
        const teacher = await Teacher.findByIdAndUpdate(
            teacherId,
            {
                $pull: {
                    assignedClasses: {
                        class: classId,
                        section: section,
                    },
                },
            },
            { new: true }
        );

        if (!teacher) {
            throw new ApiError(404, 'Teacher not found');
        }

        // Audit log
        await AuditLog.create({
            user: (req as any).user?._id,
            userEmail: (req as any).user?.email,
            userRole: (req as any).user?.role,
            event: EventType.UPDATE,
            resource: 'teacher',
            resourceId: teacherId,
            changes: { action: 'removeClass', classId, section },
            ip: req.ip || req.socket?.remoteAddress || 'unknown',
            userAgent: req.headers['user-agent'] || 'unknown',
        });

        return teacher.assignedClasses;
    }

    /**
     * Get free slots for a teacher (Placeholder logic)
     */
    static async getFreeSlots(teacherId: string) {
        // This would involve checking the Timetable model for gaps
        return { teacherId, freeSlots: ['09:00-10:00', '14:00-15:00'] };
    }

    /**
     * Get Teacher Dashboard Summary
     */
    static async getDashboardSummary(teacherId: string) {
        const teacher = await Teacher.findById(teacherId).populate('assignedClasses.class');
        if (!teacher) throw new ApiError(404, 'Teacher not found');

        // Fetch related data (summary info only)
        const [assignments, recentAttendance] = await Promise.all([
            require('../models/Assignment.model').Assignment.find({ teacher: teacherId }).limit(5).sort({ createdAt: -1 }),
            require('../models/Attendance.model').Attendance.find({ markedBy: teacherId }).limit(5).sort({ createdAt: -1 }),
        ]);

        return {
            profile: {
                fullName: teacher.fullName,
                id: teacher.teacherId,
                email: teacher.email
            },
            stats: {
                assignedClassesCount: teacher.assignedClasses.length,
                pendingAssignments: 3, // Dummy
                todayClasses: 4 // Dummy
            },
            recentAssignments: assignments,
            recentAttendance: recentAttendance
        };
    }
}
