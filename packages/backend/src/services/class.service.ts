import { Request } from 'express';
import { Class } from '../models/Class.model';
import { Section } from '../models/Section.model';
import { ClassSubject } from '../models/ClassSubject.model';
import { Teacher } from '../models/Teacher.model';
import { Student } from '../models/Student.model';
import { AuditLog } from '../models/AuditLog.model';
import { EventType } from '../types';
import { ApiError } from '../utils/ApiError';


export class ClassService {
    /**
     * CORE CLASS MANAGEMENT
     */
    static async createClass(data: any, req: Request) {
        const { className, academicYear, classTeacher, sections } = data;

        const existingClass = await Class.findOne({ className, academicYear });
        if (existingClass) {
            throw new ApiError(400, `Class ${className} already exists for academic year ${academicYear}`);
        }

        if (classTeacher) {
            const teacher = await Teacher.findById(classTeacher);
            if (!teacher) {
                throw new ApiError(404, 'Teacher not found');
            }
        }

        const newClass = await Class.create({
            className,
            academicYear,
            classTeacher: classTeacher || undefined,
            roomNumber: data.roomNumber,
            capacity: data.capacity || 40,
        });

        // Create default sections
        const sectionNames = sections && sections.length > 0 ? sections : ['A'];
        await Promise.all(sectionNames.map((name: string) =>
            Section.create({
                class: newClass._id,
                name: name.toUpperCase(),
                academicYear,
                capacity: data.capacity || 40
            })
        ));

        await this.logAudit(req, EventType.CREATE, 'class', newClass._id.toString(), data);

        return Class.findById(newClass._id).populate('classTeacher', 'fullName teacherId email');
    }

    static async getAllClasses(filters: any) {
        const query: any = {};
        if (filters.academicYear) query.academicYear = filters.academicYear;

        return Class.find(query)
            .populate('classTeacher', 'fullName teacherId email')
            .populate('sectionList')
            .sort({ className: 1 });
    }

    static async getClassById(id: string) {
        const classData = await Class.findById(id)
            .populate('classTeacher', 'fullName email')
            .populate('sectionList')
            .populate({
                path: 'subjectList',
                populate: { path: 'teacher', select: 'fullName' }
            });

        if (!classData) throw new ApiError(404, 'Class not found');
        return classData;
    }

    static async updateClass(id: string, updates: any, req: Request) {
        if (updates.academicYear) delete updates.academicYear;

        const classData = await Class.findByIdAndUpdate(id, updates, { new: true, runValidators: true })
            .populate('classTeacher', 'fullName teacherId email');

        if (!classData) throw new ApiError(404, 'Class not found');

        await this.logAudit(req, EventType.UPDATE, 'class', id, updates);

        return classData;
    }

    static async deleteClass(id: string, req: Request) {
        const classData = await Class.findByIdAndDelete(id);
        if (!classData) throw new ApiError(404, 'Class not found');

        await Teacher.updateOne(
            { _id: classData.classTeacher },
            { $pull: { assignedClasses: { class: classData._id } } }
        );

        await Section.deleteMany({ class: classData._id });
        await ClassSubject.deleteMany({ class: classData._id });

        await this.logAudit(req, EventType.DELETE, 'class', id);
    }

    static async getClassesForDropdown() {
        const classes = await Class.find({})
            .select('className academicYear')
            .populate('sectionList', 'name')
            .sort({ className: 1 });

        return classes.map(cls => ({
            _id: cls._id,
            label: `Class ${cls.className} (${cls.academicYear})`,
            className: cls.className,
            sections: ((cls as any).sectionList || []).map((s: any) => s.name),
            academicYear: cls.academicYear,
        }));
    }

    /**
     * SECTION MANAGEMENT
     */
    static async createSection(classId: string, data: any, req: Request) {
        const classData = await Class.findById(classId);
        if (!classData) throw new ApiError(404, 'Class not found');

        const section = await Section.create({
            ...data,
            class: classId,
            academicYear: data.academicYear || classData.academicYear,
        });

        await this.logAudit(req, EventType.CREATE, 'section', section._id.toString(), data);

        return section;
    }

    static async getSectionsByClass(classId: string) {
        return Section.find({ class: classId }).sort({ name: 1 });
    }

