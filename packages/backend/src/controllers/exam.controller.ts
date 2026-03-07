import { Request, Response } from 'express';
import { ExamService } from '../services/exam.service';
import { ApiError } from '../utils/ApiError';

export class ExamController {
    /**
     * CREATE EXAM
     */
    static async createExam(req: Request, res: Response) {
        const exam = await ExamService.createExam(req.body, req.user!.id);
        res.status(201).json({
            success: true,
            message: 'Exam created successfully',
            data: exam,
        });
    }

    /**
     * GET EXAMS
     */
    static async getExams(req: Request, res: Response) {
        const exams = await ExamService.getExams(req.query);
        res.status(200).json({
            success: true,
            data: exams,
        });
    }

    /**
     * CREATE SCHEDULE
     */
    static async createSchedule(req: Request, res: Response) {
        const { examId, classId, schedules } = req.body;
        if (!examId || !classId || !schedules || !Array.isArray(schedules)) {
            throw new ApiError(400, 'examId, classId, and schedules array are required');
        }

        const createdSchedules = await ExamService.createSchedule(examId, classId, schedules);
        res.status(201).json({
            success: true,
            message: 'Exam schedule created successfully',
            data: createdSchedules,
        });
    }

    /**
     * GET CLASS TIMETABLE
     */
    static async getClassTimetable(req: Request, res: Response) {
        const { classId } = req.params;
        const { academicYear } = req.query;

        if (!classId || !academicYear) {
            throw new ApiError(400, 'classId and academicYear are required');
        }

        const timetable = await ExamService.getExamTimetable(classId, academicYear as string);
        res.status(200).json({
            success: true,
            data: timetable,
        });
    }

    /**
     * UPDATE EXAM STATUS
     */
    static async updateStatus(req: Request, res: Response) {
        const { id } = req.params;
        const { status } = req.body;

        const exam = await ExamService.updateExamStatus(id, status);
        res.status(200).json({
            success: true,
            message: 'Exam status updated successfully',
            data: exam,
        });
    }

    /**
     * DELETE EXAM
     */
    static async deleteExam(req: Request, res: Response) {
        const { id } = req.params;
        const result = await ExamService.deleteExam(id);
        res.status(200).json({
            success: true,
            ...result,
        });
    }
}
