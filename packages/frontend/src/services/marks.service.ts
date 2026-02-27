import api from './api';
import { ApiResponse, Result } from '../types/user.types';

export const marksService = {
    createMark: async (data: Partial<Result>): Promise<ApiResponse<Result>> => {
        const response = await api.post('/marks', data);
        return response.data;
    },

    updateMark: async (id: string, data: Partial<Result>): Promise<ApiResponse<Result>> => {
        const response = await api.put(`/marks/${id}`, data);
        return response.data;
    },

    getStudentMarks: async (studentId: string): Promise<ApiResponse<Result[]>> => {
        const response = await api.get(`/marks/student/${studentId}`);
        return response.data;
    },

    getClassMarks: async (classId: string): Promise<ApiResponse<Result[]>> => {
        const response = await api.get(`/marks/class/${classId}`);
        return response.data;
    },

    getMarkReport: async (studentId: string): Promise<ApiResponse<any>> => {
        const response = await api.get(`/marks/report/${studentId}`);
        return response.data;
    },
};

export default marksService;
