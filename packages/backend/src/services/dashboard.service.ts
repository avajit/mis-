import { Student } from '../models/Student.model';
import { Teacher } from '../models/Teacher.model';
import { Class } from '../models/Class.model';
import { Attendance } from '../models/Attendance.model';
import { FeePayment } from '../models/Fee.model';
import { AttendanceStatus } from '../types';
import { startOfMonth, endOfMonth } from 'date-fns';

export class DashboardService {
    /**
     * GET PRINCIPAL DASHBOARD STATS
     */
    static async getPrincipalStats() {
        const now = new Date();
        const startOfCurrentMonth = startOfMonth(now);
        const endOfCurrentMonth = endOfMonth(now);

        const [
            totalStudents,
            totalTeachers,
            totalClasses,
            feesCurrentMonth,
            todayAttendance
        ] = await Promise.all([
            Student.countDocuments({ isActive: true }),
            Teacher.countDocuments({ isActive: true }),
            Class.countDocuments(),
            FeePayment.aggregate([
                {
                    $match: {
                        paymentDate: { $gte: startOfCurrentMonth, $lte: endOfCurrentMonth },
                        status: 'completed'
                    }
                },
                {
                    $group: {
                        _id: null,
                        total: { $sum: '$amountPaid' }
                    }
                }
            ]),
            Attendance.aggregate([
                {
                    $match: {
                        date: {
                            $gte: new Date(now.setHours(0, 0, 0, 0)),
                            $lte: new Date(now.setHours(23, 59, 59, 999))
                        }
                    }
                },
                {
                    $group: {
                        _id: '$status',
                        count: { $sum: 1 }
                    }
                }
            ])
        ]);

        // Calculate attendance percentage
        const attMap = todayAttendance.reduce((acc: any, curr: any) => {
            acc[curr._id] = curr.count;
            return acc;
        }, {});

        const present = attMap[AttendanceStatus.PRESENT] || 0;
        const totalAttended = Object.values(attMap).reduce((a: any, b: any) => a + b, 0) as number;
        const attendanceRate = totalAttended > 0 ? (present / totalAttended) * 100 : 0;

        return {
            stats: {
                totalStudents,
                totalTeachers,
                totalClasses,
                monthlyRevenue: feesCurrentMonth[0]?.total || 0,
                todayAttendanceRate: parseFloat(attendanceRate.toFixed(1))
            }
        };
    }

    /**
     * GET TEACHER DASHBOARD STATS
     */
    static async getTeacherStats(teacherId: string) {
        const teacher = await Teacher.findById(teacherId);
        if (!teacher) return null;

        const assignedClassIds = teacher.assignedClasses.map(c => c.class);

        const [
            totalStudents,
            totalClasses,
        ] = await Promise.all([
            Student.countDocuments({ class: { $in: assignedClassIds }, isActive: true }),
            Promise.resolve(assignedClassIds.length)
        ]);

        return {
            stats: {
                totalStudents,
                assignedClassesCount: totalClasses,
                todayClasses: assignedClassIds.length, // Placeholder for actual schedule
                classAverage: 88 // Placeholder for academic performance
            }
        };
    }
}
