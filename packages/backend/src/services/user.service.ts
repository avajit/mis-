import { User } from '../models/User.model';
import { Student } from '../models/Student.model';
import { Teacher } from '../models/Teacher.model';
import { UserRole } from '../types';

export class UserService {
    static async getAllUsers(filters: any, skip: number, limit: number) {
        const [users, total] = await Promise.all([
            User.find(filters).select('-password').skip(skip).limit(limit).sort({ createdAt: -1 }),
            User.countDocuments(filters),
        ]);
        return { users, total };
    }

    static async getUserById(id: string) {
        return await User.findById(id).select('-password');
    }

    static async createStudent(data: any) {
        const year = new Date().getFullYear().toString().slice(2);
        const studentId = `STU${year}${data.rollNumber.toString().padStart(4, '0')}`;

        return await Student.create({
            ...data,
            role: UserRole.STUDENT,
            studentId,
            admissionDate: new Date(),
        });
    }

    static async createTeacher(data: any) {
        const teacherId = `TCH${Math.floor(1000 + Math.random() * 9000)}`;
        return await Teacher.create({
            ...data,
            role: UserRole.TEACHER,
            teacherId,
            joiningDate: new Date(),
        });
    }

    static async bulkCreateStudents(students: any[]) {
        const results: any[] = [];
        const errors: any[] = [];
        const year = new Date().getFullYear().toString().slice(2);

        for (const s of students) {
            try {
                const existing = await User.findOne({ email: s.email });
                if (existing) {
                    errors.push({ email: s.email, error: 'Already exists' });
                    continue;
                }

                const studentId = `STU${year}${(s.rollNumber || 0).toString().padStart(4, '0')}`;
                const student = await Student.create({
                    ...s,
                    role: UserRole.STUDENT,
                    studentId,
                    admissionDate: new Date(),
                    dateOfBirth: s.dateOfBirth ? new Date(s.dateOfBirth) : undefined,
                    rollNumber: parseInt(s.rollNumber),
                });
                results.push({ id: student._id, email: student.email, studentId });
            } catch (e: any) {
                errors.push({ email: s.email, error: e.message });
            }
        }
        return { created: results, failed: errors };
    }

    static async bulkCreateTeachers(teachers: any[]) {
        const results: any[] = [];
        const errors: any[] = [];

        for (const t of teachers) {
            try {
                const existing = await User.findOne({ email: t.email });
                if (existing) {
                    errors.push({ email: t.email, error: 'Already exists' });
                    continue;
                }

                const teacherId = `TCH${Math.floor(1000 + Math.random() * 9000)}`;
                const teacher = await Teacher.create({
                    ...t,
                    role: UserRole.TEACHER,
                    teacherId,
                    joiningDate: new Date(),
                });
                results.push({ id: teacher._id, email: teacher.email, teacherId });
            } catch (e: any) {
                errors.push({ email: t.email, error: e.message });
            }
        }
        return { created: results, failed: errors };
    }

    static async updateUser(id: string, updates: any) {
        return await User.findByIdAndUpdate(id, updates, { new: true, runValidators: true }).select('-password');
    }

    static async resetPassword(id: string, newPassword: string) {
        const user = await User.findById(id);
        if (!user) return null;

        // Model pre-save hook handles hashing
        user.password = newPassword;
        await user.save();
        return user;
    }

    static async archiveUser(id: string) {
        return await User.findByIdAndUpdate(id, { isActive: false }, { new: true });
    }

    static async deleteUser(id: string) {
        return await User.findByIdAndUpdate(id, { isActive: false }, { new: true });
    }

    static async updateStudent(id: string, update: any) {
        return await Student.findByIdAndUpdate(id, update, { new: true, runValidators: true }).select('-password');
    }

    static async updateTeacher(id: string, update: any) {
        return await Teacher.findByIdAndUpdate(id, update, { new: true, runValidators: true }).select('-password');
    }

    /**
     * Check if a teacher is assigned to a specific student's class and section
     */
    static async isTeacherAssignedToStudent(teacherId: string, studentId: string): Promise<boolean> {
        const [student, teacher] = await Promise.all([
            Student.findById(studentId).select('class section'),
            Teacher.findById(teacherId).select('assignedClasses'),
        ]);

        if (!student || !teacher) return false;

        return teacher.assignedClasses.some(
            (ac: any) =>
                ac.class.toString() === student.class.toString() &&
                ac.section === student.section
        );
    }
}
