import api from './api';
import { ApiResponse } from '../types/user.types';

export enum ExamType {
    PERIODIC = 'periodic',
    HALF_YEARLY = 'half-yearly',
    FINAL = 'final',
    COMPETITIVE = 'competitive',
    OTHER = 'other',
}

export enum ExamStatus {
    SCHEDULED = 'scheduled',
    ONGOING = 'ongoing',
    COMPLETED = 'completed',
    RESULTS_DECLARED = 'results-declared',
}

export interface Exam {
    _id: string;
    name: string;
    type: ExamType;
    academicYear: string;
    term: string;
    startDate: string;
    endDate: string;
    status: ExamStatus;
    description?: string;
    createdAt: string;
    updatedAt: string;
}

export interface ExamSchedule {
    _id: string;
    exam: string | Exam;
    class: any;
    subject: string;
    date: string;
    startTime: string;
    endTime: string;
    roomNumber?: string;
    maxMarks: number;
    passingMarks: number;
    invigilator?: string;
}

export const examService = {
    /**
     * Get all exams
     */
    getExams: async (params?: any) => {
        const response = await api.get<ApiResponse<Exam[]>>('/exams', { params });
        return response.data;
    },

    /**
     * Create new exam
     */
    createExam: async (data: Partial<Exam>) => {
        const response = await api.post<ApiResponse<Exam>>('/exams', data);
        return response.data;
    },

    /**
     * Create exam schedule
     */
    createSchedule: async (data: { examId: string; classId: string; schedules: Partial<ExamSchedule>[] }) => {
        const response = await api.post<ApiResponse<ExamSchedule[]>>('/exams/schedule', data);
        return response.data;
    },

    /**
     * Get class timetable
     */
    getClassTimetable: async (classId: string, academicYear: string) => {
        const response = await api.get<ApiResponse<ExamSchedule[]>>(`/exams/timetable/${classId}`, {
            params: { academicYear }
        });
        return response.data;
    },

    /**
     * Update status
     */
    updateStatus: async (id: string, status: ExamStatus) => {
        const response = await api.put<ApiResponse<Exam>>(`/exams/${id}/status`, { status });
        return response.data;
    },

    /**
     * Delete exam
     */
    deleteExam: async (id: string) => {
        const response = await api.delete<ApiResponse<any>>(`/exams/${id}`);
        return response.data;
    }
};

export default examService;
