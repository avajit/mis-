import api from './api';
import { ApiResponse } from '../types/user.types';

export const staffAttendanceService = {
    markAttendance: async (data: any): Promise<ApiResponse<any>> => {
        const response = await api.post('/teacher-attendance', data);
        return response.data;
    },

    getAttendance: async (params: any): Promise<ApiResponse<any[]>> => {
        const response = await api.get('/teacher-attendance', { params });
        return response.data;
    },

    getStats: async (teacherId: string): Promise<ApiResponse<any>> => {
        const response = await api.get(`/teacher-attendance/stats/${teacherId}`);
        return response.data;
    },

    getTodaySummary: async (): Promise<ApiResponse<any[]>> => {
        const response = await api.get('/teacher-attendance/today-summary');
        return response.data;
    },
};