    static async updateSection(sectionId: string, updates: any, req: Request) {
        const section = await Section.findByIdAndUpdate(sectionId, updates, { new: true, runValidators: true });
        if (!section) throw new ApiError(404, 'Section not found');

        await this.logAudit(req, EventType.UPDATE, 'section', sectionId, updates);
        return section;
    }

    static async deleteSection(sectionId: string, req: Request) {
        const section = await Section.findByIdAndDelete(sectionId);
        if (!section) throw new ApiError(404, 'Section not found');

        await Student.updateMany({ sectionId }, { $unset: { sectionId: 1 } });
        await ClassSubject.deleteMany({ section: sectionId });

        await this.logAudit(req, EventType.DELETE, 'section', sectionId);
    }

    /**
     * TEACHER ASSIGNMENT
     */
    static async assignClassTeacher(classId: string, teacherId: string, req: Request) {
        const teacher = await Teacher.findById(teacherId);
        if (!teacher) throw new ApiError(404, 'Teacher not found');

        await Class.findByIdAndUpdate(
            classId,
            { classTeacher: teacherId },
            { new: true }
        );

        await this.logAudit(req, EventType.UPDATE, 'class', classId, { classTeacher: teacherId });

        return Class.findById(classId).populate('classTeacher', 'fullName teacherId email');
    }

    static async removeClassTeacher(classId: string, req: Request) {
        await Class.findByIdAndUpdate(classId, { $unset: { classTeacher: 1 } });
        await this.logAudit(req, EventType.UPDATE, 'class', classId, { action: 'remove_class_teacher' });
    }

    /**
     * SUBJECT MAPPING
     */
    static async getClassSubjects(classId: string) {
        return ClassSubject.find({ class: classId })
            .populate('subject', 'name code')
            .populate('teacher', 'fullName');
    }

    static async assignSubjectToClass(data: any, req: Request) {
        const classData = await Class.findById(data.classId || data.class);
        if (!classData) throw new ApiError(404, 'Class not found');

        const classSubject = await ClassSubject.create({
            ...data,
            class: data.classId || data.class,
            section: data.sectionId || data.section,
            subject: data.subjectId || data.subject,
            teacher: data.teacherId || data.teacher,
            academicYear: data.academicYear || classData.academicYear,
        });

        await this.logAudit(req, EventType.CREATE, 'class-subject', classSubject._id.toString(), data);
        return classSubject;
    }

    static async removeSubjectMapping(mappingId: string, req: Request) {
        const result = await ClassSubject.findByIdAndDelete(mappingId);
        if (!result) throw new ApiError(404, 'Subject mapping not found');

        await this.logAudit(req, EventType.DELETE, 'class-subject', mappingId);
    }

    /**
     * STUDENTS
     */
    static async getClassStudents(classId: string) {
        return Student.find({ class: classId, isActive: true })
            .select('fullName rollNumber studentId section email')
            .sort({ section: 1, rollNumber: 1 });
    }

    static async getSectionStudents(sectionId: string) {
        return Student.find({ sectionId, isActive: true })
            .select('fullName rollNumber studentId email')
            .sort({ rollNumber: 1 });
    }

    /**
     * STATISTICS
     */
    static async getClassStats(classId: string) {
        const [totalStudents, sectionCount, subjectCount] = await Promise.all([
            Student.countDocuments({ class: classId, isActive: true }),
            Section.countDocuments({ class: classId }),
            ClassSubject.countDocuments({ class: classId })
        ]);

        const classData = await Class.findById(classId).populate('classTeacher', 'fullName');

        return {
            totalStudents,
            sectionCount,
            subjectCount,
            classTeacher: classData?.classTeacher,
            attendancePercentage: 0, // In a real app, calculate from Attendance model
        };
    }

    /**
     * UTILITIES
     */
    private static async logAudit(req: Request, event: EventType, resource: string, resourceId: string, changes?: any) {
        await AuditLog.create({
            user: (req as any).user?._id,
            userEmail: (req as any).user?.email,
            userRole: (req as any).user?.role,
            event,
            resource,
            resourceId,
            changes,
            ip: req.ip || req.socket?.remoteAddress || 'unknown',
            userAgent: req.headers['user-agent'] || 'unknown',
        });
    }
}
