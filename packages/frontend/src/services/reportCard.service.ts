import api from './api';
import { ApiResponse } from '../types/user.types';

export enum ExamTerm {
    FIRST_TERM = 'first-term',
    SECOND_TERM = 'second-term',
    MID_TERM = 'mid-term',
    FINAL = 'final',
}

export interface ReportCard {
    _id: string;
    student: any;
    class: any;
    academicYear: string;
    examName: string;
    term: ExamTerm;
    results: Array<{
        subject: string;
        marksObtained: number;
        totalMarks: number;
        grade: string;
        remarks?: string;
    }>;
    totalMarks: number;
    obtainedMarks: number;
    percentage: number;
    overallGrade: string;
    attendanceDays?: number;
    totalAttendanceDays?: number;
    teacherRemarks?: string;
    status: 'draft' | 'published';
    publishedAt?: string;
    createdAt: string;
    updatedAt: string;
}

export const reportCardService = {
    /**
     * Generate report card
     */
    generate: async (data: { studentId: string; examName: string; academicYear: string; term: ExamTerm }) => {
        const response = await api.post<ApiResponse<ReportCard>>('/report-cards/generate', data);
        return response.data;
    },

    /**
     * Get student reports
     */
    getStudentReports: async (studentId: string, academicYear?: string) => {
        const response = await api.get<ApiResponse<ReportCard[]>>(`/report-cards/student/${studentId}`, {
            params: { academicYear }
        });
        return response.data;
    },

    /**
     * Update status (Draft/Published)
     */
    updateStatus: async (id: string, data: { status: 'draft' | 'published'; teacherRemarks?: string }) => {
        const response = await api.put<ApiResponse<ReportCard>>(`/report-cards/${id}/status`, data);
        return response.data;
    },

    /**
     * Get PDF URL (direct download)
     */
    getPDFUrl: (id: string) => {
        const baseURL = api.defaults.baseURL || '';
        const token = localStorage.getItem('token');
        return `${baseURL}/report-cards/${id}/pdf?token=${token}`;
    },

    /**
     * Download PDF as Blob (for more control)
     */
    downloadPDF: async (id: string) => {
        const response = await api.get(`/report-cards/${id}/pdf`, {
            responseType: 'blob'
        });
        return response.data;
    }
};

export default reportCardService;
