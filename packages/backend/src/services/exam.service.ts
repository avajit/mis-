import { Exam } from '../models/Exam.model';
import { ExamSchedule } from '../models/ExamSchedule.model';
import { ApiError } from '../utils/ApiError';
import { ExamStatus } from '../types';

export class ExamService {
    /**
     * CREATE NEW EXAM
     */
    static async createExam(data: any, createdBy: string) {
        const exam = await Exam.create({
            ...data,
            createdBy,
        });
        return exam;
    }

    /**
     * GET ALL EXAMS WITH FILTERS
     */
    static async getExams(filters: any) {
        const query: any = {};
        if (filters.academicYear) query.academicYear = filters.academicYear;
        if (filters.status) query.status = filters.status;
        if (filters.type) query.type = filters.type;

        return await Exam.find(query).sort({ startDate: -1 });
    }

    /**
     * CREATE EXAM SCHEDULE (BATCH)
     */
    static async createSchedule(examId: string, classId: string, schedules: any[]) {
        const exam = await Exam.findById(examId);
        if (!exam) throw new ApiError(404, 'Exam not found');

        // Validate schedules
        for (const schedule of schedules) {
            const scheduleDate = new Date(schedule.date);
            if (scheduleDate < exam.startDate || scheduleDate > exam.endDate) {
                throw new ApiError(400, `Schedule date ${schedule.date} is outside exam period (${exam.startDate.toLocaleDateString()} - ${exam.endDate.toLocaleDateString()})`);
            }

            // Check for overlaps in the same class
            const overlap = await ExamSchedule.findOne({
                class: classId,
                date: schedule.date,
                $or: [
                    {
                        startTime: { $lt: schedule.endTime },
                        endTime: { $gt: schedule.startTime },
                    },
                ],
            });

            if (overlap) {
                throw new ApiError(400, `Slot overlap detected for subject ${schedule.subject} on ${schedule.date}`);
            }
        }

        const createdSchedules = await ExamSchedule.insertMany(
            schedules.map((s) => ({
                ...s,
                exam: examId,
                class: classId,
            }))
        );

        return createdSchedules;
    }

    /**
     * GET EXAM TIMETABLE FOR A CLASS
     */
    static async getExamTimetable(classId: string, academicYear: string) {
        const exams = await Exam.find({ academicYear });
        const examIds = exams.map((e) => e._id);

        return await ExamSchedule.find({
            class: classId,
            exam: { $in: examIds },
        })
            .populate('exam', 'name type status')
            .sort({ date: 1, startTime: 1 });
    }

    /**
     * UPDATE EXAM STATUS
     */
    static async updateExamStatus(examId: string, status: ExamStatus) {
        const exam = await Exam.findByIdAndUpdate(examId, { status }, { new: true });
        if (!exam) throw new ApiError(404, 'Exam not found');
        return exam;
    }

    /**
     * DELETE EXAM AND ITS SCHEDULES
     */
    static async deleteExam(examId: string) {
        const exam = await Exam.findById(examId);
        if (!exam) throw new ApiError(404, 'Exam not found');

        await ExamSchedule.deleteMany({ exam: examId });
        await exam.deleteOne();

        return { message: 'Exam and its schedules deleted successfully' };
    }
}
